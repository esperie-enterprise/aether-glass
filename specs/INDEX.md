# AetherGlass Specifications Index

> **Authoritative entry point for all contributors and AI agents.**
> Every change to runtime architecture, wire protocol, log filtering, IR compilation, trigger execution, UI, or release packaging MUST consult the matching specification below and update it in the same commit when contracts change.

## 1. Specification Catalog

| ID | Document | Subsystem / Scope | Primary Code Paths | Status |
| :--- | :--- | :--- | :--- | :--- |
| **00** | [README.md](./README.md) | Project mission, phase history, and agent governance rules | Repo-wide | Active |
| **01** | [01-architecture.md](./01-architecture.md) | System topology, process lifecycle, dual-engine proxy supervisor, `/ws` vs `/ws/raw`, latency/RAM budgets, failure modes | `macos/`, `proxy/`, `windows/` | Implemented |
| **02** | [02-wire-protocol-and-filter.md](./02-wire-protocol-and-filter.md) | OverlayPlugin WebSocket protocol, `O(1)` zero-regex pre-filter (`KEPT_CHAT_CODES`, `KEPT_PLAYER_ABILITIES`, low-HP `38`/`39` pass-through), Rust ↔ Swift parity contract, `/health` & `/stats` | `proxy/src/filter.rs`, `macos/Sources/BuiltInProxy.swift`, `proxy/src/server.rs` | Implemented |
| **03** | [03-macos-overlay-host.md](./03-macos-overlay-host.md) | macOS AppKit `NSPanel` + optional `WKWebView` host, Control Panel, Cactbot Settings, global hotkey (`⌃⌥⌘L`), smart auto-hide, `AVSpeechSynthesizer` TTS, synthesized chimes, offline `/cactbot/*` hosting, `config.json` schema, Swift 6 concurrency | `macos/Sources/*.swift` | Implemented |
| **04** | [04-build-test-and-ops.md](./04-build-test-and-ops.md) | Build toolchains, `Makefile` targets, Rust/Swift/JSC verification matrix, Homebrew Cask / Scoop / Inno Setup / one-line installer release operations, XIV on Mac + IINACT integration | `Makefile`, `.github/workflows/release.yml`, `Casks/`, `bucket/`, `scripts/install.*` | Implemented |
| **05** | [05-roadmap-phase2-and-beyond.md](./05-roadmap-phase2-and-beyond.md) | Delivery history (Phases 1–3 + Windows) and explicit project boundaries / non-goals (never patch or reverse-engineer `ffxiv_dx11.exe`) | Repo-wide | Implemented |
| **06** | [06-phase3-engine-and-hud.md](./06-phase3-engine-and-hud.md) | Split IR (v2) schema (`index.json` + `zones/<id>.json`), `compile_cactbot_ir.py` (`mergeWithUpstream: true`, `overrideTimelineFile: true`, escaped-quote parsing), Rust ↔ Swift trigger & timeline engines, two-phase `delaySeconds`, `__aetherMatchesNetRegex`, real-time player HP/inCombat/party sync, 22-lineType ACT field parity, Native HUD & Native DPS Meter | `scripts/compile_cactbot_ir.py`, `macos/Sources/NativeEngine.swift`, `macos/Sources/JSCTriggerRunner.swift`, `proxy/src/engine.rs`, `proxy/src/js_runner.rs`, `cactbot-user/raidboss/` | Implemented |
| **07** | [07-windows-host.md](./07-windows-host.md) | Pure-Rust zero-WebView Windows x64 host (`AetherGlass.exe`) for ACT + OverlayPlugin WSServer, Win32 layered HUD + DPS Meter, SAPI 5 TTS, PCM chimes, System Tray + `Ctrl+Alt+L`, `ffxiv_dx11.exe` auto-hide, Inno Setup installer | `windows/src/*.rs`, `windows/installer.iss` | Implemented |
| **08** | [08-combat-suite.md](./08-combat-suite.md) | Native Combat Suite: Boss Castbar, Party Mit & 2-Min Buff Sync, Death Recap ("What-If"), Oopsy Lite, Stance Watchdog & Esuna/Rez Triage | `macos/Sources/CombatSuiteTracker.swift`, `macos/Sources/NativeRaidSuiteWindow.swift`, `macos/Sources/NativeHUDWindow.swift`, `proxy/src/filter.rs` | Implemented |
| **09** | [09-rotation-coach.md](./09-rotation-coach.md) | Native Rotation Coach: Opener & Striking Dummy Drill (`SGE`/`PLD`/`PCT`), Live Fundamentals Coach (21 jobs: ABC/DoTs/CD Drift/2m Burst/Combos/Procs), Local XIVAnalysis Lite Report Card, and `0.60%` local-player filter toggle | `macos/Sources/RotationCoachTracker.swift`, `macos/Sources/NativeRotationCoachWindow.swift`, `proxy/src/filter.rs`, `proxy/src/server.rs`, `macos/Sources/BuiltInProxy.swift` | Implemented |

