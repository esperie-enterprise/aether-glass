use crate::engine::AetherEngine;
use crate::filter;
use axum::{
    extract::{
        ws::{Message as AxumMsg, WebSocket, WebSocketUpgrade},
        Query, State,
    },
    http::{HeaderMap, StatusCode as AxumStatusCode},
    response::{IntoResponse, Json},
    routing::{get, post},
    Router,
};
#[cfg(feature = "remote-proxy")]
use axum::{
    body::Body,
    extract::Path as AxumPath,
    http::{header, Response, StatusCode},
};
use futures_util::{SinkExt, StreamExt};
use serde::{Deserialize, Serialize};
#[cfg(feature = "remote-proxy")]
use std::collections::{HashMap, VecDeque};
use std::{
    env,
    path::PathBuf,
    sync::{
        atomic::{AtomicBool, AtomicU64, AtomicUsize, Ordering},
        Arc, Mutex,
    },
    time::{Duration, SystemTime, UNIX_EPOCH},
};
use tokio::sync::broadcast;
use tokio_tungstenite::{connect_async, tungstenite::Message as TungMsg};
use tower_http::{cors::CorsLayer, services::ServeDir};

#[cfg(feature = "remote-proxy")]
const MAX_REMOTE_CACHE_BYTES: usize = 16 * 1024 * 1024;
#[cfg(feature = "remote-proxy")]
const MAX_SINGLE_CACHE_ENTRY: usize = 8 * 1024 * 1024;

#[cfg(feature = "remote-proxy")]
struct RemoteCache {
    entries: HashMap<String, (String, Vec<u8>)>,
    order: VecDeque<String>,
    total_bytes: usize,
}

#[cfg(feature = "remote-proxy")]
impl RemoteCache {
    fn new() -> Self {
        Self {
            entries: HashMap::new(),
            order: VecDeque::new(),
            total_bytes: 0,
        }
    }

    fn get(&self, key: &str) -> Option<(String, Vec<u8>)> {
        self.entries.get(key).cloned()
    }

    fn insert(&mut self, key: String, content_type: String, body: Vec<u8>) {
        if body.len() > MAX_SINGLE_CACHE_ENTRY {
            return;
        }
        while self.total_bytes + body.len() > MAX_REMOTE_CACHE_BYTES {
            let Some(evict) = self.order.pop_front() else {
                break;
            };
            if let Some((_, old)) = self.entries.remove(&evict) {
                self.total_bytes = self.total_bytes.saturating_sub(old.len());
            }
        }
        if let Some((_, prev)) = self.entries.insert(key.clone(), (content_type, body.clone())) {
            self.total_bytes = self.total_bytes.saturating_sub(prev.len());
        } else {
            self.order.push_back(key);
        }
        self.total_bytes += body.len();
    }
}

pub struct AppState {
    pub upstream_url: String,
    pub upstream_reachable: AtomicBool,
    pub active_clients: AtomicUsize,
    pub total_log_lines: AtomicU64,
    pub forwarded_log_lines: AtomicU64,
    pub dropped_log_lines: AtomicU64,
    pub track_self: AtomicBool,
    pub primary_player_id: Mutex<Option<String>>,
    engine: Mutex<Option<AetherEngine>>,
    hud_tx: broadcast::Sender<String>,
    #[cfg(feature = "remote-proxy")]
    http_client: reqwest::Client,
    #[cfg(feature = "remote-proxy")]
    remote_cache: Mutex<RemoteCache>,
}

#[derive(Debug, Clone, Serialize)]
pub struct StatsResponse {
    pub upstream: String,
    pub upstream_reachable: bool,
    pub active_clients: usize,
    pub total_log_lines: u64,
    pub forwarded_log_lines: u64,
    pub dropped_log_lines: u64,
    pub drop_ratio_pct: f64,
}

