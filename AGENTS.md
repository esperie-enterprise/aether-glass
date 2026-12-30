# AGENTS.md — AetherGlass Engineering & Agent Guide

> **MANDATORY FIRST STEP FOR EVERY NEW SESSION / AGENT:**
> Before planning or editing any file, read **[`specs/INDEX.md`](./specs/INDEX.md)** to locate the authoritative specification(s) for your subsystem, then read the relevant `specs/0*.md` documents in full. If your change modifies a protocol, schema, filter rule, or runtime contract, update the corresponding spec in the same commit.

---

## 1. Mission & Hard Boundaries

**AetherGlass** is a lightweight, zero-Chromium native overlay host and cactbot raidboss/DPS engine for **Final Fantasy XIV** on **macOS (Apple Silicon via XIV on Mac + IINACT)** and **Windows x64 (ACT + OverlayPlugin WSServer)**.

- **Sanctioned integration only:** Integrate strictly via OverlayPlugin / IINACT WebSocket endpoints (`ws://127.0.0.1:10501/ws`).
- **Hard boundary:** Never disassemble, reverse-engineer, inject into, or patch `ffxiv_dx11.exe` or bypass game/platform protections.
- **Public open-source hygiene:** Never commit personal names, local absolute paths (e.g., `/Users/<name>/...`), internal hostnames, or credentials anywhere in the repository.
- **Self-hosted CI runners only:** Never use GitHub-hosted runners (`ubuntu-latest`, `macos-*`, `windows-*`) in `.github/workflows/*.yml` or CodeQL settings. Always target `[self-hosted, macOS, ARM64, rust-heavy]` / `[self-hosted, Linux, X64, rust-heavy]` / `[self-hosted, Linux, X64, kailash-linux]`, and **never** add `pull_request` triggers to self-hosted workflows on this public repository (keep `main` branch protection, `v*` tag ruleset, and `all_external_contributors` fork-PR approval active).

---

## 2. Repository Topology

### 2.1 Directory Map