---

## 2. Reading Order by Task Type

| If You Are Working On… | Read These Specs First (In Order) |
| :--- | :--- |
| **First-time onboarding / repo orientation** | `../AGENTS.md` → `INDEX.md` → `01-architecture.md` |
| **Cactbot triggers, overlays, or timelines (`cactbot-user/`, `compile_cactbot_ir.py`)** | `06-phase3-engine-and-hud.md` → `02-wire-protocol-and-filter.md` |
| **Trigger engine / JS runtime (`NativeEngine.swift`, `JSCTriggerRunner.swift`, `engine.rs`, `js_runner.rs`)** | `06-phase3-engine-and-hud.md` → `02-wire-protocol-and-filter.md` → `01-architecture.md` |
| **WebSocket proxy or log filter (`filter.rs`, `server.rs`, `BuiltInProxy.swift`)** | `02-wire-protocol-and-filter.md` → `01-architecture.md` |
| **macOS UI, overlays, HUD, DPS meter, TTS, or audio (`macos/Sources/`)** | `03-macos-overlay-host.md` → `06-phase3-engine-and-hud.md` → `04-build-test-and-ops.md` |
| **Windows native app or installer (`windows/`)** | `07-windows-host.md` → `06-phase3-engine-and-hud.md` → `04-build-test-and-ops.md` |
| **CI, releases, Homebrew Cask, Scoop, or install scripts** | `04-build-test-and-ops.md` → `07-windows-host.md` |

---

## 3. Recent Contract Milestones (Post-Phase 3)

