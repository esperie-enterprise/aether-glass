# AetherGlass Authoritative Specifications

> See **[INDEX.md](./INDEX.md)** for the full task-based reading order, code-to-spec ownership matrix, and contract milestone log, and **[../AGENTS.md](../AGENTS.md)** for the repository topology, ontology, and taxonomy.

This `specs/` directory is the **single source of truth** for `aether-glass` (`AetherGlass.app` + `aether-proxy`). Every human contributor and AI agent working in this repository MUST read the relevant specs before making architectural, protocol, filter, or UI changes, and MUST update the corresponding spec in the same commit whenever behavior or contracts change.

## Mission

Replace **Wine CEF (Browsingway)** for **FFXIV on macOS (XIV on Mac + IINACT)** with a lightweight, native Apple Silicon overlay stack that:
1. Eliminates Wine-emulated Chromium (~800 MB–1.5 GB RAM, Rosetta/Wine IPC overhead, frame pacing jitter) in favor of native AppKit + `WKWebView` (~30–60 MB RAM).
2. Eliminates 85–95% of combat log JSON/regex overhead before events ever reach cactbot's JavaScript runtime via a zero-regex `O(1)` WebSocket pre-filter proxy.
3. Provides a clean incremental path toward offline local cactbot serving, native macOS TTS, and eventually a Rust-native trigger & timeline engine that removes JavaScript regex evaluation from combat entirely.

## Spec Index

| Document | Scope | Status |
| :--- | :--- | :--- |
| [01-architecture.md](./01-architecture.md) | System topology, component responsibilities, process lifecycle, memory/latency budgets, failure modes | **Implemented (Phase 1)** |
| [02-wire-protocol-and-filter.md](./02-wire-protocol-and-filter.md) | OverlayPlugin WS protocol, `O(1)` zero-regex filter rules, Rust/Swift parity contract, verified real-log benchmarks | **Implemented (Phase 1)** |
| [03-macos-overlay-host.md](./03-macos-overlay-host.md) | AppKit `NSPanel` + `WKWebView` host, Control Panel, Cactbot Settings window, native `AVSpeechSynthesizer` TTS, global hotkey (`⌃⌥⌘L`), config hot-reload, offline `/cactbot/*` hosting | **Implemented (Phase 1–2)** |
| [04-build-test-and-ops.md](./04-build-test-and-ops.md) | Build toolchain, `Makefile` targets, Swift 6 rules, verification matrix, XIV on Mac / IINACT setup | **Implemented (Phase 1–2)** |
| [05-roadmap-phase2-and-beyond.md](./05-roadmap-phase2-and-beyond.md) | Phase 1–3 delivery summary and explicit project boundaries / non-goals | **Implemented (v0.3.0)** |
| [06-phase3-engine-and-hud.md](./06-phase3-engine-and-hud.md) | Phase 3 `aether-ir.json` schema, cactbot compiler, `aether-engine` (Rust + Swift parity), `/hud` protocol, Native macOS CoreAnimation HUD, Hybrid router, and Replay Test Fight | **Implemented (Phase 3)** |
| [07-windows-host.md](./07-windows-host.md) | Pure-Rust zero-WebView Windows x64 host (`AetherGlass.exe`) for ACT + OverlayPlugin WSServer (Win32 layered HUD + DPS + SAPI TTS + PCM chimes + System Tray + GitHub Actions CI) | **Implemented (v0.7.0)** |

## Phase Status Tracker

| Phase | Goal | State |
| :--- | :--- | :--- |
| **Phase 1** | Native macOS click-through `WKWebView` host (`AetherGlass.app`) + zero-regex `O(1)` WebSocket pre-filter (`aether-proxy` Rust + built-in Swift fallback) | **Complete** (`v0.1.0`) |
| **Phase 2** | Cactbot Settings window, in-UI overlay/opacity/zoom management, global `⌃⌥⌘L` hotkey, Launch at Login, native macOS `AVSpeechSynthesizer` TTS bridge, offline `/cactbot/*` static hosting, live `config.json` hot-reload | **Complete** (`v0.2.0`) |
| **Phase 3** | All-expansion per-zone split IR (**425 zones ARR–DT, 395/425 full-native/JSC**, 2,554 native + 5,914 JSC triggers, 46,322 timeline entries), real `Job`/`Role`/`Party` JSC state sync, synthesized native audio chimes (`SoundManager`), auto-sync `cactbot_user` + `Rebuild IR`, lazy Rust `aether-proxy` (~2.8 MB) + True Zero-WebKit boot, Native Raidboss HUD & Native DPS Meter | **Complete** (`v0.6.0`) |
| **Windows** | Pure-Rust zero-WebView native Win32 x64 host (`AetherGlass.exe`) for ACT + OverlayPlugin WSServer with embedded `aether-proxy`, pure-Rust `boa_engine` JS triggers, Win32 per-pixel-alpha HUD + DPS Meter, SAPI 5 TTS, synthesized PCM chimes, System Tray + `Ctrl+Alt+L`, `ffxiv_dx11.exe` Auto-Hide, and GitHub Actions release CI | **Complete** (`v0.7.0`) |

## Agent Governance Rules

1. **Read before editing:** Before modifying `proxy/` or `macos/`, read the matching spec (`02`, `03`, `04`).
2. **Filter parity invariant:** Any change to filter rules in `proxy/src/filter.rs` MUST be mirrored verbatim in `macos/Sources/BuiltInProxy.swift` (`LogFilter`) and updated in [02-wire-protocol-and-filter.md](./02-wire-protocol-and-filter.md).
3. **Never drop boss/mechanic events:** Every filter change MUST be benchmarked against real Dawntrail ACT logs verifying **100.0%** retention of non-player casts (`20`), `HeadMarker` (`27`), `ActorControl` (`33`), `Tether` (`35`), `MapEffect` (`257`), `InCombat` (`260`), `NpcYell` (`266`), `BattleTalk2` (`267`), and `ActorControlExtra` (`273`/`274`).
4. **Keep builds reproducible & warning-free:** Run `cargo test --manifest-path proxy/Cargo.toml --features js`, `cargo check --manifest-path windows/Cargo.toml --target x86_64-pc-windows-gnu`, and `make app` cleanly with zero warnings (see [04-build-test-and-ops.md](./04-build-test-and-ops.md)).
5. **Respect project boundaries:** Do not reverse-engineer, disassemble, or patch `ffxiv_dx11.exe`. Integrate strictly through sanctioned OverlayPlugin / IINACT WebSocket interfaces.