impl AppState {
    pub fn new(upstream_url: String) -> Self {
        let (hud_tx, _) = broadcast::channel(256);
        #[cfg(feature = "remote-proxy")]
        let http_client = reqwest::Client::builder()
            .timeout(Duration::from_secs(15))
            .build()
            .expect("reqwest client");
        Self {
            upstream_url,
            upstream_reachable: AtomicBool::new(false),
            active_clients: AtomicUsize::new(0),
            total_log_lines: AtomicU64::new(0),
            forwarded_log_lines: AtomicU64::new(0),
            dropped_log_lines: AtomicU64::new(0),
            track_self: AtomicBool::new(true),
            primary_player_id: Mutex::new(None),
            engine: Mutex::new(None),
            hud_tx,
            #[cfg(feature = "remote-proxy")]
            http_client,
            #[cfg(feature = "remote-proxy")]
            remote_cache: Mutex::new(RemoteCache::new()),
        }
    }

    pub fn stats(&self) -> StatsResponse {
        let total = self.total_log_lines.load(Ordering::Relaxed);
        let dropped = self.dropped_log_lines.load(Ordering::Relaxed);
        let forwarded = self.forwarded_log_lines.load(Ordering::Relaxed);
        let drop_ratio_pct = if total > 0 {
            ((dropped as f64 / total as f64) * 1000.0).round() / 10.0
        } else {
            0.0
        };
        StatsResponse {
            upstream: self.upstream_url.clone(),
            upstream_reachable: self.upstream_reachable.load(Ordering::Relaxed),
            active_clients: self.active_clients.load(Ordering::Relaxed),
            total_log_lines: total,
            forwarded_log_lines: forwarded,
            dropped_log_lines: dropped,
            drop_ratio_pct,
        }
    }
}

pub fn load_default_engine() -> AetherEngine {
    if let Ok(ir_dir) = env::var("AETHER_IR_DIR") {
        if let Ok(eng) = AetherEngine::from_split_dir(std::path::Path::new(&ir_dir)) {
            return eng;
        }
    }
    if let Ok(ir_path) = env::var("AETHER_IR_PATH") {
        if let Ok(text) = std::fs::read_to_string(&ir_path) {
            if let Ok(eng) = AetherEngine::from_json(&text) {
                return eng;
            }
        }
    }
    if let Ok(home) = env::var("HOME") {
        let split_dir = PathBuf::from(&home).join(".config/aether-glass/ir");
        if let Ok(eng) = AetherEngine::from_split_dir(&split_dir) {
            return eng;
        }
        let mono_path = PathBuf::from(home).join(".config/aether-glass/aether-ir.json");
        if let Ok(text) = std::fs::read_to_string(mono_path) {
            if let Ok(eng) = AetherEngine::from_json(&text) {
                return eng;
            }
        }
    }
    AetherEngine::empty()
}

pub fn build_router(state: Arc<AppState>, static_dir: Option<PathBuf>) -> Router {
    let craft_routes = Router::new()
        .route("/craft/presets", get(craft_presets_handler))
        .route("/craft/search", get(craft_search_handler))
        .route("/craft/consumables", get(craft_consumables_handler))
        .route("/craft/solve", post(craft_solve_handler))
        .route("/craft/simulate", post(craft_simulate_handler));

    #[allow(unused_mut)]
    let mut app = Router::new()
        .route("/health", get(|| async { "ok" }))
        .route("/stats", get(stats_handler))
        .route("/config", get(config_handler).post(config_handler))
        .route("/ws", get(ws_filtered_handler))
        .route("/ws/raw", get(ws_raw_handler))
        .route("/hud", get(ws_hud_handler))
        .route("/MiniParse", get(ws_miniparse_handler))
        .route("/BeforeLogLineRead", get(ws_before_log_handler));

    #[cfg(feature = "remote-proxy")]
    {
        app = app.route("/remote/{*rest}", get(remote_proxy_handler));
    }

    let mut app = app
        .layer(CorsLayer::permissive())
        .merge(craft_routes)
        .with_state(state);

    if let Some(dir) = static_dir {
        if dir.is_dir() {
            app = app.nest_service("/cactbot", ServeDir::new(dir));
        }
    }

    app
}