| Release | Contract Change | Affected Specs |
| :--- | :--- | :--- |
| `v0.7.5` | Distribution packaging: Homebrew Cask (`Casks/aetherglass.rb`), Scoop bucket (`bucket/aetherglass.json`), Windows Inno Setup wizard (`windows/installer.iss`), SHA-256 verified installers (`scripts/install.sh`, `scripts/install.ps1`), automated release manifest bumps | `04`, `07` |
| `v0.7.6` | Full `ActorControl` (`33` + `data0` / `syncParam1`), `NameToggle` (`34`), `SystemLogMessage` (`41`), `NpcYell` (`266`), `BattleTalk2` (`267`), `ActorMove` (`270`), and `HeadMarker.data0` support across compiler + Swift/Rust engines | `02`, `06` |
| `v0.7.7` | Additive `mergeWithUpstream: true` & `overrideTimelineFile: true` compiler overlay support; full `RaidbossData` compatibility shim (`data.options`, `data.triggerSetConfig`, `ShortName`, `CanCleanse`/`CanStun`/`CanSilence`/`CanFeint`/`CanAddle`) | `06` |
| `v0.7.8` | Zero-overhead low-HP (`1..99`) pass-through on `38`/`39` in both proxies + real-time `data.currentHP`/`data.maxHP` tracking (`onPlayerChangedEvent`, `38`, `39`, `21`/`22`) | `02`, `06` |
| `v0.7.9` | True two-phase `delaySeconds` execution (`__aetherRunTrigger` + `__aetherResumeTrigger`), universal `__aetherMatchesNetRegex` enforcement, 22-lineType ACT field parity (including `261` dynamic `pair*`, `264` coords, `266` `npcYellId`, `267` `instanceContentTextId`, `04`/`25`/`272`/`274`), `data.inCombat`, `data.CanSleep`, `data.party.nameFromId`/`nameToRole_`/`details`, and native `35` `targetSelfOnly` fix | `02`, `06`, `07` |
| `v0.8.0`–`v0.9.0` | Escaped-quote parsing (`\'`/`\"`) in `compile_cactbot_ir.py` + game-wide pristine strategy audit across all 425 duties (`02-arr` through `07-dt`, 11,309 total triggers) + `AGENTS.md` & `specs/INDEX.md` | `06` |
| `v0.9.1` | Native live combatant table (`__aetherCombatants` updated from `03`/`04`/`20`/`21`/`22`/`261`/`263`/`264`/`271` + WS `getCombatants` seed), real `callOverlayHandler({ call: 'getCombatants' })`, synchronous `trig.promise` microtask execution (unlocking 121 `promise:` triggers incl. M4N Twilight Sabbath clone directions), `output.responseOutputStrings` dynamic setter, `condition: false` guard, and logical `nowMs` suppression | `06`, `07` |
| `v0.9.2` | Full `timelineTriggers` compilation & execution (`143` triggers across `85` zones), `PhantomJobUtils` & `UnreachableCode` runtime parity, 18 missing `Outputs.*` entries, safe Proxy fallback on `output[key]()`, and `0`-error dynamic dry-run execution across all `8,535` JS triggers | `06`, `07` |
| `v0.9.3` | Complete Treasure Dungeon (`map/`) coverage across all 10 duties (brand-new Patch 7.3 **Vault Oneiron** `1279` verified against real logs + strategy-augmented overlays for all 9 HW–DT treasure dungeons) + multi-zone array `zoneId: [...]` compiler support unlocking Deep Dungeon generals, Pilgrim's Traverse Final Verse, and ShB/EW/DT SS-rank hunts (`427` zones, `3,030` native + `8,928` JSC triggers, `0` dry-run errors) | `06` |
| `v0.9.4` | Full Deep Dungeon boss & lethal mob coverage across all 50 floorsets (**Palace of the Dead 1–200**, **Heaven-on-High 1–100**, **Eureka Orthos 1–100**, **Pilgrim's Traverse 1–100**) with LoS / Interrupt / Stun / Rear-Cleave / Gaze / One-Shot callouts extracted from XIVAPI v2 (`0` dry-run errors across all `427` zones) | `06` |
| `v0.9.5` | macOS runtime optimizations: zero-`JSONSerialization` UTF-8 `LogLine` fast path in `NativeEngine`, explicit `JSVirtualMachine` + `JSGarbageCollect` teardown on non-duty zones, auto-sleeping `timelineTriggerTimer` with 50ms coalescing tolerance, and removed redundant `5.4 MB` monolithic `aether-ir.json` from `.app`/`.dmg` bundles | `03`, `06` |
| `v1.0.0` | Native Combat Suite: IR-backed Boss Castbar with `INTERRUPT!`/damage-type badges, Party Mitigation & 2-Min Raid Buff Sync HUD, Death Recap ("What-If Mitigation") with official ACT packed hex damage decoding, Oopsy Lite mistake tracker, Role/Stance Watchdog (Tank Stance/Kardia/Closed Position), and Esuna & Rez Triage with extended Rust ↔ Swift filter whitelists | `02`, `03`, `06`, `08` |
| `v1.1.0` | Native Rotation Coach: Guided 7.x Opener & Striking Dummy Drill (`SGE`/`PLD`/`PCT`), Live Fundamentals Coach across all 21 combat jobs (ABC GCD Uptime, DoT/Buff expiry, CD Drift, 2m Burst sync, Combo/Proc watch), Instant Local XIVAnalysis Lite Post-Pull Report Card, and dynamic `track_self` local-player filter (`0.60%` overhead ON, `0.0%` OFF) in Rust & Swift proxies | `02`, `03`, `09` |
| `v1.2.0` | Continuous Mid-Fight Live Priority Advisor (`▶ NEXT GCD` + `⚡ WEAVE NOW` / `THEN`) inside the Rotation Coach HUD for entire boss fights: deterministic `PLD` Blades/Sword Oath/FoF state machine, `SGE` 2-charge Phlegma + DoT/Psyche loop, `PCT` Aetherhues/Subtractive/Hammer/3-Canvas state machine, plus universal 18-job priority fallback | `09` |
| `v1.3.0` | Full 21-Job Rotation Coach expansion (`macos/Sources/RotationJobDatabase.swift`: authentic Dawntrail 7.x Opener Drills + job-specific Mid-Fight Live Priority Advisors + combos/procs/special recasts for `WAR` and all 20 other combat jobs) + Deep Dungeon & Field Ops unengaged-mob engagement guard (`engagedEnemyIds`) silencing ambient roaming mob alerts & castbars (e.g. `Smoldering Scales`) | `06`, `08`, `09` |
| `v1.3.1` | Complete Dawntrail Patch 7.45 Variant & Criterion Dungeon coverage: added **The Merchant's Tale** (`ZoneId: 1315`, all 6 bosses across 13 routes incl. Rukhkh, Genie of the Lamp, Pari of Plenty, Lone Swordmaster, Darya the Sea-maid, Secret Route 13 Deadly Dandan + route trash) and **Another Merchant's Tale** (`ZoneId: 1317`, Criterion Darya, Lone Swordmaster & Pari of Plenty), bringing Split IR to `429` zones (`3,426` native + `9,791` JSC = `13,360` triggers, `0` dry-run errors, real Zone `0x523` replay verified) | `06` |
