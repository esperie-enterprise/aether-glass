use crate::audio::{AudioEngine, ChimeLevel};
use crate::combat_suite::{CombatSuiteSnapshot, CombatSuiteTracker};
use crate::config::WinConfig;
use crate::rotation_coach::{RotationCoachSnapshot, RotationCoachTracker};
use aether_proxy::{
    dps::{parse_combat_data, DpsSnapshot},
    engine::{AetherEngine, HudEvent, TimelineBar},
    server::{build_router, spawn_upstream_probe, AppState, StatsResponse},
};
use futures_util::{SinkExt, StreamExt};
use std::{
    sync::{atomic::Ordering, Arc, Mutex},
    time::{Duration, Instant, SystemTime, UNIX_EPOCH},
};
use tokio::net::TcpListener;
use tokio::sync::mpsc::{self, UnboundedSender};
use tokio_tungstenite::{connect_async, tungstenite::Message as TungMsg};

#[derive(Debug, Clone)]
pub struct ActiveAlert {
    pub id: String,
    pub level: String,
    pub text: String,
    pub expires_at: Instant,
}

#[derive(Debug, Clone)]
pub struct SharedOverlayState {
    pub config: WinConfig,
    pub is_locked: bool,
    pub zone_count: usize,
    pub active_zone: String,
    pub active_zone_mode: String,
    pub player_job: String,
    pub alerts: Vec<ActiveAlert>,
    pub timeline_active: bool,
    pub timeline_elapsed: f64,
    pub timeline_anchor: Instant,
    pub timeline_bars: Vec<TimelineBar>,
    pub dps: Option<DpsSnapshot>,
    pub combat_suite: CombatSuiteSnapshot,
    pub rotation_coach: RotationCoachSnapshot,
    pub is_replaying: bool,
}

impl SharedOverlayState {
    pub fn new(config: WinConfig, zone_count: usize) -> Self {
        Self {
            config,
            is_locked: true,
            zone_count,
            active_zone: String::new(),
            active_zone_mode: "fallback".to_string(),
            player_job: "ADV".to_string(),
            alerts: Vec::new(),
            timeline_active: false,
            timeline_elapsed: 0.0,
            timeline_anchor: Instant::now(),
            timeline_bars: Vec::new(),
            dps: None,
            combat_suite: CombatSuiteSnapshot::default(),
            rotation_coach: RotationCoachSnapshot::default(),
            is_replaying: false,
        }
    }

    pub fn prune_expired_alerts(&mut self) -> bool {
        let now = Instant::now();
        let before = self.alerts.len();
        self.alerts.retain(|a| a.expires_at > now);
        self.alerts.len() != before
    }

    pub fn needs_animation_tick(&self) -> bool {
        !self.alerts.is_empty()
            || self.timeline_active
            || !self.is_locked
            || self.combat_suite.boss_cast.is_some()
            || !self.combat_suite.active_mits.is_empty()
            || !self.combat_suite.active_bursts.is_empty()
            || !self.combat_suite.esuna_targets.is_empty()
            || self.rotation_coach.in_combat
    }
}

pub enum RuntimeCommand {
    RequestEndEncounter,
    ReplayTestFight,
    SyncTrackSelf(bool),
}

pub struct RuntimeBridge {
    pub shared: Arc<Mutex<SharedOverlayState>>,
    pub proxy_state: Arc<AppState>,
    pub audio: Arc<AudioEngine>,
    cmd_tx: UnboundedSender<RuntimeCommand>,
}

