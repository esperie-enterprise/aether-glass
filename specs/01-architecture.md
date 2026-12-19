# 01 — System Architecture

## 1. Problem Context

On macOS, **XIV on Mac** runs `ffxiv_dx11.exe` inside Wine alongside Dalamud + **IINACT** (which provides ACT-compatible log lines and OverlayPlugin's WebSocket Server on `ws://127.0.0.1:10501/ws`). Historically, rendering web overlays (cactbot raidboss, DPS meters) required **Browsingway**, which runs a full Windows **CEF (Chromium Embedded Framework)** instance *inside Wine*:

- **Memory footprint:** ~800 MB–1.5 GB RAM for Wine CEF renderer/GPU processes.
- **CPU / frame pacing:** Every FFXIV combat log line (350,000+ lines in a 24-man alliance raid; up to 500–1,000 lines/sec during burst windows) is serialized to JSON by IINACT, sent over WebSocket to CEF, and tested against hundreds of JavaScript regular expressions inside cactbot's renderer thread.
- **Platform friction:** Wine-composited overlays cannot take advantage of native macOS `NSPanel` window levels, native Apple Silicon WebKit/Metal compositing, or macOS active-application notifications.

## 2. Target Architecture (Phase 1)

`aether-glass` cleanly decouples **game data capture** (kept in IINACT) from **filtering** (`aether-proxy` / `BuiltInProxy`) and **native rendering** (`AetherGlass.app`):

```
┌──────────────────────────────────────────────────────────────────────┐
│ XIV on Mac (Wine / D3DMetal)                                         │
│   FFXIV Client + Dalamud + IINACT (OverlayPlugin WSServer)           │
│     └── listens on ws://127.0.0.1:10501/ws  (raw ACT + OverlayPlugin)│
└──────────────────────────────────┬───────────────────────────────────┘
                                   │ 1:1 WebSocket per overlay client
                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│ Pre-Filter Proxy (127.0.0.1:10502)                                   │
│   Primary:  Rust `aether-proxy` (Axum + Tokio + tungstenite)         │
│   Fallback: Native Swift `BuiltInProxy` (Network.framework)          │
│                                                                      │
│   Endpoints:                                                         │
│     GET /ws        → Filtered WS stream (85–95% player noise dropped)│
│     GET /ws/raw    → Unfiltered WS passthrough (for DPS meters)      │
│     GET /stats     → Live JSON counters & upstream reachability      │
│     GET /health    → Plaintext "ok" readiness probe                  │
│     GET /cactbot/* → Optional local static file serving (Rust proxy) │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │ Localhost loopback (127.0.0.1)
                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│ AetherGlass.app (Native arm64 macOS AppKit Menu-Bar App)             │
│   ├── AppDelegate (main.swift)                                       │
│   │     • NSStatusItem menu bar controls + live /stats polling       │
│   │     • NSWorkspace active-app observer (Auto-Hide when inactive)  │
│   ├── ProxyManager (ProxyManager.swift)                              │
│   │     • Launches bundled `aether-proxy` OR starts `BuiltInProxy`   │
│   │     • Tears down child proxy cleanly on app termination          │
│   └── OverlayWindowController × N (OverlayWindow.swift)              │
│         • Borderless, transparent, floating NSPanel (.floating)      │
│         • Native Apple Silicon WKWebView (drawsBackground = false)   │
│         • Lock/Unlock click-through + drag/resize + frame persistence│
└──────────────────────────────────────────────────────────────────────┘
```

## 3. Repository Layout

```
aether-glass/
├── Makefile                        # Unified build targets (proxy, test, app, install, clean)
├── README.md                       # Quick-start user guide
├── specs/                          # Authoritative design & roadmap specifications (this dir)
├── proxy/                          # Rust WebSocket pre-filter proxy crate (`aether-proxy`)
│   ├── Cargo.toml
│   └── src/
│       ├── filter.rs               # Zero-regex O(1) log line filter + unit tests
│       └── main.rs                 # Axum HTTP/WS server, upstream probe, WS integration test
├── macos/                          # Native Swift macOS overlay application (`AetherGlass.app`)
│   ├── Info.plist                  # LSUIElement=true menu-bar app, ATS local networking allowed
│   └── Sources/
│       ├── Config.swift            # ~/.config/aether-glass/config.json Codable model
│       ├── BuiltInProxy.swift      # In-process Swift Network.framework WS pre-filter fallback
│       ├── ProxyManager.swift      # Proxy supervisor (prefers Rust binary, falls back to Swift)
│       ├── OverlayWindow.swift     # Floating click-through NSPanel + WKWebView + DragHandle
│       └── main.swift              # AppDelegate, menu bar UI, active-app auto-hide
└── build/                          # Generated artifacts (gitignored)
    └── AetherGlass.app/
        └── Contents/
            ├── Info.plist
            └── MacOS/
                ├── AetherGlass     # Native arm64 Swift binary (~288 KB)
                └── aether-proxy    # Optional bundled native arm64 Rust binary
```

## 4. Key Design Decisions

### 4.1 1:1 Upstream WebSocket Per Client (Not Multiplexed)
Each overlay WebSocket connection to `/ws` or `/ws/raw` opens its own 1:1 upstream WebSocket to `ws://127.0.0.1:10501/ws`.
- **Why:** OverlayPlugin's WebSocket server tracks event subscriptions (`{"call":"subscribe","events":[...]}`) and RPC correlation IDs (`rseq`) *per socket*. Forwarding 1:1 preserves exact OverlayPlugin semantics (`cactbotLoadUser`, `getCombatants`, `say`, per-overlay subscriptions) with zero protocol translation or `rseq` rewriting bugs.

### 4.2 Dual-Engine Proxy Supervisor
`ProxyManager` resolves the proxy engine in priority order:
1. Bundled Rust binary: `AetherGlass.app/Contents/MacOS/aether-proxy`
2. Sibling Rust binary: `<executable_dir>/aether-proxy`
3. Optional developer repo build (`$AETHER_GLASS_REPO/proxy/target/release/aether-proxy`)
4. **Built-in Swift fallback (`BuiltInProxy`):** Starts automatically in-process via Apple `Network.framework` if no Rust binary is found.

- **Why:** Guarantees `AetherGlass.app` works 100% standalone after `make app` even when a remote Apple Silicon Rust build host is unavailable, while allowing zero-code drop-in upgrade to the Rust Axum binary (which also adds `/cactbot/*` static file serving) via `make all`.

### 4.3 Separate `/ws` (Filtered) and `/ws/raw` (Unfiltered) Endpoints
- **Cactbot Raidboss** connects to `ws://127.0.0.1:10502/ws` and benefits from 85–95% event reduction.
- **DPS Meters (Kagerou, Horizon, Mopimopi)** connect to `ws://127.0.0.1:10502/ws/raw` so they continue receiving `CombatData` and any raw events completely untouched.

### 4.4 Resource & Performance Budgets

| Metric | Wine CEF (Browsingway) | AetherGlass (Phase 1) |
| :--- | :--- | :--- |
| Resident Memory | ~800 MB – 1.5 GB | ~30 – 60 MB (AppKit + WKWebView) |
| Proxy Binary Size | N/A | ~288 KB (Swift app) / ~2 MB (stripped Rust proxy) |
| Proxy Filter Complexity | N/A | `O(1)` per log line, zero regexes, <1 µs/line |
| Events Reaching Cactbot JS | 100% (up to ~1,000/sec) | **5–15%** in 8-man/24-man content |

## 5. Failure Modes & Resilience

| Scenario | Expected Behavior |
| :--- | :--- |
| **FFXIV / IINACT not running yet** | Proxy stays up on `:10502`; background TCP probe checks `:10501` every 2s. Menu bar displays `IINACT: Waiting for ws://127.0.0.1:10501/ws`. Cactbot auto-reconnects as soon as IINACT starts. |
| **IINACT restarts mid-session** | Upstream WS closes → proxy closes client WS cleanly → cactbot's `overlay_plugin_api.ts` reconnect loop automatically reconnects within 1s. |
| **Corrupted `~/.config/aether-glass/config.json`** | `AppConfig.load()` falls back to `defaultConfig()` and rewrites a valid JSON file atomically. |
| **App quit (`Cmd+Q` or menu Quit)** | `applicationWillTerminate` calls `proxyManager.stop()`, terminating any spawned `aether-proxy` child process (`SIGTERM` + `waitUntilExit`) so no orphan process holds `:10502`. |