```text
aether-glass/
├── AGENTS.md                        # You are here — topology, ontology, taxonomy & invariants
├── NOTICE                           # Third-party attributions (Apache-2.0 raphael-rs, cactbot, Teamcraft)
├── Makefile                         # Local build/test/install/DMG orchestration (macOS + Rust proxy)
├── README.md                        # Public showcase, benchmarks, install & architecture docs
├── specs/                           # Authoritative design & contract specifications
│   ├── INDEX.md                     # ★ Start here: spec catalog, reading order, milestones
│   ├── README.md                    # Mission, phase tracker & governance rules
│   ├── 01-architecture.md           # Topology, dual-engine proxy supervisor, budgets
│   ├── 02-wire-protocol-and-filter.md # OverlayPlugin WS protocol & O(1) filter parity
│   ├── 03-macos-overlay-host.md     # AppKit NSPanel/HUD/DPS/TTS/Hotkey/Config spec
│   ├── 04-build-test-and-ops.md     # Toolchains, Makefile, verification & release ops
│   ├── 05-roadmap-phase2-and-beyond.md # Phase history & explicit non-goals
│   ├── 06-phase3-engine-and-hud.md  # Split IR schema, compiler, Swift/Rust engine & HUD
│   ├── 07-windows-host.md           # Pure-Rust Win32 x64 host & Inno Setup spec
│   ├── 08-combat-suite.md           # Native Combat Suite (Castbar, Raid Suite, Death Recap, Oopsy)
│   ├── 09-rotation-coach.md         # Native 21-Job Rotation Coach & Opener Drill
│   └── 10-crafting-coach.md         # Optimal Crafting Planner & Macro Generator (raphael-rs)
├── proxy/                           # Shared Rust library + standalone `aether-proxy` binary
│   ├── Cargo.toml                   # Features: default (proxy+native) & `js` (embedded boa_engine)
│   └── src/
│       ├── main.rs                  # Standalone proxy CLI (`--listen`, `--upstream`, `--cactbot-dir`)
│       ├── lib.rs                   # Exports `filter`, `server`, `engine`, `dps`, `js_runner`, `crafting`
│       ├── filter.rs                # O(1) zero-regex LogLine pre-filter (MUST match BuiltInProxy.swift)
│       ├── server.rs                # Axum WS proxy (`/ws`, `/ws/raw`, `/hud`, `/health`, `/stats`, `/cactbot/*`, `/craft/*`)
│       ├── engine.rs                # Native Rust trigger/timeline engine (`AetherEngine`)
│       ├── js_runner.rs             # Embedded pure-Rust `boa_engine` JS runner (`--features js`)
│       ├── dps.rs                   # OverlayPlugin `CombatData` parser & 24-man DPS/HPS/DH% tracker
│       └── crafting.rs              # Optimal Crafting Planner & Manual Simulator (Apache-2.0 raphael-rs)
├── macos/                           # Native macOS AppKit + CoreAnimation + JavaScriptCore host
│   ├── Info.plist                   # Bundle metadata & ATS localhost exceptions
│   ├── Resources/AetherGlass.icns   # Crystal app icon
│   └── Sources/
│       ├── main.swift               # App lifecycle, Menu Bar, Control Panel, Cactbot Settings
│       ├── Config.swift             # `~/.config/aether-glass/config.json` Codable schema + hot-reload
│       ├── ProxyManager.swift       # Supervises Rust `aether-proxy` (or falls back to BuiltInProxy)
│       ├── BuiltInProxy.swift       # Pure-Swift fallback WS proxy & `LogFilter` (MUST match filter.rs)
│       ├── NativeEngine.swift       # Lazy per-zone trigger/timeline engine (MUST match engine.rs)
│       ├── JSCTriggerRunner.swift   # Apple JavaScriptCore runner & runtime shim (MUST match js_runner.rs)
│       ├── NativeHUDWindow.swift    # Zero-WebKit CoreAnimation click-through alert & timeline HUD
│       ├── NativeDPSWindow.swift    # Zero-WebKit native 24-man party/alliance DPS meter
│       ├── NativeCraftingCoachWindow.swift # Native Crafting Planner, Macro Generator & Manual Simulator
│       ├── OverlayWindow.swift      # Optional WKWebView host (Hybrid / Legacy modes)
│       ├── TTSManager.swift         # Native macOS `AVSpeechSynthesizer` TTS bridge
│       ├── SoundManager.swift       # Synthesized Alarm/Alert/Info audio chimes
│       └── HotkeyManager.swift      # Global `⌃⌥⌘L` Lock/Unlock hotkey
├── windows/                         # Pure-Rust zero-WebView Windows x64 host (`AetherGlass.exe`)
│   ├── Cargo.toml                   # Depends on `proxy` with `features = ["js"]`
│   ├── installer.iss                # Inno Setup wizard (`AetherGlass-Windows-x64-Setup.exe`)
│   └── src/
│       ├── main.rs                  # Win32 entry point
│       ├── runtime.rs               # Tokio WS client + `AetherEngine` + 100ms delayed-trigger flush
│       ├── win32_ui.rs              # Layered per-pixel-alpha Win32 HUD, DPS meter, tray, auto-hide
│       ├── audio.rs                 # Windows SAPI 5 TTS + synthesized PCM chimes
│       └── config.rs                # `%APPDATA%\AetherGlass\config.json`
├── scripts/
│   ├── compile_cactbot_ir.py        # Transpiles upstream cactbot `.ts`/`.txt` + `cactbot-user/` -> Split IR
│   ├── install.sh                   # macOS one-line SHA-256 verified installer
│   └── install.ps1                  # Windows one-line SHA-256 verified installer
├── cactbot-user/raidboss/           # Bundled strategy-augmented triggers & `mergeWithUpstream` overlays
├── resources/ir/                    # Generated per-zone Split IR (`index.json` + `zones/<zoneId>.json`) [gitignored or rebuilt]
├── Casks/aetherglass.rb             # Homebrew Cask (auto-bumped by CI on tag push)
├── bucket/aetherglass.json          # Scoop manifest (auto-bumped by CI on tag push)
└── .github/workflows/release.yml    # Multi-platform release CI (macOS DMG + Win EXE/ZIP + manifest sync)
```

### 2.2 Runtime Dataflow Topology

```text
FFXIV (XIV on Mac / Windows)
  └─► IINACT / ACT + OverlayPlugin WSServer (ws://127.0.0.1:10501/ws)
        └─► aether-proxy (Rust :10502, or Swift BuiltInProxy fallback)
              ├─► /ws      : O(1) zero-regex pre-filter (drops ~85-95% player noise; keeps boss/mechanics + low-HP 38/39)
              ├─► /ws/raw  : Unfiltered passthrough (for DPS meters / raw tools)
              ├─► /hud     : Compiled NativeEngine HUD event stream
              └─► /cactbot : Optional local offline static asset server
                    └─► NativeEngine (macOS Swift) / AetherEngine (Windows Rust)
                          ├─► Pure-Native O(1) Trigger Bucket (zero JS)
                          ├─► O(1)-Guarded JS Runner (JavaScriptCore on macOS / boa_engine on Windows)
                          │     └─► Two-phase delaySeconds + __aetherMatchesNetRegex + RaidbossData sync
                          ├─► Timeline Sync Engine (widened CE/encounter sync windows + mid-fight wake)
                          └─► Native HUD + Native 24-Man DPS Meter + Native TTS + Synthesized Chimes
```

---

## 3. Domain Ontology (Core Entities & Contracts)

| Entity | Definition & Authoritative Location |
| :--- | :--- |
| **OverlayPlugin WS Event** | JSON message over WebSocket: `LogLine`, `ChangeZone`, `ChangePrimaryPlayer`, `PartyChanged`, `CombatData`, `onPlayerChangedEvent`. Non-`LogLine` events always bypass the log filter untouched. |
| **ACT LogLine** | Pipe-delimited FFXIV network/combat line (`code\|timestamp\|field2\|...`). 22 line types (`00`, `03`, `04`, `20`, `21`, `22`, `25`, `26`, `27`, `30`, `33`, `34`, `35`, `41`, `257`, `261`, `263`, `264`, `266`, `267`, `270`, `271`, `272`, `273`, `274`) have exact field mappings matching upstream cactbot `netlog_defs.ts` in both `JSCTriggerRunner.swift` and `proxy/src/js_runner.rs`. |
| **LogFilter** | Stateless, zero-regex `O(1)` predicate (`proxy/src/filter.rs` ↔ `BuiltInProxy.swift`). Drops high-frequency player noise while retaining 100% of boss/mechanic lines, raid-utility player casts, system chat codes, and low-HP (`1..99`) player `38`/`39` lines (needed for Construct 7 Math). |
| **Split IR (v2)** | Pre-compiled per-zone representation: tiny `index.json` (~43 KB, loaded at boot) + `zones/<zoneId>.json` (loaded lazily on `ChangeZone`). Eliminates boot-time RAM spikes and parses all 425 FFXIV zones (`02-arr` through `07-dt`). |
| **Compiled Native Trigger** | Simple trigger compiled directly to native O(1) HashSet matching (`abilityIds`, `effectIds`, `headmarkerIds`, `tetherIds`, `targetSelfOnly`, `nonPlayerSourceOnly`, `suppressSeconds`, `delaySeconds`) — executes with zero JS overhead. |
| **O(1)-Guarded JS Trigger** | Stateful/conditional trigger kept as transpiled ES6 JS (`jsSource`) behind an O(1) `lineType` + ID pre-filter. Inside JS, `__aetherRunTrigger` enforces `__aetherMatchesNetRegex(trig.netRegex, matches)`, `suppressSeconds`, `condition`, `preRun`, and true two-phase `delaySeconds` (`__aetherResumeTrigger`, auto-cancelled on wipe/zone change). |
| **`mergeWithUpstream` Overlay** | A custom trigger file in `cactbot-user/raidboss/*.js` setting `mergeWithUpstream: true`. `compile_cactbot_ir.py` preserves 100% of upstream triggers, `jsPreamble`, `initData`, and timeline while appending/overriding triggers by `id` (deduplicated) and optionally replacing the timeline when `overrideTimelineFile: true` is set. |
| **RaidbossData (`__aetherData`)** | Per-fight JS state object initialized from zone `initData()` plus runtime fields: `me`, `job`, `role`, `currentHP`, `maxHP`, `inCombat`, `lang`/`parserLang`/`displayLang`, `options`, `triggerSetConfig`, `party` (`inParty`, `isTank`, `isHealer`, `isDPS`, `jobName`, `nameFromId`, `member`, `shortName`, `details`, `nameToRole_`, role name arrays), `ShortName`, `CanCleanse`, `CanStun`, `CanSilence`, `CanSleep`, `CanFeint`, `CanAddle`, `StopCombat`. |
| **TimelineEntry** | Timed boss mechanic bar with `time`, `label`, `syncLineType`, `syncIds`, optional `syncParam1` (e.g., `ActorControl` `data0` for Field Op CEs or `SystemLogMessage` `param1`), `windowBefore`, `windowAfter`, optional `jump`, and `duration`. |
| **HudEvent** | Unified internal/WS HUD event emitted by `NativeEngine` / `AetherEngine`: `Zone`, `Alert` (`alarm`/`alert`/`info`), `Timeline`, `Clear`. |

---

## 4. Taxonomy

### 4.1 FFXIV Content Expansion & Duty Hierarchy

| Expansion Code | Expansion | Duty Categories (`ui/raidboss/data/<exp>/<cat>/`) |
| :--- | :--- | :--- |
| `02-arr` | A Realm Reborn | `dungeon`, `trial`, `raid`, `alliance`, `deepdungeon` |
| `03-hw` | Heavensward | `dungeon`, `trial`, `raid`, `alliance`, `deepdungeon` |
| `04-sb` | Stormblood | `dungeon`, `trial`, `raid`, `alliance`, `eureka`, `ultimate`, `deepdungeon` |
| `05-shb` | Shadowbringers | `dungeon`, `trial`, `raid`, `alliance`, `eureka` (Bozja/DR/Zadnor), `ultimate` |
| `06-ew` | Endwalker | `dungeon` (incl. Variant/Criterion), `trial`, `raid`, `alliance`, `ultimate`, `deepdungeon` |
| `07-dt` | Dawntrail | `dungeon` (incl. Variant/Advanced), `trial` (incl. Unreal/EX), `raid` (Arcadion N/S), `alliance` (incl. Chaotic), `eureka` (Occult Crescent South/North Horn), `ultimate`, `deepdungeon` (Quantum) |

### 4.2 Trigger Precedence & Loading Order (`compile_cactbot_ir.py`)

1. **Upstream Cactbot (`cactbot-02-arr` … `cactbot-07-dt`)** — lowest precedence base layer (`--cactbot-dir` / `$CACTBOT_DIR`).
2. **Repository-Bundled Triggers (`aether_bundled`)** — `cactbot-user/raidboss/*.js`. Uses `mergeWithUpstream: true` for additive overlays, or full replacement for custom duties without upstream support.
3. **Local User Overrides (`cactbot_user`)** — highest precedence (`~/Library/Application Support/XIV on Mac/pluginConfigs/IINACT/cactbot_user/raidboss` on macOS). Merging is idempotent when the same overlay exists in both `aether_bundled` and `cactbot_user`.

### 4.3 Raidboss Engine Modes & Alert Severity

- **Engine Modes (`config.raidbossMode`):**
  - `native` (default): Zero-WebKit Native HUD + Native DPS Meter (lowest RAM/CPU).
  - `hybrid`: Native HUD for full-native/JSC zones, automatic WKWebView fallback for `hasComplexTriggers` zones (e.g., `promise:` / `getCombatants` RPC zones).
  - `webview`: Classic WKWebView overlay routed through the `O(1)` pre-filter proxy.
- **Alert Severity Tiers:**
  - `alarm` (red, urgent chime): Wipe-risk / instant-death mechanics (knockback into abyss, gaze/petrify, mandatory soak/cleanse/interrupt, enrage, tank swap).
  - `alert` (orange, alert chime): Primary positional dodge / stack / spread / tank buster / safe-zone callout.
  - `info` (cyan, soft chime): Raidwide mitigation reminders, phase transitions, add spawns, CE entrance banners, heads-up tells.

---

## 5. Non-Negotiable Engineering Invariants

1. **Rust ↔ Swift Parity Invariant:**
   - `proxy/src/filter.rs` MUST stay 1:1 with `macos/Sources/BuiltInProxy.swift` (`LogFilter`).
   - `proxy/src/engine.rs` MUST stay 1:1 with `macos/Sources/NativeEngine.swift`.
   - `proxy/src/js_runner.rs` (`build_matches_json` + `RUNTIME_SHIM_JS`) MUST stay 1:1 with `macos/Sources/JSCTriggerRunner.swift` (`buildMatchesDict` + `runtimeShimJS`).
2. **Zero Fabricated Hex IDs:**
   - Every ability `id`, `effectId`, `headmarkerId`, `tetherId`, or `ActorControl` `data0` added to `cactbot-user/raidboss/*.js` MUST be verified directly from an actual ACT combat log, upstream `.ts`/`.txt` timeline, or verified upstream PR. Never guess hex IDs.
3. **`mergeWithUpstream: true` Safety & Preamble Isolation:**
   - Whenever enhancing a duty that already exists upstream, use `mergeWithUpstream: true` so upstream geometry solvers and timelines stay intact.
   - Never declare top-level `const`/`let` identifiers in an overlay that collide with upstream `jsPreamble` declarations; prefix overlay-local helpers uniquely (e.g., `myZoneOverlayHelper`).
   - Always set `suppressSeconds` (`4`–`8`s) on `Ability` or multi-add/multi-hit triggers so callouts never repeat N times.
   - Pure ES6 JavaScript only in `cactbot-user/raidboss/*.js` (no TypeScript annotations or `!` non-null assertions).
4. **Release & CI Git Hygiene:**
   - GitHub Actions (`.github/workflows/release.yml`) auto-commits Homebrew Cask (`Casks/aetherglass.rb`) and Scoop (`bucket/aetherglass.json`) bumps to `main` after each `v*` tag push. Always `git pull --rebase origin main` before pushing new commits/tags.
   - When reinstalling locally on macOS, stop **both** `AetherGlass` and `aether-proxy` before launching `/Applications/AetherGlass.app` so an older detached `aether-proxy` does not keep holding port `10502`.

---

## 6. Verification Checklist (Run Before Every Release)

1. **Compile Split IR (all 425 zones):**
   ```bash
   CACTBOT_DIR=/path/to/cactbot python3 scripts/compile_cactbot_ir.py \
     --split-dir ~/.config/aether-glass/ir \
     --split-dir resources/ir
   ```
2. **Zero Duplicate Trigger IDs & 100% Real JavaScriptCore Audit:**
   - Verify every zone in `resources/ir/zones/*.json` has `0` duplicate trigger IDs, `0` empty merged timelines, `0` JS preamble errors, and `0` JS trigger compile errors when evaluated under `JSCTriggerRunner.runtimeShimJS`.
3. **Rust Tests (Default + Embedded JS Engine):**
   ```bash
   cargo test --manifest-path proxy/Cargo.toml
   cargo test --manifest-path proxy/Cargo.toml --features js
   ```
4. **macOS App Build & Live Launch:**
   ```bash
   make install
   ```
5. **Open-Source Hygiene Check:**
   - Grep staged/modified files for local usernames, absolute home paths, internal hostnames, or secrets — must return `0` matches.