async fn stats_handler(State(state): State<Arc<AppState>>) -> Json<StatsResponse> {
    Json(state.stats())
}

static CRAFT_SOLVE_SEMAPHORE: std::sync::OnceLock<tokio::sync::Semaphore> =
    std::sync::OnceLock::new();

fn craft_semaphore() -> &'static tokio::sync::Semaphore {
    CRAFT_SOLVE_SEMAPHORE.get_or_init(|| tokio::sync::Semaphore::new(2))
}

/// Rejects cross-origin browser requests from non-loopback websites on `/craft/*`.
fn verify_loopback_origin(headers: &HeaderMap) -> Result<(), (AxumStatusCode, Json<serde_json::Value>)> {
    if let Some(origin) = headers.get("origin").and_then(|v| v.to_str().ok()) {
        let lower = origin.to_ascii_lowercase();
        let allowed = lower.starts_with("http://127.0.0.1")
            || lower.starts_with("http://localhost")
            || lower.starts_with("http://[::1]");
        if !allowed {
            return Err((
                AxumStatusCode::FORBIDDEN,
                Json(serde_json::json!({ "ok": false, "error": "Cross-origin access forbidden on /craft/*" })),
            ));
        }
    }
    Ok(())
}

#[derive(Debug, Deserialize)]
struct CraftSearchQuery {
    q: Option<String>,
    limit: Option<usize>,
}

async fn craft_presets_handler(
    headers: HeaderMap,
) -> Result<Json<Vec<crate::crafting::RecipeSummary>>, (AxumStatusCode, Json<serde_json::Value>)> {
    verify_loopback_origin(&headers)?;
    Ok(Json(crate::crafting::curated_presets()))
}

async fn craft_search_handler(
    headers: HeaderMap,
    Query(q): Query<CraftSearchQuery>,
) -> Result<Json<Vec<crate::crafting::RecipeSummary>>, (AxumStatusCode, Json<serde_json::Value>)> {
    verify_loopback_origin(&headers)?;
    let query_str = q.q.unwrap_or_default();
    let limit = q.limit.unwrap_or(25).clamp(1, 50);
    Ok(Json(crate::crafting::search_recipes(&query_str, limit)))
}

async fn craft_consumables_handler(
    headers: HeaderMap,
) -> Result<Json<crate::crafting::ConsumablesCatalog>, (AxumStatusCode, Json<serde_json::Value>)> {
    verify_loopback_origin(&headers)?;
    Ok(Json(crate::crafting::list_consumables()))
}

async fn craft_solve_handler(
    headers: HeaderMap,
    Json(req): Json<crate::crafting::SolveRequest>,
) -> Result<Json<crate::crafting::SolveResponse>, (AxumStatusCode, Json<serde_json::Value>)> {
    verify_loopback_origin(&headers)?;
    let Ok(_permit) = craft_semaphore().try_acquire() else {
        return Err((
            AxumStatusCode::TOO_MANY_REQUESTS,
            Json(serde_json::json!({ "ok": false, "error": "Crafting solver busy (max 2 concurrent solves)." })),
        ));
    };
    let joined = tokio::task::spawn_blocking(move || crate::crafting::solve_optimal_macro(&req)).await;
    match joined {
        Ok(Ok(res)) => Ok(Json(res)),
        Ok(Err(msg)) => Err((
            AxumStatusCode::BAD_REQUEST,
            Json(serde_json::json!({ "ok": false, "error": msg })),
        )),
        Err(e) => Err((
            AxumStatusCode::INTERNAL_SERVER_ERROR,
            Json(serde_json::json!({ "ok": false, "error": format!("Solver task failed: {e}") })),
        )),
    }
}

