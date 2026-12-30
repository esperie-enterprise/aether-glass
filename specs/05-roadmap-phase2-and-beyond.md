# 05 — Roadmap: Phase 2, Phase 3 & Project Boundaries

This specification defines the authoritative multi-phase roadmap beyond Phase 1 (`v0.1.0`) so future agents build coherently on the established architecture without scope drift.

---

## Phase 1 — Native Click-Through Host + Pre-Filter Proxy (**COMPLETE**)

Delivered in `v0.1.0`:
- Zero-regex `O(1)` WebSocket pre-filter proxy in Rust (`proxy/`) + parity Swift fallback (`BuiltInProxy.swift`), dropping **85–95%** of combat noise before JS sees it.
- Native Apple Silicon AppKit + `WKWebView` menu-bar overlay app (`AetherGlass.app`, ~288 KB binary, transparent floating click-through `NSPanel`s, Lock/Unlock drag+resize, Auto-Hide, JSON config persistence).
- Live `/stats` telemetry and full verification against 2.03M lines of real Dawntrail logs.

---

## Phase 2 — Offline Cactbot Serving, Native macOS TTS & UX Polish (**COMPLETE — `v0.2.0`**)

### 2.1 Implemented Deliverables
- **P2.1 Local Cactbot Static Hosting Parity:** `BuiltInProxy.swift` serves `/cactbot/*` from `staticCactbotDir` with canonicalized `403` path-traversal rejection and full MIME map; `OverlayURLResolver` auto-switches `overlayplugin.github.io/cactbot/*` to offline `http://127.0.0.1:<port>/cactbot/*` whenever configured.
- **P2.2 Native macOS TTS Bridge (`TTSManager.swift`):** Dual-hook interception of WS `cactbotSay`/`say` RPCs (with local `rseq` ack preventing Wine SAPI double-speak) + WebKit `window.speechSynthesis.speak` `WKUserScript` bridge into Apple's `AVSpeechSynthesizer`, with voice picker and Test Voice button in the Control Panel.
- **P2.3 Global Lock/Unlock Hotkey (`HotkeyManager.swift`):** Carbon `RegisterEventHotKey` (`⌃⌥⌘L`) active even when FFXIV has focus.
- **P2.4 Live Config Hot-Reload (`ConfigWatcher`):** `DispatchSource` directory watcher with 350 ms debounce and self-save suppression.
- **P2.5 Full In-UI Overlay Controls & Cactbot Settings Window:** One-click `CactbotConfigWindowController` (`ui/config/config.html`), `+ Add Overlay` preset dialog, per-overlay live Opacity slider (`20–100%`), Zoom selector (`75–150%`), `alwaysInteractive` support, and Remove button.
- **P2.6 Launch at Login:** macOS `SMAppService.mainApp` toggle in the Control Panel.
- **P2.7 Bundled Rust Proxy Packaging:** `make all` bundles the stripped LTO `aether-proxy` binary inside `AetherGlass.app/Contents/MacOS/aether-proxy` alongside the Swift host.

---

## Phase 3 — Rust-Native Trigger & Timeline Engine (`aether-engine`) (**COMPLETE — `v0.3.0`**)

See [06-phase3-engine-and-hud.md](./06-phase3-engine-and-hud.md) for the full implemented specification, IR schema, compiler, dual-engine parity (`proxy/src/engine.rs` + `macos/Sources/NativeEngine.swift`), Native CoreAnimation HUD (`macos/Sources/NativeHUDWindow.swift`), Hybrid/Native/WebView mode router, and Replay Test Fight.

### 3.1 Motivation
Phase 1 already removes 85–95% of lines before cactbot's JavaScript sees them, but the remaining 5–15% still run through cactbot's JS `Regex` engine and WebKit DOM layout inside `WKWebView`. Phase 3 eliminates JavaScript regex matching and Chromium/WebKit raidboss overhead entirely for standard raidboss fights.

### 3.2 Target Architecture (`aether-engine`)