impl RuntimeBridge {
    pub fn start(config: WinConfig, on_ui_dirty: Arc<dyn Fn() + Send + Sync>) -> Self {
        let engine = WinConfig::resolve_ir_dir()
            .and_then(|d| AetherEngine::from_split_dir(&d).ok())
            .unwrap_or_else(AetherEngine::empty);
        let zone_count = engine.zone_count();

        let shared = Arc::new(Mutex::new(SharedOverlayState::new(
            config.clone(),
            zone_count,
        )));
        let proxy_state = Arc::new(AppState::new(config.upstream_ws.clone()));
        proxy_state
            .track_self
            .store(config.rotation_coach_enabled, Ordering::Relaxed);
        let audio = Arc::new(AudioEngine::new());
        let (cmd_tx, mut cmd_rx) = mpsc::unbounded_channel::<RuntimeCommand>();

        let shared_bg = Arc::clone(&shared);
        let proxy_bg = Arc::clone(&proxy_state);
        let audio_bg = Arc::clone(&audio);
        let notify_bg = Arc::clone(&on_ui_dirty);
        let port = config.proxy_port;

        std::thread::spawn(move || {
            let rt = tokio::runtime::Builder::new_multi_thread()
                .worker_threads(2)
                .enable_all()
                .build()
                .expect("tokio runtime");

            rt.block_on(async move {
                // 1. Start embedded Rust `aether-proxy` HTTP/WS server on 127.0.0.1:<port>
                spawn_upstream_probe(Arc::clone(&proxy_bg));
                let router = build_router(Arc::clone(&proxy_bg), None);
                let listen_addr = format!("127.0.0.1:{port}");
                if let Ok(listener) = TcpListener::bind(&listen_addr).await {
                    tokio::spawn(async move {
                        let _ = axum::serve(listener, router).await;
                    });
                }

                let engine = Arc::new(Mutex::new(engine));
                let combat_suite = Arc::new(Mutex::new(CombatSuiteTracker::new()));
                let rotation_coach = Arc::new(Mutex::new(RotationCoachTracker::new()));
                let (end_tx, mut end_rx) = mpsc::unbounded_channel::<String>();

                // 2. Command handler (Replay Test Fight + Reset DPS + SyncTrackSelf)
                let eng_cmd = Arc::clone(&engine);
                let cs_cmd = Arc::clone(&combat_suite);
                let rc_cmd = Arc::clone(&rotation_coach);
                let shared_cmd = Arc::clone(&shared_bg);
                let proxy_cmd = Arc::clone(&proxy_bg);
                let audio_cmd = Arc::clone(&audio_bg);
                let notify_cmd = Arc::clone(&notify_bg);
                let end_tx_cmd = end_tx.clone();
                tokio::spawn(async move {
                    while let Some(cmd) = cmd_rx.recv().await {
                        match cmd {
                            RuntimeCommand::RequestEndEncounter => {
                                let _ = end_tx_cmd.send(r#"{"call":"requestEnd"}"#.to_string());
                                if let Ok(mut st) = shared_cmd.lock() {
                                    st.dps = None;
                                }
                                notify_cmd();
                            }
                            RuntimeCommand::SyncTrackSelf(on) => {
                                proxy_cmd.track_self.store(on, Ordering::Relaxed);
                            }
                            RuntimeCommand::ReplayTestFight => {
                                let eng_r = Arc::clone(&eng_cmd);
                                let cs_r = Arc::clone(&cs_cmd);
                                let rc_r = Arc::clone(&rc_cmd);
                                let sh_r = Arc::clone(&shared_cmd);
                                let au_r = Arc::clone(&audio_cmd);
                                let no_r = Arc::clone(&notify_cmd);
                                tokio::spawn(async move {
                                    run_replay_sequence(eng_r, cs_r, rc_r, sh_r, au_r, no_r).await;
                                });
                            }
                        }
                    }
                });

                // 3. Persistent local WS tap into our embedded proxy (`ws://127.0.0.1:<port>/ws`)
                let ws_url = format!("ws://127.0.0.1:{port}/ws");
                loop {
                    tokio::time::sleep(Duration::from_millis(400)).await;
                    let Ok((ws, _)) = connect_async(&ws_url).await else {
                        tokio::time::sleep(Duration::from_secs(2)).await;
                        continue;
                    };
                    let (mut tx, mut rx) = ws.split();
                    let sub = r#"{"call":"subscribe","events":["LogLine","ChangeZone","ChangePrimaryPlayer","PartyChanged","CombatData","onPlayerChangedEvent"]}"#;
                    if tx.send(TungMsg::Text(sub.into())).await.is_err() {
                        continue;
                    }
                    let _ = tx
                        .send(TungMsg::Text(
                            r#"{"call":"getCombatants","rseq":"aether-seed-combatants"}"#.into(),
                        ))
                        .await;

                    let mut tick = tokio::time::interval(Duration::from_millis(200));
                    tick.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Skip);

                    loop {
                        tokio::select! {
                            _ = tick.tick() => {
                                let now = now_unix_secs();
                                let mut dirty = false;

                                let (events, job_str) = {
                                    let Ok(mut eng) = engine.lock() else { continue };
                                    let evs = eng.flush_pending_triggers(now);
                                    (evs, eng.primary_job().to_string())
                                };
                                if !events.is_empty() {
                                    apply_hud_events(
                                        events,
                                        &job_str,
                                        &shared_bg,
                                        &audio_bg,
                                        &notify_bg,
                                    );
                                    dirty = true;
                                }

                                let (stance_en, coach_en) = shared_bg
                                    .lock()
                                    .map(|s| (s.config.stance_watchdog_enabled, s.config.rotation_coach_enabled))
                                    .unwrap_or((true, true));

                                let cs_snap = combat_suite
                                    .lock()
                                    .ok()
                                    .map(|mut cs| cs.snapshot(now, stance_en));
                                let rc_snap = if coach_en {
                                    rotation_coach.lock().ok().map(|mut rc| rc.snapshot(now))
                                } else {
                                    None
                                };
                                if let Ok(mut st) = shared_bg.lock() {
                                    if let Some(cs) = cs_snap {
                                        if cs.boss_cast.is_some()
                                            || !cs.active_mits.is_empty()
                                            || !cs.active_bursts.is_empty()
                                            || !cs.esuna_targets.is_empty()
                                            || st.combat_suite.boss_cast.is_some()
                                        {
                                            dirty = true;
                                        }
                                        st.combat_suite = cs;
                                    }
                                    if let Some(rc) = rc_snap {
                                        if rc.in_combat || st.rotation_coach.in_combat {
                                            dirty = true;
                                        }
                                        st.rotation_coach = rc;
                                    }
                                }
                                if dirty {
                                    notify_bg();
                                }
                            }
                            Some(out_msg) = end_rx.recv() => {
                                if tx.send(TungMsg::Text(out_msg.into())).await.is_err() {
                                    break;
                                }
                            }
                            maybe_msg = rx.next() => {
                                let Some(Ok(msg)) = maybe_msg else { break };
                                if let TungMsg::Text(t) = msg {
                                    let text: &str = t.as_ref();
                                    if text.contains("\"ChangeZone\"") {
                                        let _ = tx
                                            .send(TungMsg::Text(
                                                r#"{"call":"getCombatants","rseq":"aether-seed-combatants"}"#.into(),
                                            ))
                                            .await;
                                    }
                                    let mut dirty = false;

                                    if let Some(snap) = parse_combat_data(text) {
                                        if let Ok(mut st) = shared_bg.lock() {
                                            st.dps = Some(snap);
                                        }
                                        dirty = true;
                                    }

                                    let now = now_unix_secs();
                                    let (events, job_str) = {
                                        let Ok(mut eng) = engine.lock() else { continue };
                                        let evs = eng.process_ws_message(text, now);
                                        (evs, eng.primary_job().to_string())
                                    };

                                    if !events.is_empty() {
                                        apply_hud_events(
                                            events,
                                            &job_str,
                                            &shared_bg,
                                            &audio_bg,
                                            &notify_bg,
                                        );
                                        dirty = true;
                                    } else if let Ok(mut st) = shared_bg.lock() {
                                        if st.player_job != job_str {
                                            st.player_job = job_str;
                                        }
                                    }

                                    // Feed Combat Suite & Rotation Coach
                                    let (esuna_tts, stance_en, coach_en, speak_tts, rate, vol) = shared_bg
                                        .lock()
                                        .map(|s| (
                                            s.config.esuna_tts_hint_enabled,
                                            s.config.stance_watchdog_enabled,
                                            s.config.rotation_coach_enabled,
                                            s.config.native_tts,
                                            s.config.tts_rate,
                                            s.config.tts_volume,
                                        ))
                                        .unwrap_or((true, true, true, true, 1, 100));

                                    if let Ok(mut cs) = combat_suite.lock() {
                                        if cs.process_ws_message(text, now, esuna_tts) {
                                            let snap = cs.snapshot(now, stance_en);
                                            let tts_items: Vec<String> = cs.pending_tts.drain(..).collect();
                                            drop(cs);
                                            if speak_tts {
                                                for line in tts_items {
                                                    audio_bg.speak(line, rate, vol);
                                                }
                                            }
                                            if let Ok(mut st) = shared_bg.lock() {
                                                st.combat_suite = snap;
                                            }
                                            dirty = true;
                                        }
                                    }

                                    if coach_en {
                                        if let Ok(mut rc) = rotation_coach.lock() {
                                            if rc.process_ws_message(text, now) {
                                                if !rc.primary_player_id.is_empty() {
                                                    if let Ok(mut g) = proxy_bg.primary_player_id.lock() {
                                                        if g.as_deref() != Some(rc.primary_player_id.as_str()) {
                                                            *g = Some(rc.primary_player_id.clone());
                                                        }
                                                    }
                                                }
                                                let snap = rc.snapshot(now);
                                                drop(rc);
                                                if let Ok(mut st) = shared_bg.lock() {
                                                    st.rotation_coach = snap;
                                                }
                                                dirty = true;
                                            }
                                        }
                                    }

                                    if dirty {
                                        notify_bg();
                                    }
                                }
                            }
                        }
                    }
                }
            });
        });

        Self {
            shared,
            proxy_state,
            audio,
            cmd_tx,
        }
    }