async fn craft_simulate_handler(
    headers: HeaderMap,
    Json(req): Json<crate::crafting::SimulateRequest>,
) -> Result<Json<crate::crafting::SimulateResponse>, (AxumStatusCode, Json<serde_json::Value>)> {
    verify_loopback_origin(&headers)?;
    let joined = tokio::task::spawn_blocking(move || crate::crafting::simulate_history(&req)).await;
    match joined {
        Ok(Ok(res)) => Ok(Json(res)),
        Ok(Err(msg)) => Err((
            AxumStatusCode::BAD_REQUEST,
            Json(serde_json::json!({ "ok": false, "error": msg })),
        )),
        Err(e) => Err((
            AxumStatusCode::INTERNAL_SERVER_ERROR,
            Json(serde_json::json!({ "ok": false, "error": format!("Simulation task failed: {e}") })),
        )),
    }
}

#[derive(Debug, Deserialize)]
struct ConfigQuery {
    track_self: Option<String>,
    player_id: Option<String>,
}

#[derive(Debug, Serialize)]
struct ConfigResponse {
    track_self: bool,
    player_id: Option<String>,
}

async fn config_handler(
    State(state): State<Arc<AppState>>,
    Query(q): Query<ConfigQuery>,
) -> Json<ConfigResponse> {
    if let Some(v) = q.track_self.as_deref() {
        let on = matches!(v, "1" | "true" | "yes" | "on");
        state.track_self.store(on, Ordering::Relaxed);
    }
    if let Some(pid) = q.player_id.as_deref() {
        let trimmed = pid.trim().to_ascii_uppercase();
        if trimmed.len() == 8 && trimmed.starts_with("10") {
            if let Ok(mut guard) = state.primary_player_id.lock() {
                *guard = Some(trimmed);
            }
        }
    }
    let current_pid = state.primary_player_id.lock().ok().and_then(|g| g.clone());
    Json(ConfigResponse {
        track_self: state.track_self.load(Ordering::Relaxed),
        player_id: current_pid,
    })
}

#[cfg(feature = "remote-proxy")]
async fn remote_proxy_handler(
    AxumPath(rest): AxumPath<String>,
    State(state): State<Arc<AppState>>,
) -> Response<Body> {
    let clean = rest.trim_start_matches('/');
    if clean.is_empty() {
        return Response::builder()
            .status(StatusCode::BAD_REQUEST)
            .body(Body::from("invalid remote url"))
            .unwrap();
    }
    let upstream_url = format!("https://{clean}");

    if let Ok(cache) = state.remote_cache.lock() {
        if let Some((ct, body)) = cache.get(&upstream_url) {
            return Response::builder()
                .status(StatusCode::OK)
                .header(header::CONTENT_TYPE, ct)
                .header(header::ACCESS_CONTROL_ALLOW_ORIGIN, "*")
                .body(Body::from(body))
                .unwrap();
        }
    }

    match state.http_client.get(&upstream_url).send().await {
        Ok(resp) => {
            let status =
                StatusCode::from_u16(resp.status().as_u16()).unwrap_or(StatusCode::BAD_GATEWAY);
            let ct = resp
                .headers()
                .get(header::CONTENT_TYPE)
                .and_then(|v| v.to_str().ok())
                .unwrap_or("application/octet-stream")
                .to_string();
            match resp.bytes().await {
                Ok(bytes) => {
                    let body = bytes.to_vec();
                    if status == StatusCode::OK {
                        if let Ok(mut cache) = state.remote_cache.lock() {
                            cache.insert(upstream_url, ct.clone(), body.clone());
                        }
                    }
                    Response::builder()
                        .status(status)
                        .header(header::CONTENT_TYPE, ct)
                        .header(header::ACCESS_CONTROL_ALLOW_ORIGIN, "*")
                        .body(Body::from(body))
                        .unwrap()
                }
                Err(e) => Response::builder()
                    .status(StatusCode::BAD_GATEWAY)
                    .body(Body::from(format!("upstream read error: {e}")))
                    .unwrap(),
            }
        }
        Err(e) => Response::builder()
            .status(StatusCode::BAD_GATEWAY)
            .body(Body::from(format!("upstream fetch error: {e}")))
            .unwrap(),
    }
}

