use aether_proxy::server::{build_router, spawn_upstream_probe, AppState};
use std::{env, net::SocketAddr, path::PathBuf, sync::Arc, time::Duration};
use tokio::net::TcpListener;

#[cfg(unix)]
extern "C" {
    fn kill(pid: i32, sig: i32) -> i32;
}

#[cfg(unix)]
fn is_pid_alive(pid: i32) -> bool {
    if pid <= 1 {
        return false;
    }
    // kill(pid, 0) returns 0 if process exists and is signalable (or EPERM if owned by another user)
    unsafe { kill(pid, 0) == 0 }
}

#[cfg(not(unix))]
fn is_pid_alive(_pid: i32) -> bool {
    true
}

fn parse_args() -> (SocketAddr, String, Option<PathBuf>, Option<i32>) {
    let mut listen: SocketAddr = env::var("AETHER_LISTEN")
        .ok()
        .and_then(|s| s.parse().ok())
        .unwrap_or_else(|| "127.0.0.1:10502".parse().unwrap());
    let mut upstream =
        env::var("AETHER_UPSTREAM").unwrap_or_else(|_| "ws://127.0.0.1:10501/ws".to_string());
    let mut static_dir = env::var("AETHER_STATIC_DIR").ok().map(PathBuf::from);
    let mut parent_pid: Option<i32> = None;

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
            "--parent-pid" => {
                if let Some(v) = args.next() {
                    if let Ok(pid) = v.parse::<i32>() {
                        if pid > 1 {
                            parent_pid = Some(pid);
                        }
                    }
                }
            }
            _ => {}
        }
    }
    (listen, upstream, static_dir, parent_pid)
}

#[tokio::main]
async fn main() {
    let (listen_addr, upstream_url, static_dir, parent_pid) = parse_args();
    let state = Arc::new(AppState::new(upstream_url.clone()));
    spawn_upstream_probe(Arc::clone(&state));

    let app = build_router(state, static_dir.clone());
    let listener = TcpListener::bind(listen_addr)
        .await
        .unwrap_or_else(|e| panic!("Failed to bind {listen_addr}: {e}"));

    eprintln!(
        "aether-proxy listening on http://{listen_addr} -> upstream {upstream_url} (static: {:?}, parent_pid: {:?})",
        static_dir, parent_pid
    );

    axum::serve(listener, app)
        .with_graceful_shutdown(async move {
            let ctrl_c = async {
                let _ = tokio::signal::ctrl_c().await;
            };
            let parent_watch = async move {
                if let Some(ppid) = parent_pid {
                    let mut interval = tokio::time::interval(Duration::from_secs(2));
                    loop {
                        interval.tick().await;
                        if !is_pid_alive(ppid) {
                            eprintln!("aether-proxy: parent pid {ppid} exited; shutting down cleanly");
                            break;
                        }
                    }
                } else {
                    std::future::pending::<()>().await;
                }
            };
            tokio::select! {
                _ = ctrl_c => {},
                _ = parent_watch => {},
            }
        })
        .await
        .expect("server error");
}