    pub fn stats(&self) -> StatsResponse {
        self.proxy_state.stats()
    }

    pub fn send_command(&self, cmd: RuntimeCommand) {
        let _ = self.cmd_tx.send(cmd);
    }
}

fn now_unix_secs() -> f64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs_f64())
        .unwrap_or(0.0)
}

fn apply_hud_events(
    events: Vec<HudEvent>,
    player_job: &str,
    shared: &Arc<Mutex<SharedOverlayState>>,
    audio: &Arc<AudioEngine>,
    notify: &Arc<dyn Fn() + Send + Sync>,
) {
    for ev in events {
        match ev {
            HudEvent::Zone {
                zone_name, mode, ..
            } => {
                if let Ok(mut st) = shared.lock() {
                    st.active_zone = zone_name;
                    st.active_zone_mode = mode;
                    st.player_job = player_job.to_string();
                }
            }
            HudEvent::Clear => {
                if let Ok(mut st) = shared.lock() {
                    st.alerts.clear();
                    st.timeline_active = false;
                    st.timeline_bars.clear();
                }
            }
            HudEvent::Timeline {
                active,
                elapsed,
                bars,
            } => {
                if let Ok(mut st) = shared.lock() {
                    st.timeline_active = active;
                    st.timeline_elapsed = elapsed;
                    st.timeline_anchor = Instant::now();
                    st.timeline_bars = bars;
                }
            }
            HudEvent::Alert {
                id,
                level,
                text,
                tts,
                ttl_ms,
                delay_ms,
            } => {
                let emit = {
                    let sh = Arc::clone(shared);
                    let au = Arc::clone(audio);
                    let no = Arc::clone(notify);
                    move || {
                        let (play_chime, speak_tts, rate, vol) = {
                            let Ok(mut st) = sh.lock() else { return };
                            let exp = Instant::now() + Duration::from_millis(ttl_ms.max(1500));
                            st.alerts.retain(|a| a.id != id);
                            st.alerts.insert(
                                0,
                                ActiveAlert {
                                    id: id.clone(),
                                    level: level.clone(),
                                    text: text.clone(),
                                    expires_at: exp,
                                },
                            );
                            st.alerts.truncate(3);
                            (
                                st.config.native_chimes,
                                st.config.native_tts,
                                st.config.tts_rate,
                                st.config.tts_volume,
                            )
                        };
                        if play_chime {
                            let cl = match level.as_str() {
                                "alarm" => ChimeLevel::Alarm,
                                "alert" => ChimeLevel::Alert,
                                _ => ChimeLevel::Info,
                            };
                            au.play_chime(cl);
                        }
                        if speak_tts {
                            if let Some(ref t) = tts {
                                au.speak(t.clone(), rate, vol);
                            }
                        }
                        no();
                    }
                };

                if delay_ms > 50 {
                    tokio::spawn(async move {
                        tokio::time::sleep(Duration::from_millis(delay_ms)).await;
                        emit();
                    });
                } else {
                    emit();
                }
            }
        }
    }
}