async fn ws_hud_handler(
    ws: WebSocketUpgrade,
    State(state): State<Arc<AppState>>,
) -> impl IntoResponse {
    ws.on_upgrade(move |mut socket| async move {
        let mut rx = state.hud_tx.subscribe();
        while let Ok(payload) = rx.recv().await {
            if socket.send(AxumMsg::Text(payload.into())).await.is_err() {
                break;
            }
        }
    })
}

async fn ws_filtered_handler(
    ws: WebSocketUpgrade,
    State(state): State<Arc<AppState>>,
) -> impl IntoResponse {
    let target = state.upstream_url.clone();
    ws.on_upgrade(move |socket| handle_proxy_socket(socket, state, target, true))
}

async fn ws_raw_handler(
    ws: WebSocketUpgrade,
    State(state): State<Arc<AppState>>,
) -> impl IntoResponse {
    let target = state.upstream_url.clone();
    ws.on_upgrade(move |socket| handle_proxy_socket(socket, state, target, false))
}

async fn ws_miniparse_handler(
    ws: WebSocketUpgrade,
    State(state): State<Arc<AppState>>,
) -> impl IntoResponse {
    let target = replace_ws_path(&state.upstream_url, "/MiniParse");
    ws.on_upgrade(move |socket| handle_proxy_socket(socket, state, target, false))
}

async fn ws_before_log_handler(
    ws: WebSocketUpgrade,
    State(state): State<Arc<AppState>>,
) -> impl IntoResponse {
    let target = replace_ws_path(&state.upstream_url, "/BeforeLogLineRead");
    ws.on_upgrade(move |socket| handle_proxy_socket(socket, state, target, false))
}

fn replace_ws_path(base_url: &str, new_path: &str) -> String {
    if let Some(scheme_end) = base_url.find("://") {
        let rest = &base_url[scheme_end + 3..];
        if let Some(slash) = rest.find('/') {
            return format!("{}{}", &base_url[..scheme_end + 3 + slash], new_path);
        }
    }
    format!("{base_url}{new_path}")
}

