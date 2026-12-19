# 07 — Windows Native Host (`AetherGlass.exe`)

## 1. Mission & Architecture

`windows/` provides a **single-binary, zero-WebView, zero-CEF, zero-.NET** native Windows x64 port of AetherGlass (`AetherGlass.exe`) for players running **FFXIV on Windows + ACT (Advanced Combat Tracker) + OverlayPlugin WSServer**.

```
FFXIV (ffxiv_dx11.exe, Borderless Windowed)
  └── ACT + FFXIV_ACT_Plugin + OverlayPlugin (WSServer on ws://127.0.0.1:10501/ws)
        │
        ▼
AetherGlass.exe (Pure Rust Win32 Single Binary, ~25–40 MB RAM, 0% idle CPU)
  ├── Embedded `aether-proxy` HTTP/WS server (127.0.0.1:10502)
  │     • /ws (O(1) pre-filtered), /ws/raw, /MiniParse, /hud, /stats, /health
  │     • Direct internal WS tap subscribing to LogLine, ChangeZone, ChangePrimaryPlayer, PartyChanged, CombatData
  ├── Shared `aether-proxy` Engine (`engine.rs` + `dps.rs` + `js_runner.rs` via `boa_engine`)
  │     • v2 Per-Zone Split IR (`ir/index.json` + `ir/zones/<id>.json` — 425 zones ARR–DT)
  │     • Real Job/Role/Party sync + O(1)-guarded pure-Rust JS execution for stateful triggers
  ├── Win32 Native Overlays (WS_EX_LAYERED | WS_EX_TRANSPARENT | WS_EX_TOPMOST | WS_EX_NOACTIVATE)
  │     • Raidboss HUD: Per-pixel ARGB DIB alerts (Alarm/Alert/Info) + 30 fps idle-sleep timeline bars
  │     • DPS Meter HUD: Job-colored CombatData bars, RDPS, duration, CR% or DH%/HPS, deaths, out-of-combat hide
  ├── Native Windows Audio & TTS (`audio.rs`)
  │     • Windows SAPI 5 (`ISpVoice` COM STA thread) — zero extra DLLs
  │     • Synthesized PCM WAV chimes (`PlaySoundW` SND_MEMORY | SND_ASYNC)
  └── System Tray & Global Hotkey (`tray.rs`)
        • Shell_NotifyIconW tray menu + RegisterHotKey (`Ctrl+Alt+L`) Lock/Unlock
        • Smart monitor-aware Auto-Hide targeting `ffxiv_dx11.exe`
```

## 2. Shared Core Parity (`proxy/` Library)

`proxy/` exposes both the `aether-proxy` CLI binary (bundled inside macOS `AetherGlass.app`) and the `aether_proxy` Rust library crate consumed directly by `windows/`:
- `filter.rs`: Zero-regex `O(1)` ACT `LogLine` pre-filter (85–95% noise dropped).
- `engine.rs`: v2 Per-Zone Split IR (`index.json` + `zones/<id>.json`) + v1 monolithic fallback, FFXIV 42-job table (`PLD`..`PCT`), real `PartyChanged` & `03` job/role tracking, wipe/combat resets, timeline sync/window/jump scheduler.
- `js_runner.rs` (Cargo feature `js`, powered by pure-Rust `boa_engine`): Runs `O(1)`-guarded stateful cactbot triggers (`jsTriggers` + `jsPreamble`) with the exact same `Outputs`, `Conditions`, `Responses`, `Util`, and live `data.me`/`data.job`/`data.role`/`data.party` runtime shims as macOS `JSCTriggerRunner.swift`.
- `dps.rs`: Parses OverlayPlugin `CombatData` JSON into structured encounter headers and top-8 sorted combatant rows (DPS, HPS, D%, Crit%, DH%, deaths, active combat flag).
- `server.rs`: Reusable Axum HTTP/WS proxy server (`build_router`, `AppState`, `spawn_upstream_probe`).

## 3. Windows Config Schema (`%APPDATA%\AetherGlass\config.json`)

```json
{
  "upstreamWS": "ws://127.0.0.1:10501/ws",
  "proxyPort": 10502,
  "autoHideWhenInactive": true,
  "nativeTTS": true,
  "ttsRate": 1,
  "ttsVolume": 100,
  "nativeChimes": true,
  "hudEnabled": true,
  "hudX": 700,
  "hudY": 120,
  "hudWidth": 520,
  "hudHeight": 340,
  "hudOpacity": 0.96,
  "dpsEnabled": true,
  "dpsAutoHideOutOfCombat": false,
  "dpsShowHPS": false,
  "dpsX": 40,
  "dpsY": 620,
  "dpsWidth": 380,
  "dpsHeight": 240,
  "dpsOpacity": 0.94
}
```

## 4. Win32 Overlay & Focus Invariants

1. **Click-through & Non-activating:** Both overlay windows MUST be created with `WS_POPUP` and extended styles `WS_EX_LAYERED | WS_EX_TOPMOST | WS_EX_NOACTIVATE | WS_EX_TOOLWINDOW` (+ `WS_EX_TRANSPARENT` when locked).
2. **True Per-Pixel Alpha:** Overlays render into a 32-bit premultiplied BGRA DIB section (`CreateDIBSection`) and composite via `UpdateLayeredWindow` (`ULW_ALPHA`), avoiding D3D/OpenGL GPU context contention with `ffxiv_dx11.exe`.
3. **Lock/Unlock (`Ctrl+Alt+L`):** Removing `WS_EX_TRANSPARENT` makes the top drag bar & resize grip interactive (`WM_NCHITTEST` returns `HTCAPTION` on the top 24 px bar and `HTBOTTOMRIGHT` on the bottom-right 16×16 grip); position/size changes persist to `config.json` on `WM_EXITSIZEMOVE`.
4. **Idle-Sleep Render Timer:** The 30 Hz HUD timer (`SetTimer` 33 ms) runs ONLY while alerts are active, a timeline is running, or the HUD is unlocked (`0.0%` idle CPU).
5. **Smart Multi-Monitor Auto-Hide:** Checks whether `ffxiv_dx11.exe` has a visible, non-minimized window (`IsWindowVisible && !IsIconic`) not covered on the same monitor by a non-game foreground window.

## 5. Build & Distribution (GitHub Actions + Local Windows)

- **GitHub Actions (`.github/workflows/build-windows.yml`):** Builds `AetherGlass.exe` (`x86_64-pc-windows-msvc`, LTO-stripped) on `windows-latest`, runs `cargo test`, compiles or bundles `ir/` split zones, and uploads `AetherGlass-Windows-x64.zip` (portable folder containing `AetherGlass.exe`, `ir/`, and `WINDOWS_SETUP.txt`).
- **ACT Setup on Windows:**
  1. Open **ACT** → **Plugins** → **OverlayPlugin.dll** → **WSServer** tab.
  2. Set IP `127.0.0.1`, Port `10501`, click **Start** (and check "Start automatically").
  3. Set FFXIV Display Mode to **Borderless Windowed**.
  4. Run `AetherGlass.exe`, press **`Ctrl+Alt+L`** to position Raidboss HUD & DPS Meter, press **`Ctrl+Alt+L`** again to lock click-through.
  5. Disable/hide your old ACT OverlayPlugin CEF overlays to reclaim ~500 MB–1.2 GB RAM.