async fn run_replay_sequence(
    engine: Arc<Mutex<AetherEngine>>,
    combat_suite: Arc<Mutex<CombatSuiteTracker>>,
    rotation_coach: Arc<Mutex<RotationCoachTracker>>,
    shared: Arc<Mutex<SharedOverlayState>>,
    audio: Arc<AudioEngine>,
    notify: Arc<dyn Fn() + Send + Sync>,
) {
    if let Ok(mut st) = shared.lock() {
        st.is_replaying = true;
    }
    notify();

    let steps: &[(u64, &str)] = &[
        (0, "01|2026-12-19T13:15:10Z|541|the Clyteum|h"),
        (100, "02|2026-12-19T13:15:10Z|1048311F|Warrior of Light|h"),
        (150, "03|2026-12-19T13:15:10Z|1048311F|Warrior of Light|15|64|0"),
        (250, "260|2026-12-19T13:15:11Z|1"),
        (300, "41|2026-12-19T13:15:14Z|80030068|7DC|02|1583|0F|h"),
        (600, "26|2026-12-19T13:15:15Z|4A9|Reprisal|15.0|1048311F|Warrior of Light|40001438|Eye of the Scorpion|00"),
        (800, "26|2026-12-19T13:15:16Z|E65|Starry Muse|20.0|10483120|Picto Ally|1048311F|Warrior of Light|00"),
        (1200, "20|2026-12-19T13:15:19Z|40001438|Eye of the Scorpion|BF00|Eyes on Me|40001438|Eye of the Scorpion|4.7|-615.0|575.0|0.0|0.0"),
        (2000, "21|2026-12-19T13:15:20Z|1048311F|Warrior of Light|1CE5|Inner Release|1048311F|Warrior of Light|00|00"),
        (3400, "20|2026-12-19T13:15:23Z|40001438|Eye of the Scorpion|C3FF|Petrifying Beam|40001438|Eye of the Scorpion|4.0|-615.0|555.0|0.0|0.0"),
        (4500, "21|2026-12-19T13:15:24Z|1048311F|Warrior of Light|DD8|Fell Cleave|40001438|Eye of the Scorpion|03|40000000"),
        (5800, "20|2026-12-19T13:15:25Z|40001438|Eye of the Scorpion|BEFD|Motion Scanner|40001438|Eye of the Scorpion|4.0|-615.0|575.0|0.0|0.0"),
        (7800, "26|2026-12-19T13:15:28Z|1447|Motion Tracker|4.0|E0000000||1048311F|Warrior of Light|00"),
        (10200, "20|2026-12-19T13:15:32Z|40001438|Eye of the Scorpion|BF05|Penetrator Missile|1048311F|Warrior of Light|5.0|-615.0|575.0|0.0|0.0"),
        (12600, "20|2026-12-19T13:15:36Z|40001438|Eye of the Scorpion|BF03|Anti-personnel Missile|1048311F|Warrior of Light|5.0|-615.0|575.0|0.0|0.0"),
        (16000, "33|2026-12-19T13:15:42Z|80030068|4000000F|00|00|00|00"),
    ];

    let mut prev_ms = 0u64;
    for &(offset_ms, line) in steps {
        if offset_ms > prev_ms {
            tokio::time::sleep(Duration::from_millis(offset_ms - prev_ms)).await;
        }
        prev_ms = offset_ms;
        let sim_now = now_unix_secs();
        let (evs, job) = {
            let Ok(mut eng) = engine.lock() else { break };
            (eng.process_raw_line(line, sim_now), eng.primary_job().to_string())
        };
        if let Ok(mut cs) = combat_suite.lock() {
            cs.process_raw_line(line, sim_now, false);
            let snap = cs.snapshot(sim_now, false);
            if let Ok(mut st) = shared.lock() {
                st.combat_suite = snap;
            }
        }
        if let Ok(mut rc) = rotation_coach.lock() {
            rc.process_raw_line(line, sim_now);
            let snap = rc.snapshot(sim_now);
            if let Ok(mut st) = shared.lock() {
                st.rotation_coach = snap;
            }
        }
        if !evs.is_empty() {
            apply_hud_events(evs, &job, &shared, &audio, &notify);
        }
        notify();
    }

    if let Ok(mut st) = shared.lock() {
        st.is_replaying = false;
    }
    notify();
}
