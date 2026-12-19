use aether_proxy::server::{build_router, spawn_upstream_probe, AppState};
use std::{env, net::SocketAddr, path::PathBuf, sync::Arc};
use tokio::net::TcpListener;

fn parse_args() -> (SocketAddr, String, Option<PathBuf>) {
    let mut listen: SocketAddr = env::var("AETHER_LISTEN")
        .ok()
        .and_then(|s| s.parse().ok())
        .unwrap_or_else(|| "127.0.0.1:10502".parse().unwrap());
    let mut upstream =
        env::var("AETHER_UPSTREAM").unwrap_or_else(|_| "ws://127.0.0.1:10501/ws".to_string());
    let mut static_dir = env::var("AETHER_STATIC_DIR").ok().map(PathBuf::from);

    let mut args = env::args().skip(1);
    while let Some(arg) = args.next() {
        match arg.as_str() {
            "--listen" => {
                if let Some(v) = args.next() {
                    if let Ok(addr) = v.parse() {
                        listen = addr;
                    }
                }
            }
            "--upstream" => {
                if let Some(v) = args.next() {
                    upstream = v;
                }
            }
            "--static-dir" => {
                if let Some(v) = args.next() {
                    static_dir = Some(PathBuf::from(v));
                }
            }
            _ => {}
        }
    }
    (listen, upstream, static_dir)
}

#[tokio::main]
async fn main() {
    let (listen_addr, upstream_url, static_dir) = parse_args();
    let state = Arc::new(AppState::new(upstream_url.clone()));
    spawn_upstream_probe(Arc::clone(&state));

    let app = build_router(state, static_dir.clone());
    let listener = TcpListener::bind(listen_addr)
        .await
        .unwrap_or_else(|e| panic!("Failed to bind {listen_addr}: {e}"));

    eprintln!(
        "aether-proxy listening on http://{listen_addr} -> upstream {upstream_url} (static: {:?})",
        static_dir
    );

    axum::serve(listener, app)
        .with_graceful_shutdown(async {
            let _ = tokio::signal::ctrl_c().await;
        })
        .await
        .expect("server error");
}