async fn handle_proxy_socket(
    client_ws: WebSocket,
    state: Arc<AppState>,
    target_upstream: String,
    apply_filter: bool,
) {
    let upstream_res =
        tokio::time::timeout(Duration::from_secs(3), connect_async(&target_upstream)).await;

    let Ok(Ok((upstream_ws, _))) = upstream_res else {
        state.upstream_reachable.store(false, Ordering::Relaxed);
        let mut client_ws = client_ws;
        let _ = client_ws.close().await;
        return;
    };

    state.upstream_reachable.store(true, Ordering::Relaxed);
    state.active_clients.fetch_add(1, Ordering::Relaxed);

    let (mut client_tx, mut client_rx) = client_ws.split();
    let (mut up_tx, mut up_rx) = upstream_ws.split();
    let state_up = Arc::clone(&state);

    let now_epoch_ms = || -> u64 {
        SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map(|d| d.as_millis() as u64)
            .unwrap_or(0)
    };
    let last_upstream_ms = Arc::new(AtomicU64::new(now_epoch_ms()));
    let last_up_c2u = Arc::clone(&last_upstream_ms);
    let last_up_u2c = Arc::clone(&last_upstream_ms);

    let mut c2u = tokio::spawn(async move {
        // Send a WebSocket Ping to upstream IINACT every 15s and tear down stale half-open sockets
        // (e.g. after Wine/FFXIV restarts) if no upstream frame or Pong arrives for 35s.
        let mut ping_tick = tokio::time::interval(Duration::from_secs(15));
        ping_tick.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Skip);
        ping_tick.tick().await; // skip immediate first tick

        loop {
            tokio::select! {
                _ = ping_tick.tick() => {
                    let idle_ms = now_epoch_ms().saturating_sub(last_up_c2u.load(Ordering::Relaxed));
                    if idle_ms > 35_000 {
                        let _ = up_tx.close().await;
                        break;
                    }
                    if up_tx.send(TungMsg::Ping(Vec::new().into())).await.is_err() {
                        break;
                    }
                }
                maybe_msg = client_rx.next() => {
                    let Some(Ok(msg)) = maybe_msg else { break };
                    let tung_msg = match msg {
                        AxumMsg::Text(t) => TungMsg::Text(t.to_string().into()),
                        AxumMsg::Binary(b) => TungMsg::Binary(b),
                        AxumMsg::Ping(p) => TungMsg::Ping(p),
                        AxumMsg::Pong(p) => TungMsg::Pong(p),
                        AxumMsg::Close(_) => {
                            let _ = up_tx.close().await;
                            break;
                        }
                    };
                    if up_tx.send(tung_msg).await.is_err() {
                        break;
                    }
                }
            }
        }
    });

    let mut u2c = tokio::spawn(async move {
        let mut flush_tick = tokio::time::interval(Duration::from_millis(100));
        flush_tick.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Skip);
        loop {
            let msg_opt = tokio::select! {
                _ = flush_tick.tick(), if apply_filter => {
                    if state_up.hud_tx.receiver_count() > 0 {
                        let now = SystemTime::now()
                            .duration_since(UNIX_EPOCH)
                            .map(|d| d.as_secs_f64())
                            .unwrap_or(0.0);
                        if let Ok(mut guard) = state_up.engine.lock() {
                            if let Some(eng) = guard.as_mut() {
                                for ev in eng.flush_pending_triggers(now) {
                                    if let Ok(s) = serde_json::to_string(&ev) {
                                        let _ = state_up.hud_tx.send(s);
                                    }
                                }
                            }
                        }
                    }
                    continue;
                }
                m = up_rx.next() => m,
            };
            let Some(Ok(msg)) = msg_opt else { break };
            last_up_u2c.store(now_epoch_ms(), Ordering::Relaxed);
            match msg {
                TungMsg::Text(t) => {
                    let text: &str = t.as_ref();
                    if apply_filter {
                        if let Some(pid) = filter::extract_primary_player_id(text) {
                            if let Ok(mut guard) = state_up.primary_player_id.lock() {
                                *guard = Some(pid);
                            }
                        }
                        let self_pid = if state_up.track_self.load(Ordering::Relaxed) {
                            state_up
                                .primary_player_id
                                .lock()
                                .ok()
                                .and_then(|g| g.clone())
                        } else {
                            None
                        };
                        let (forward, was_log) =
                            filter::evaluate_ws_message_with_self(text, self_pid.as_deref());
                        if was_log {
                            state_up.total_log_lines.fetch_add(1, Ordering::Relaxed);
                            if forward {
                                state_up.forwarded_log_lines.fetch_add(1, Ordering::Relaxed);
                            } else {
                                state_up.dropped_log_lines.fetch_add(1, Ordering::Relaxed);
                                continue;
                            }
                        }
                        if state_up.hud_tx.receiver_count() > 0 {
                            let now = SystemTime::now()
                                .duration_since(UNIX_EPOCH)
                                .map(|d| d.as_secs_f64())
                                .unwrap_or(0.0);
                            if let Ok(mut guard) = state_up.engine.lock() {
                                let eng = guard.get_or_insert_with(load_default_engine);
                                for ev in eng.process_ws_message(text, now) {
                                    if let Ok(s) = serde_json::to_string(&ev) {
                                        let _ = state_up.hud_tx.send(s);
                                    }
                                }
                            }
                        }
                    }
                    if client_tx
                        .send(AxumMsg::Text(text.to_owned().into()))
                        .await
                        .is_err()
                    {
                        break;
                    }
                }
                TungMsg::Binary(b) => {
                    if client_tx.send(AxumMsg::Binary(b)).await.is_err() {
                        break;
                    }
                }
                TungMsg::Ping(p) => {
                    if client_tx.send(AxumMsg::Ping(p)).await.is_err() {
                        break;
                    }
                }
                TungMsg::Pong(p) => {
                    if client_tx.send(AxumMsg::Pong(p)).await.is_err() {
                        break;
                    }
                }
                TungMsg::Close(_) => {
                    let _ = client_tx.close().await;
                    break;
                }
                TungMsg::Frame(_) => {}
            }
        }
    });

    tokio::select! {
        _ = &mut c2u => { u2c.abort(); },
        _ = &mut u2c => { c2u.abort(); },
    }

    state.active_clients.fetch_sub(1, Ordering::Relaxed);
}

