# 04 — Build, Test & Operations Specification

## 1. Environment & Toolchain

### 1.1 Rust Proxy & Windows Host (`proxy/`, `windows/`)
Requires Rust stable (`rustup`):
- **Run Rust unit + integration tests (default + embedded `boa_engine` JS):**
  ```bash
  cargo test --manifest-path proxy/Cargo.toml
  cargo test --manifest-path proxy/Cargo.toml --features js
  ```
- **Build stripped LTO `aether-proxy` release binary (for bundling in macOS `AetherGlass.app`):**
  ```bash
  cargo build --release --manifest-path proxy/Cargo.toml
  ```
- **Build Windows x64 `AetherGlass.exe` (on Windows MSVC):**
  ```powershell
  cargo build --release --manifest-path windows\Cargo.toml
  ```
- **Cross-check Windows Win32 bindings from macOS/Linux (requires `x86_64-pc-windows-gnu` target):**
  ```bash
  cargo check --manifest-path windows/Cargo.toml --target x86_64-pc-windows-gnu
  ```

### 1.2 Native macOS Swift Compilation (`macos/`)
Requires macOS 13+ with Xcode Command Line Tools (`swiftc`):
```bash
make app
```
Outputs:
- `build/AetherGlass.app/Contents/MacOS/AetherGlass` (`Mach-O 64-bit executable arm64`)
- `build/AetherGlass.app/Contents/MacOS/aether-proxy` (automatically copied if `proxy/target/release/aether-proxy` exists)
- `build/AetherGlass.app/Contents/Resources/AetherGlass.icns` (crystal app icon)
- `build/AetherGlass.app/Contents/Resources/ir/` & `cactbot-user/` & `compile_cactbot_ir.py`
- `build/AetherGlass.app/Contents/Info.plist`
- Ad-hoc code signature by default (`CODESIGN_IDENTITY=-`), or Apple Developer ID hardened-runtime inside-out signing when `CODESIGN_IDENTITY` is passed (`macos/AetherGlass.entitlements`)

### 1.3 CI & Release Runner Policy (`.github/workflows/release.yml`)
- **Self-hosted runners only:** All CI and release jobs run strictly on self-hosted runners (never GitHub-hosted `ubuntu-latest` / `macos-*` / `windows-*`):
  - `build-macos`: `[self-hosted, macOS, ARM64, rust-heavy]`
  - `build-windows`: `[self-hosted, Linux, X64, rust-heavy]` (cross-compiles `x86_64-pc-windows-gnu` + builds `AetherGlass-Windows-x64-Setup.exe` via `amake/innosetup:innosetup6` Docker image)
  - `publish-release`: `[self-hosted, Linux, X64, kailash-linux]`
  - CodeQL default setup: `runner_type: labeled` (`kailash-linux`)
- **Public-repo self-hosted runner protection:** `release.yml` omits `pull_request` triggers (runs only on `push` to `main`/`v*` and `workflow_dispatch`), `main` requires PR + approving review (admins may bypass), `refs/tags/v*` is protected by an admin-only tag ruleset, and Actions fork-PR approval is set to `all_external_contributors`.

---

## 2. Makefile Targets ([`Makefile`](../Makefile))

| Target | Command | Description |
| :--- | :--- | :--- |
| `make app` | `swiftc` + `codesign` | Compiles `AetherGlass.app` (bundles Rust `aether-proxy`, icon, IR, and `cactbot-user` if present; otherwise uses built-in Swift proxy) |
| `make dmg` | `make app` + `hdiutil create` | Builds drag-to-Applications `build/AetherGlass-macOS-arm64.dmg` installer |
| `make proxy` | `cargo build --release` | Builds stripped LTO Rust `aether-proxy` |
| `make ir` | `python3 scripts/compile_cactbot_ir.py` | Compiles upstream cactbot (when `CACTBOT_DIR` is set) + repo `cactbot-user/raidboss/` + user triggers into split IR |
| `make all` | `ir` + `proxy` + `app` | Builds IR, Rust proxy, and macOS app bundle |
| `make test` | `cargo test` | Runs Rust unit + live WebSocket integration test suite (default + `js` features) |
| `make install` | Copies `build/AetherGlass.app` → `/Applications/` | Installs to `/Applications/AetherGlass.app` |
| `make clean` | `rm -rf build proxy/target windows/target` | Cleans all build artifacts |

---

## 3. Verification Matrix

Every change to filtering, WebSocket framing, trigger evaluation, or overlay rendering MUST pass:

| Check | Command / Method | Pass Criteria |
| :--- | :--- | :--- |
| **Rust Unit & WS Integration Tests** | `cargo test --manifest-path proxy/Cargo.toml --features js` | All 6+ tests pass (filter, DPS parser, `boa_engine` cactbot trigger replay, live WS proxy), 0 warnings |
| **Windows Win32 Type-Check** | `cargo check --manifest-path windows/Cargo.toml --target x86_64-pc-windows-gnu` | Exit 0, 0 warnings |
| **Swift 6 Compilation & Signature** | `make app && codesign --verify --deep --strict build/AetherGlass.app` | Exit 0, 0 Swift concurrency warnings, valid `arm64` Mach-O binary |
| **Real-Log Filter Audit** | Replay real Dawntrail ACT logs through the filter rules | **100.0%** retention of boss casts (`20` non-player) and mechanics (`27`/`33`/`35`/`257`/`260`/`266`/`267`/`273`/`274`); ≥85% drop rate in 8-man/24-man combat |

---

## 4. XIV on Mac + IINACT Integration Checklist

1. **Verify IINACT OverlayPlugin WS Server:**
   In `~/Library/Application Support/XIV on Mac/pluginConfigs/IINACT/RainbowMage.OverlayPlugin.config.json`:
   ```json
   "WSServerIP": "127.0.0.1",
   "WSServerPort": 10501,
   "WSServerRunning": true
   ```
2. **Bundled + Custom Cactbot Triggers:**
   - Custom Dawntrail triggers in `cactbot-user/raidboss/` are compiled directly into the release IR.
   - Local user overrides in `~/Library/Application Support/XIV on Mac/pluginConfigs/IINACT/cactbot_user/raidboss/` take highest precedence and trigger automatic background IR rebuilds on launch.
3. **Launch & Position:**
   - Install `AetherGlass.app` into `/Applications/` (via `.dmg` or `make install`) and launch it.
   - Confirm the menu bar status line shows `IINACT: Connected`.
   - Press `⌃⌥⌘L` to drag/resize overlays, then press `⌃⌥⌘L` again to lock click-through.
4. **Retire Browsingway:**
   - In FFXIV, run `/xlplugins` and disable **Browsingway** to immediately reclaim ~800 MB–1.5 GB RAM and Wine CEF CPU usage.

### Troubleshooting

| Symptom | Cause | Fix |
| :--- | :--- | :--- |
| Menu bar says `IINACT: Waiting for ws://127.0.0.1:10501/ws` | FFXIV/IINACT not running or WSServer disabled | Launch FFXIV via XIV on Mac and confirm IINACT WSServer is enabled on port `10501` |
| Overlays disappear when clicking another window | `Auto-Hide When FFXIV Inactive` is enabled | Expected behavior; switch back to FFXIV or uncheck Auto-Hide |
| Overlays don't appear over FFXIV | FFXIV running in exclusive fullscreen instead of Borderless Windowed | Set FFXIV Display Mode to **Borderless Windowed** in System Configuration |
| Edited `config.json` not applied | App caches config in memory | Config hot-reloads automatically, or click **Reload** in the Control Panel |