```
IINACT WS (127.0.0.1:10501)
  └──▶ aether-proxy + aether-engine (Rust)
         ├── Stage 1: O(1) Pre-Filter (existing filter.rs)
         ├── Stage 2: Zone Router (tracks current ZoneID via `01` / `ChangeZone`)
         │     └── Activates ONLY the active zone's compiled trigger set & timeline
         ├── Stage 3: Compiled Matcher (`regex::RegexSet` + `aho-corasick`)
         │     └── Single-pass DFA evaluation over kept lines (<10 µs/line, zero GC pauses)
         ├── Stage 4: Timeline Scheduler (sync window tracking, jump/label resolution)
         └── Stage 5: Lightweight Event Stream (`ws://127.0.0.1:10502/hud`)
               Emits tiny structured JSON commands:
               • {"op":"alert","level":"alarm|alert|info","text":"...","ttl_ms":4000,"tts":"..."}
               • {"op":"timeline","bars":[{"id":"...","label":"...","remaining_ms":6400}]}
               • {"op":"clear"}
                     │
                     ▼
        AetherGlass Native SwiftUI / CoreAnimation HUD Overlay
          (Zero WKWebView required for raidboss! <15 MB total RAM, 120 Hz Metal rendering)
```

### 3.3 Trigger Compatibility Strategy
Cactbot triggers are TypeScript files with dynamic `condition`, `preRun`, `alertText`, and `run` callbacks. Rather than rewriting all 300+ fights by hand:
1. **Tier A — Declarative Triggers (~75% of dungeon/normal/trial triggers):** Automatically compile `netRegex` + static `alertText`/`infoText`/`alarmText` + `.txt` timeline files from cactbot into a compact JSON/TOML trigger IR (`aether-triggers.json`) executed natively in Rust (`aether-engine`).
2. **Tier B — Stateful / Complex Savage & Ultimate Triggers:** Either:
   - Run an embedded lightweight JS/QuickJS/Boa sandbox inside Rust *only* for the active zone's matched triggers (still using Rust `RegexSet` for line matching, so JS only executes when a boss mechanic actually matches — ~2–5 times/minute instead of 1,000 times/second!), **OR**
   - Keep `WKWebView` raidboss as a seamless per-zone fallback for zones not yet compiled to native IR.

### 3.4 Phase 3 Success Criteria
- Zero `WKWebView` process needed when running native HUD mode (resident RAM < 20 MB total).
- 100% compatibility with user-authored Dawntrail triggers in `cactbot_user/raidboss/` (either via Tier A compiler or automatic `WKWebView` fallback).
- Sub-millisecond p99 trigger-to-alert latency measured on replayed 24-man logs.

---

## Explicit Non-Goals & Project Boundaries

To keep `aether-glass` safe, maintainable, and compliant with platform/policy boundaries:
1. **No binary reverse-engineering or memory patching of `ffxiv_dx11.exe`:** `aether-glass` NEVER disassembles, hooks, or modifies FFXIV's game executable or memory directly. Game state comes strictly from IINACT's sanctioned OverlayPlugin WebSocket interface.
2. **No recreating `FFXIV_ACT_Plugin.dll`:** IINACT already provides clean, maintained, open-source parsing inside Dalamud on XIV on Mac. Duplicating memory-offset maintenance per FFXIV patch is an explicit non-goal.
3. **No automated game input or botting:** `aether-glass` is strictly a read-only visual/audio overlay host and offline crafting planner. It never sends keyboard/mouse inputs to FFXIV, auto-runs macros, or hooks gameplay actions (its Crafting Planner only exports standard first-party `/ac` macro text for manual copy/paste into FFXIV's User Macros window).
4. **No Electron / CEF / cross-platform web-wrapper bloat:** `macos/` stays purpose-built for macOS AppKit/Metal, `windows/` stays purpose-built for native Win32 (`AetherGlass.exe`, see [07-windows-host.md](./07-windows-host.md)), and both share the portable Rust `proxy/` core (`filter`, `engine`, `dps`, `js_runner`).