pub fn spawn_upstream_probe(state: Arc<AppState>) {
    tokio::spawn(async move {
        let host_port = state
            .upstream_url
            .trim_start_matches("ws://")
            .trim_start_matches("wss://")
            .split('/')
            .next()
            .unwrap_or("127.0.0.1:10501")
            .to_owned();

        loop {
            let reachable = tokio::time::timeout(
                Duration::from_millis(500),
                tokio::net::TcpStream::connect(&host_port),
            )
            .await
            .map(|r| r.is_ok())
            .unwrap_or(false);
            state.upstream_reachable.store(reachable, Ordering::Relaxed);
            tokio::time::sleep(Duration::from_secs(2)).await;
        }
    });
}

#[cfg(test)]
mod integration_tests {
    use super::*;
    use tokio::net::TcpListener;
    use tokio_tungstenite::accept_async;

    #[tokio::test]
    async fn proxy_filters_player_noise_and_forwards_boss_and_rpc() {
        let up_listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
        let up_addr = up_listener.local_addr().unwrap();

        tokio::spawn(async move {
            let (stream, _) = up_listener.accept().await.unwrap();
            let mut ws = accept_async(stream).await.unwrap();

            if let Some(Ok(TungMsg::Text(req))) = ws.next().await {
                assert!(req.contains("cactbotLoadUser"));
                ws.send(TungMsg::Text(r#"{"rseq":0,"userLocation":"/tmp"}"#.into()))
                    .await
                    .unwrap();
            }

            ws.send(TungMsg::Text(
                r#"{"type":"LogLine","line":["21","2026-12-19T13:15:19Z","1048311F","Player","0007","attack"]}"#.into(),
            ))
            .await
            .unwrap();
            ws.send(TungMsg::Text(
                r#"{"type":"LogLine","line":["20","2026-12-19T13:15:19Z","40001438","Eye of the Scorpion","BF00","Eyes on Me"]}"#.into(),
            ))
            .await
            .unwrap();
            ws.send(TungMsg::Text(
                r#"{"type":"LogLine","line":["27","2026-12-19T13:15:20Z","1048311F","Player","0000","0000","008B"]}"#.into(),
            ))
            .await
            .unwrap();
            let _ = ws.close(None).await;
        });

        let proxy_listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
        let proxy_addr = proxy_listener.local_addr().unwrap();
        let state = Arc::new(AppState::new(format!("ws://{up_addr}/ws")));
        let app = build_router(Arc::clone(&state), None);
        tokio::spawn(async move {
            axum::serve(proxy_listener, app).await.unwrap();
        });

        let (mut client, _) = connect_async(format!("ws://{proxy_addr}/ws"))
            .await
            .unwrap();
        client
            .send(TungMsg::Text(
                r#"{"call":"cactbotLoadUser","overlayName":"raidboss","rseq":0}"#.into(),
            ))
            .await
            .unwrap();

        let mut received = Vec::new();
        while let Some(Ok(msg)) = client.next().await {
            if let TungMsg::Text(t) = msg {
                received.push(t.to_string());
            } else if matches!(msg, TungMsg::Close(_)) {
                break;
            }
        }

        assert_eq!(received.len(), 3);
        assert!(received[0].contains(r#""rseq":0"#));
        assert!(received[1].contains("BF00"));
        assert!(received[2].contains("008B"));

        let stats = state.stats();
        assert_eq!(stats.total_log_lines, 3);
        assert_eq!(stats.forwarded_log_lines, 2);
        assert_eq!(stats.dropped_log_lines, 1);
    }
}
