# AetherGlass for Windows (`AetherGlass.exe`)

**Zero-WebView, zero-CEF, single-binary native Windows x64 FFXIV Raidboss HUD + DPS Meter + ACT Pre-Filter Proxy.**

Replaces ACT's embedded Chromium (CEF) OverlayPlugin browser (~500 MB–1.2 GB RAM) with one portable native Rust Win32 executable (**~25–40 MB RAM, 0.0% idle CPU**) supporting:
- **425 FFXIV zones (ARR → Dawntrail)** via per-zone split IR + embedded pure-Rust `boa_engine` JS runner for stateful/coordinate triggers.
- **Native Click-Through Win32 Raidboss HUD** (Alarm/Alert/Info banners + smooth 30 fps idle-sleep timeline bars).
- **Native Click-Through DPS Meter** (job-colored bars, party RDPS, duration, Crit% or DH%/HPS, deaths, out-of-combat auto-hide, Reset DPS).
- **Native Windows SAPI 5 TTS** + **Synthesized PCM Audio Chimes** (`PlaySoundW`).
- **Embedded `aether-proxy`** (`127.0.0.1:10502`) dropping 85–95% of combat noise before triggers run.

---

## Setup with Windows ACT + OverlayPlugin

### 1. Enable OverlayPlugin WebSocket Server in ACT
1. Open **Advanced Combat Tracker (ACT)**.
2. Go to **Plugins** → **OverlayPlugin.dll** → **WSServer** tab.
3. Set **IP Address** to `127.0.0.1` and **Port** to `10501`.
4. Click **Start** (and check **Start automatically**).
5. *(Recommended)* Uncheck **Visible** on your old CEF Raidboss/Kagerou overlays in OverlayPlugin so you don't get duplicate callouts and immediately reclaim ~500 MB–1.2 GB RAM.

### 2. Set FFXIV to Borderless Windowed
In FFXIV **System Configuration → Display Settings**, select **Borderless Windowed** so Win32 `WS_EX_TOPMOST` layered overlays draw cleanly on top of the game.

### 3. Run `AetherGlass.exe`
1. Extract `AetherGlass-Windows-x64.zip` (keeping the `ir/` folder next to `AetherGlass.exe`).
2. Double-click **`AetherGlass.exe`** (it appears in the **Windows System Tray** near the clock).
3. Press **`Ctrl + Alt + L`** (or right-click the tray icon → **Unlock Overlays**) to drag the top bars and resize the bottom-right corners of **Raidboss HUD** and **Native DPS Meter**.
4. Press **`Ctrl + Alt + L`** again to lock click-through.
5. Right-click the tray icon → **Replay Test Fight** to preview live callouts, timeline bars, audio chimes, and Windows SAPI voice!

---

## Building from Source on Windows

Requires Rust (`rustup`, MSVC toolchain) and Python 3 (optional, for compiling fresh IR):

```powershell
# Optional: compile all 6 FFXIV expansions + your cactbot_user triggers into ir/
python scripts/compile_cactbot_ir.py --split-dir windows/ir

# Build stripped single-binary AetherGlass.exe
cargo build --release --manifest-path windows/Cargo.toml
```

Output binary: `windows/target/release/AetherGlass.exe` (keep `ir/` next to it or in `%APPDATA%\AetherGlass\ir`).
