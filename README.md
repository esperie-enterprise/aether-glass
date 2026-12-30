<div align="center">

<img src="docs/screenshots/hero-banner.svg" alt="AetherGlass — Native Zero-CEF Raidboss HUD, DPS Meter & O(1) Rust Pre-Filter Proxy for FFXIV" width="100%" />

<br/>

[![Latest Release](https://img.shields.io/github/v/release/esperie-enterprise/aether-glass?style=for-the-badge&color=38BDF8&label=Download)](https://github.com/esperie-enterprise/aether-glass/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-A78BFA?style=for-the-badge)](LICENSE)
[![macOS](https://img.shields.io/badge/macOS-Homebrew%20%7C%20.dmg-0EA5E9?style=for-the-badge&logo=apple&logoColor=white)](#-macos-installation-xiv-on-mac--iinact)
[![Windows](https://img.shields.io/badge/Windows%20x64-Setup.exe%20%7C%20Scoop-10B981?style=for-the-badge&logo=windows&logoColor=white)](#-windows-installation-act--overlayplugin-wsserver)
[![Release CI](https://github.com/esperie-enterprise/aether-glass/actions/workflows/release.yml/badge.svg)](https://github.com/esperie-enterprise/aether-glass/actions/workflows/release.yml)

**Eliminate Chromium, Electron, and Wine CEF from your Final Fantasy XIV raids forever.**  
Native Metal/CoreAnimation (`macOS`) & Direct Win32 Layered (`Windows`) Raidboss HUD, Job-Colored DPS Meter, Native Combat Suite, Rotation Coach, OS TTS + PCM Chimes, and a Zero-Regex `O(1)` Rust Pre-Filter Proxy.

[Screenshots](#-visual-showcase) • [Combat Suite & Rotation Coach](#-native-combat-suite--rotation-coach-v100--v110) • [Performance](#-performance-comparison-vs-de-facto-apps) • [macOS Install](#-macos-installation-xiv-on-mac--iinact) • [Windows Install](#-windows-installation-act--overlayplugin-wsserver) • [Architecture](#-architecture) • [Specs](specs/INDEX.md)

</div>

---

## Why AetherGlass?

Every major FFXIV overlay stack today wraps **Chromium (CEF)** or **WebKit** around JavaScript regex pipelines that chew through **350,000+ combat log lines** per alliance raid—burning **400 MB – 1.5 GB of RAM**, fighting the game for GPU compositing time, and causing micro-stutters during 2-minute raid bursts.

**AetherGlass** replaces the entire browser stack from the wire up:

- **Zero-CEF, Zero-Electron, Zero-WebView Native Rendering** — Renders glassmorphic Raidboss callout banners, 30–60 fps timeline countdown bars, and a full **24-player** party/alliance job-colored DPS Meter directly via **macOS CoreAnimation/Metal** (`AetherGlass.app`) or **Windows Win32 Per-Pixel-Alpha DIB (`UpdateLayeredWindow`)** (`AetherGlass.exe`).
- **Zero-Regex `O(1)` Rust WebSocket Pre-Filter** — Drops **85% – 94.7%** of player combat noise (auto-attacks, DoT ticks, actor movement, HP spam, player buffs, player chat) using pure byte-slice field indexing before triggers ever run—while preserving **100.0%** of boss casts, mechanics, and low-HP math triggers.
- **429 Compiled FFXIV Zones (ARR → Dawntrail 7.5)** — Compiles cactbot triggers, `timelineTriggers`, and timelines into a lazy-loaded **v2 per-zone Split IR** (`index.json` is just **56 KB** on boot). Static triggers (`3,426`) run natively in Rust/Swift in microseconds; stateful mechanics (`9,791`, verified with **0 errors** in a full dynamic dry-run) execute in an `O(1)`-guarded embedded JS sandbox (**Apple `JavaScriptCore`** on macOS, pure-Rust **`boa_engine`** on Windows) with live `data.me`, `data.job`, `data.role`, `data.party`, `getCombatants` tracking, true two-phase `delaySeconds`, and `PhantomJobUtils`.
- **0.0% Idle CPU & Native Low-Latency Audio** — Idle-sleep HUD timers pause completely out of combat. Callouts speak through native **macOS `AVSpeechSynthesizer`** or **Windows SAPI 5 COM**, backed by synthesized in-memory PCM chimes (`Alarm` / `Alert` / `Info`).
- **Native Combat Suite (`v1.0.0` – `v1.5.0`, macOS & Windows, Zero Game Hooks)** — Built directly into both native hosts with zero browser overhead:
  - **Boss Castbar + Mechanic Badges:** 30 Hz native castbar inside the Raidboss HUD with pulsing `INTERRUPT!`, `TANKBUSTER`, `RAIDWIDE`, `GAZE`, `DONUT / IN`, `GET OUT`, `CLEAVE`, and `KNOCKBACK` badges derived from the compiled 429-zone IR.
  - **Party Mitigation & 2-Min Raid Buff Sync HUD:** Live floating glassmorphic panel (`⌃⌥⌘L` lockable, `0.0%` idle CPU) tracking all 34 Dawntrail 7.x 2-minute raid buffs (`Starry Muse`, `Dokumori`, `Technical Finish`, `Battle Litany`, etc.) and party mitigations (`Reprisal`, `Feint`, `Addle`, `Kerachole`, `Sun Sign`, `Temperance`, etc.).
  - **Death Recap ("What-If Mitigation") & Oopsy Lite:** Official ACT packed-hex damage decoder with a 15-second incoming hit ring buffer, active vs. missing mitigation audit, concrete *"What-If: Reprisal (10%) would have saved by +X HP"* verdicts, and per-player Vuln Up / Damage Down / Death / Interrupt counters.
  - **Role/Stance Watchdog + Esuna & Rez Triage:** Pull-start reminder for missing Tank Stance / Kardia / Closed Position, dead-player Rez queue with live `Healer → Target` Raise cast tracking (preventing double-raises), and `CanDispel=true` Esuna debuff alerts with optional Healer/BRD TTS.
- **Native Rotation Coach (`v1.1.0` – `v1.3.0`, All 21 Combat Jobs, Zero Game Hooks)** — 100% read-only rotation training powered by a `0.60%`-overhead dynamic `track_self` filter (`0.0%` when disabled):
  - **Guided Opener & Striking Dummy Drill ("Guitar Hero" Mode):** Horizontal 4-step strip (`Done → Press/Weave Now → Next → Then`) with XIVAPI-verified Dawntrail 7.x Balance openers for **all 21 combat jobs** (`WAR`, `PLD`, `DRK`, `GNB`, `SGE`, `WHM`, `SCH`, `AST`, `MNK`, `DRG`, `NIN`, `SAM`, `RPR`, `VPR`, `BRD`, `MCH`, `DNC`, `PCT`, `BLM`, `SMN`, `RDM`), neutral defensive/heal pass-through, skipped-weave recovery, and instant `S / A / B / C` drill grading.
  - **Continuous Mid-Fight Live Priority Advisor (All 21 Jobs):** Seamlessly transitions after your opener (or anytime you fight without a drill) to a live 2-slot **`▶ NEXT GCD` + `⚡ WEAVE NOW`** bar for the entire encounter across every Tank, Healer, Melee, Phys Ranged, and Caster job.
  - **Live Fundamentals Coach (All 21 Combat Jobs):** Rolling ABC GCD Uptime % (accounting for special recasts like PCT `3.3s`/`4.0s`, VPR `2.0s`/`3.0s`, RPR/MCH/RDM `1.5s`, SGE `1.0s` Eukrasia), DoT/Self-Buff refresh nudges (`< 3.5s`), 30s/60s/120s offensive CD drift alerts, 2-minute raid buff sync cues, and broken combo / expired `Ready` proc detection.
  - **Local "XIVAnalysis Lite" Report Card:** Instant post-pull & dummy report card inside the Pull Recap window with Overall Grade, Cooldown Efficiency & Drift table, DoT Uptime %, and **Top 3 Concrete Fixes** — zero FFLogs upload required.
- **Optimal Crafting Planner & Macro Generator (`v1.6.1`, macOS & Windows, 100% Read-Only)** — Powered by the pinned Apache-2.0 **[`raphael-rs`](https://github.com/KonaeAkira/raphael-rs)** engine (`raphael-sim`, `raphael-solver`, `raphael-data`; see [`NOTICE`](NOTICE)) with exact `ffxiv-teamcraft` HQ probabilities:
  - **Real ARR → Dawntrail 7.5 Recipe & Consumable Database:** Search any in-game recipe (`rlvl 1` → `770`), apply real HQ Meals and Potions/Tisanes, set starting HQ material quality, and toggle **Poor-Proof (Adversarial)** guarantees.
  - **Strictly Gated `/ac` Macro Exporter + Manual Step Simulator:** Automatically splits completed, non-Expert, condition-independent rotations into standard 15-line FFXIV `/ac` macros (1, 2, 3+ parts) for manual copy/paste into User Macros—with zero automated game input and a separate offline manual step sandbox.
- **Zero Game Modification** — Never hooks, patches, or touches `ffxiv_dx11.exe`. Connects strictly through the standard **OverlayPlugin WebSocket Server** (`ws://127.0.0.1:10501/ws`) exposed by **IINACT** (macOS) or **ACT** (Windows).

---

## 📸 Visual Showcase

### Native Raidboss HUD & Native DPS Meter
*Rendered natively with zero Chromium/WebKit overhead—click-through glassmorphic Alarm/Alert/Info banners, color-shifting countdown timeline bars, and real-time job-colored DPS/RDPS/Crit%/DH%/HPS rows.*

<div align="center">
  <img src="docs/screenshots/native-overlays.svg" alt="AetherGlass Native Raidboss HUD and Native DPS Meter" width="100%" />
</div>

<br/>

### Live macOS Control Panel
*Native Apple Silicon control panel: Rust `aether-proxy` connected, `Native Only (Zero WebKit)` active across 429 zones, live drop telemetry, 24-man Native DPS toggles, Combat Suite & Rotation Coach controls (`Boss Castbar`, `Raid Suite`, `Stance Watchdog`, `Death & Oopsy`, `Opener Drill`, `Report Card`), TTS voice picker, audio chimes, and one-click `Replay Test Fight` & `Rebuild IR`.*

<div align="center">
  <img src="docs/screenshots/control-panel.png" alt="AetherGlass macOS Control Panel Live Screenshot" width="520" />
</div>

---

## 🛡 Native Combat Suite & Rotation Coach (`v1.0.0` – `v1.3.0`)

All combat intelligence and training modules run natively with **zero game hooks** and **`0.0%` idle CPU**:

| Native Surface | What It Shows | How to Use |
| :--- | :--- | :--- |
| **Boss Castbar** *(in Raidboss HUD)* | 30 Hz progress bar + `0.1s` countdown + IR-backed badges (`INTERRUPT!`, `TANKBUSTER`, `RAIDWIDE`, `GAZE`, `DONUT / IN`, `GET OUT`, `CLEAVE`, `KNOCKBACK`) | Automatic during fights; toggle via **Boss Castbar** in Control Panel |
| **Raid Suite HUD** *(floating overlay)* | Top-priority **Esuna & Rez Triage** (cleansable debuffs, live `Healer → Target` Raise casts, KO alerts) + **14 2-Min Raid Buffs** + **20 Party Mitigations** | Press `⌃⌥⌘L` to dock right beside your FFXIV Party List; stays invisible when empty |
| **Rotation Coach HUD** *(floating strip)* | **Mode 1:** 4-card Opener & Striking Dummy Drill (all **21** Dawntrail 7.x jobs, `S–C` grades) · **Mode 2:** Continuous Mid-Fight **`▶ NEXT GCD` + `⚡ WEAVE NOW`** Priority Advisor (all **21** jobs) + Live ABC GCD Uptime %, DoT/Buff refresh, CD drift, 2m burst cues, combo/proc watch | Press `⌃⌥⌘L` to place above hotbars; runs automatically in every fight, or pick any job in **`Drill:`** + **`Start Drill`** |
| **Pull Recap Window** *(dual-tab)* | **Tab 1 — Death Recap & Oopsy Lite:** ACT hex damage decode, overkill, active vs. missing mits, concrete *"What-If Mitigation"* verdicts, per-player Vulns/DmgDn/Deaths/Interrupts · **Tab 2 — Rotation Coach (XIVAnalysis Lite):** Grade (`S–D`), CD drift table, DoT uptime, **Top 3 Concrete Fixes** | Click **`Death & Oopsy`** or **`Report Card`** in Control Panel or `✨` menu bar anytime |
| **Stance Watchdog & Esuna TTS** | Pull-start alert for missing Tank Stance / `Kardia` / `Closed Position` + Healer/BRD voice callouts for `CanDispel=true` debuffs | Automatic; toggle via **Stance Watchdog** in Control Panel |

---

## ⚡ Performance Comparison vs De-Facto Apps

<div align="center">
  <img src="docs/screenshots/benchmarks.svg" alt="AetherGlass Performance Benchmarks vs Browsingway, ACT OverlayPlugin CEF, and Bunny HUD" width="100%" />
</div>

### Full Multi-Perspective Performance Matrix

| Dimension | **AetherGlass** *(macOS)* | **AetherGlass** *(Windows)* | **Browsingway** *(Wine CEF)* | **Bunny HUD** *(macOS)* | **ACT OverlayPlugin** *(Win CEF)* | **Browser / Electron Overlays** |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Physical RAM (Raidboss + DPS)** | **53.5 MB*** | **~25 – 40 MB** | 800 – 1,500 MB | 250 – 450 MB | 450 – 1,200 MB | 500 – 1,400 MB |
| **Idle CPU (Out of Combat)** | **0.0%** | **0.0%** | 3 – 8% | 0.5 – 2% | 1 – 4% | 1 – 5% |
| **2-Min Burst / 24-Man CPU Load** | **< 0.5%** *(O(1) Rust)* | **< 0.5%** *(O(1) Rust)* | High (Wine + CEF + JS regex) | Moderate (WKWebView JS regex) | Moderate–High (CEF + JS regex) | High (Chromium renderer) |
| **GPU / Frame Pacing Impact** | **Zero** *(Metal CALayer)* | **Zero** *(CPU DIB → DWM)* | Heavy (Wine D3D/CEF copy) | Low–Mod (WebKit compositor) | Moderate (CEF GPU process) | Moderate–High (GPU process) |
| **Combat Log Pre-Filter** | **O(1) Rust (85–94.7% cut)** | **O(1) Rust (85–94.7% cut)** | None (100% sent to JS) | None (100% sent to JS) | None (100% sent to JS) | None (100% sent to JS) |
| **Trigger Engine** | **Native Swift + O(1) JSC** | **Native Rust + O(1) boa** | Full JS Regex per line | Full JS Regex per line | Full JS Regex per line | Full JS Regex per line |
| **Trigger Dispatch Latency** | **< 0.1 ms** | **< 0.1 ms** | 8 – 35 ms (GC spikes) | 3 – 15 ms | 5 – 20 ms | 5 – 25 ms |
| **Cold Startup Time** | **< 150 ms** *(43 KB IR)* | **< 100 ms** *(43 KB IR)* | 6 – 15 s | 1.5 – 3 s | 3 – 8 s | 3 – 10 s |
| **Binary / Install Size** | **4.5 MB** *(0.9 + 3.6 MB)* | **~6 – 9 MB** *(single `.exe`)* | ~250+ MB (CEF + Wine) | ~15 MB + WebKit cache | ~220+ MB (CefSharp) | ~180 – 350 MB |
| **TTS & Alert Chimes** | **AVSpeech + PCM Chimes** | **SAPI 5 COM + PCM Chimes** | Wine / WebAudio (fragile) | WebSpeech / WebAudio | SAPI / WebAudio | WebSpeech |
| **Zero-WebView Native Mode** | **Yes** *(+ Hybrid fallback)* | **Yes** *(100% zero-WebView)* | No | No | No | No |
| **Multi-Monitor Smart Auto-Hide** | **Yes** *(Space-aware)* | **Yes** *(`ffxiv_dx11.exe`)* | Partial | Basic | Manual / Plugin | No |
| **FFXIV Patch Breakage Risk** | **Zero** *(WS API only)* | **Zero** *(WS API only)* | Dalamud ABI | Zero (WS API) | Zero (WS API) | Zero (WS API) |

> **\*Live measured on macOS Apple Silicon (`footprint`):** `AetherGlass.app` = **50.0 MB** (`0.0%` CPU) + Rust `aether-proxy` = **3.5 MB** (`0.0%` CPU) = **53.5 MB total physical footprint**, replacing ~1.2 GB of Wine CEF (**95.5% memory reduction**).

### Verified Real-Log Pre-Filter Benchmarks (`2,030,000` Real Dawntrail ACT Lines)

Benchmarked across 18 real Dawntrail session logs from IINACT archives:

| Encounter Type | Real Log Sample | Total Lines | Forwarded | Dropped | Noise Cut | Boss Casts (`20`) Kept | Mechanics (`27/33/35/257/260/266/267/273/274`) |
| :--- | :--- | ---: | ---: | ---: | :---: | :---: | :---: |
| **24-Man Alliance Raid** | *San d'Oria: The Second Walk* | 359,147 | 19,089 | 340,058 | **94.7%** | 693 / 693 (**100%**) | 880 / 880 (**100%**) |
| **24-Man Alliance Raid** | *San d'Oria: The Second Walk (#2)* | 449,084 | 30,700 | 418,384 | **93.2%** | 891 / 891 (**100%**) | 1,050 / 1,050 (**100%**) |
| **8-Man Raid** | *AAC Light-heavyweight M3* | 76,066 | 6,768 | 69,298 | **91.1%** | 343 / 343 (**100%**) | 237 / 237 (**100%**) |
| **8-Man Trial** | *The Windward Wilds* | 44,888 | 5,174 | 39,714 | **88.5%** | 365 / 365 (**100%**) | 81 / 81 (**100%**) |
| **8-Man Trial** | *Recollection* | 38,416 | 5,006 | 33,410 | **87.0%** | 145 / 145 (**100%**) | 291 / 291 (**100%**) |
| **4-Man Dungeon** | *Tender Valley* | 37,618 | 4,474 | 33,144 | **88.1%** | 147 / 147 (**100%**) | 217 / 217 (**100%**) |
| **Aggregate (18 Logs)** | **All Dawntrail Extracts** | **~2,030,000** | — | — | **~90% avg** | **6,774 / 6,774 (100%)** | **6,760 / 6,760 (100%)** |

---

## 🏗 Architecture

```mermaid
flowchart LR
    subgraph GAME["FFXIV Game Host"]
        MAC_GAME["macOS: XIV on Mac + IINACT"]
        WIN_GAME["Windows: FFXIV + ACT + OverlayPlugin"]
    end

    subgraph PROXY["O(1) Rust Proxy & Trigger Core (127.0.0.1:10502)"]
        FILT["Zero-Regex O(1) Filter\n85–94.7% Noise Dropped\n+0.6% Dynamic track_self"]
        ENG["429-Zone Split IR Engine\nNative + O(1)-Guarded JS\nParty/Job/Combatants + Timelines"]
        DPS["CombatData DPS Parser\n24-Man Job-Colored Stats"]
    end

    subgraph HOSTS["Zero-CEF Native Overlay Hosts"]
        MAC_UI["macOS: AetherGlass.app\nAppKit + CoreAnimation HUD, DPS,\nCombat Suite & Rotation Coach\nAVSpeech TTS + PCM Chimes"]
        WIN_UI["Windows: AetherGlass.exe\nPure-Rust Win32 Layered HUD & DPS\nSAPI 5 COM TTS + PCM Chimes + System Tray"]
    end

    MAC_GAME -- "ws://127.0.0.1:10501/ws" --> FILT
    WIN_GAME -- "ws://127.0.0.1:10501/ws" --> FILT
    FILT -- "/ws (filtered) & /hud" --> ENG
    FILT -- "/ws/raw & /MiniParse" --> DPS
    ENG --> MAC_UI
    DPS --> MAC_UI
    ENG --> WIN_UI
    DPS --> WIN_UI
```

### Key Architectural Highlights
- **v2 Per-Zone Split IR (`429` Zones, ARR → Dawntrail 7.5):** Compiled once from cactbot via [`scripts/compile_cactbot_ir.py`](scripts/compile_cactbot_ir.py) with multi-zone array `zoneId: [...]`, `mergeWithUpstream: true`, and `timelineTriggers` support. On boot, AetherGlass reads only `ir/index.json` (**56 KB**); individual zone files (`ir/zones/<zoneId>.json`) are lazy-loaded in `< 2 ms` only when you zone into a duty.
- **Full Game-Wide Coverage (`405/429` Zones 100% Native + Embedded JS):** Static triggers (`3,426`) run with zero JS overhead; stateful mechanics (`9,791`) execute inside an `O(1)`-guarded embedded JS runtime (`JavaScriptCore` on macOS, `boa_engine` on Windows) alongside `143` pre-cast `timelineTriggers`—spanning **13,360 total triggers** and **49,587 timeline entries** with live `getCombatants` tracking, true two-phase `delaySeconds`, and **0 errors** across a full dynamic dry-run of all `9,791` JS triggers.
- **100% Backward-Compatible Proxy Endpoints:** Even if you run a custom third-party overlay alongside AetherGlass, the local proxy exposes `/ws` (filtered), `/ws/raw` (unfiltered), `/MiniParse` (Kagerou), `/hud` (native HUD events), `/stats` (live telemetry), `/config` (dynamic `track_self` local-player rotation toggle), and `/cactbot/*` (optional offline static hosting).

---

## 🍎 macOS Installation (`XIV on Mac` + `IINACT`)

### Option A: Homebrew Cask (Recommended — Auto-Updates + No Gatekeeper Prompt)
```bash
brew tap esperie-enterprise/aetherglass https://github.com/esperie-enterprise/aether-glass
brew install --cask --no-quarantine aetherglass
```
To update later: `brew upgrade --cask aetherglass`

### Option B: One-Line Terminal Installer
Downloads the latest `.dmg`, verifies `SHA256SUMS.txt`, installs to `/Applications`, clears quarantine, and launches automatically:
```bash
curl -fsSL https://raw.githubusercontent.com/esperie-enterprise/aether-glass/main/scripts/install.sh | bash
```

### Option C: Direct `.dmg` Download
1. Download **`AetherGlass-macOS-arm64.dmg`** from [**GitHub Releases**](https://github.com/esperie-enterprise/aether-glass/releases/latest).
2. Open the `.dmg` and drag **AetherGlass** into **Applications**. *(Includes bundled arm64 Rust `aether-proxy` + 429 pre-compiled FFXIV zones + strategy-augmented triggers across ARR → Dawntrail 7.5.)*
3. On first launch, if macOS Gatekeeper prompts for an unsigned open-source app, right-click **AetherGlass.app → Open** (or run `xattr -dr com.apple.quarantine /Applications/AetherGlass.app`).

### Option D: Build From Source
Requires macOS 13+ with Xcode Command Line Tools (`xcode-select --install`) and Rust (`rustup`):
```bash
git clone https://github.com/esperie-enterprise/aether-glass.git
cd aether-glass

# Build Rust aether-proxy + Swift AetherGlass.app + split IR and install to /Applications
make all && make install

# Or build a drag-to-Applications .dmg installer
make dmg
```

### Bundled Strategy-Augmented Triggers (`cactbot-user/raidboss/`)
AetherGlass ships with **315 custom `.js` trigger packs and 73 `.txt` timelines** inside [`cactbot-user/raidboss/`](cactbot-user/raidboss/) covering the entire game from **ARR → Dawntrail 7.5** with clear, actionable mechanic coaching:
- **Dungeons, Trials, Extremes, Unreals, Alliance & Chaotic Raids, Normal/Savage Raids, Variant/Criterion, DRS & all 7 Ultimates** (including *The Unmaking / Extreme*, *The Clyteum*, *The Merchant's Tale (Normal, Advanced & Another Criterion)*, *Windurst: The Third Walk*, *San d'Oria: The Second Walk*, *Arcadion M1–M12*, *Hell on Rails*, *Mistwake*, *Arkveld / Extreme*, *Necron*, *Zelenia*, and *Ridorana Lighthouse* Math).
- **Field Operations:** Eureka, Bozja / Zadnor, and **Occult Crescent** (*South Horn*, *North Horn*, and *Forked Tower: Blood & Magic* with full `PhantomJobUtils` parity).
- **All 10 Treasure Dungeons:** From HW *The Aquapolis* through Dawntrail 7.3 **Vault Oneiron** *(verified against real logs)* and *Cenote Ja Ja Gural*.
- **All 4 Deep Dungeons (All 50 Floorsets + Final Verse / Quantum):** Boss **and lethal mob** callouts (LoS one-shots, interrupts/stuns, rear cleaves, gazes, draw-ins, reflect buffs) across **Palace of the Dead (1–200)**, **Heaven-on-High (1–100)**, **Eureka Orthos (1–100)**, and **Pilgrim's Traverse (1–100)**.

All bundled packs merge cleanly alongside upstream cactbot via `mergeWithUpstream: true`, and any personal files in your IINACT/ACT `cactbot_user/raidboss/` folder take highest precedence.

### Launch & Reclaim ~1.2 GB of RAM
1. Verify **IINACT** has OverlayPlugin WSServer running on `127.0.0.1:10501` (IINACT's default).
2. Open **`/Applications/AetherGlass.app`** — click the **crystal icon** in the macOS menu bar.
3. In the Control Panel, select **`Native Only (Zero WebKit)`** (or **`Hybrid`** for automatic WKWebView fallback) and enable **`Native DPS Meter`**.
4. Press **`⌃⌥⌘L`** (or click **Unlock Overlays**) to drag & resize the **Raidboss HUD**, **DPS Meter**, **Raid Suite** (beside your Party List), and **Rotation Coach** (above your hotbars), then press **`⌃⌥⌘L`** again to lock click-through.
5. Click **`Replay Test Fight`** to preview live callouts, Boss Castbar, Raid Suite (`Starry Muse`, `Reprisal`, `Doom`, `Raise`), **PCT** Opener Drill, timeline bars, PCM chimes, and macOS TTS without even queuing into a duty—or click **`Start / Reset Drill`** on a striking dummy and inspect your **`Report Card`** / **`Death & Oopsy`** recap afterward!
6. *(Recommended)* In FFXIV, run `/xlplugins` and **disable Browsingway** (and close Bunny HUD) to immediately reclaim ~800 MB – 1.5 GB of RAM.

---

## 🪟 Windows Installation (`ACT` + `OverlayPlugin WSServer`)

> **Zero WebView2, zero CEF, zero Electron, zero .NET Runtime required.** Just a single native Win32 x64 `AetherGlass.exe` alongside the pre-compiled `ir\` folder.

### Option A: Windows Installer Wizard (`Setup.exe`, Recommended)
1. Download **`AetherGlass-Windows-x64-Setup.exe`** from [**GitHub Releases**](https://github.com/esperie-enterprise/aether-glass/releases/latest).
2. Double-click to install per-user into `%LOCALAPPDATA%\AetherGlass` *(no admin UAC required, adds Start Menu shortcut, optional Desktop/Startup icons, and clean Windows uninstaller)*.

### Option B: Scoop Package Manager (Auto-Updates)
```powershell
scoop bucket add aether-glass https://github.com/esperie-enterprise/aether-glass
scoop install aether-glass/aetherglass
```
To update later: `scoop update aetherglass`

### Option C: One-Line PowerShell Installer
Downloads the latest portable `.zip`, verifies `SHA256SUMS.txt`, extracts to `%LOCALAPPDATA%\AetherGlass`, creates a Start Menu shortcut, and launches:
```powershell
irm https://raw.githubusercontent.com/esperie-enterprise/aether-glass/main/scripts/install.ps1 | iex
```

### Option D: Direct Portable Download (`.zip`)
1. Download **`AetherGlass-Windows-x64.zip`** from [**GitHub Releases**](https://github.com/esperie-enterprise/aether-glass/releases/latest).
2. Extract to any folder (e.g., `C:\AetherGlass\`) keeping `AetherGlass.exe` and the `ir\` folder together. *(Already includes all 429 compiled zones + bundled `cactbot-user/` triggers.)*

### Option E: Build From Source on Windows
Requires [Rust (`rustup`)](https://rustup.rs/) with the default `x86_64-pc-windows-msvc` toolchain:
```powershell
git clone https://github.com/esperie-enterprise/aether-glass.git
cd aether-glass
cargo build --release --manifest-path windows\Cargo.toml
# Output: windows\target\release\AetherGlass.exe
```

### Configure ACT + Launch
1. In **FFXIV**, set Display Mode to **Borderless Windowed** *(required so topmost Win32 layered overlays float over DirectX 11 without GPU hooks)*.
2. Open **ACT** → **Plugins** → **OverlayPlugin.dll** → **WSServer** tab:
   - **IP Address:** `127.0.0.1`
   - **Port:** `10501`
   - Click **Start** and check **Start automatically**.
3. Run **`AetherGlass.exe`** — it starts silently in the **Windows System Tray** (`AetherGlass — Native FFXIV Overlays`).
4. Press **`Ctrl+Alt+L`** anywhere to **Unlock** the Raidboss HUD & DPS Meter, drag/resize them over your game window, and press **`Ctrl+Alt+L`** again to lock click-through.
5. Right-click the System Tray icon for live ACT connection/drop stats, **Replay Test Fight**, **Reset DPS**, **TTS & Chimes** toggles, **DH%/HPS** mode, **Hide Out of Combat**, and **Auto-Hide When FFXIV Inactive**.
6. *(Recommended)* Hide or disable your old ACT OverlayPlugin CEF browser overlays to reclaim ~500 MB – 1.2 GB of RAM.

See [`windows/README.md`](windows/README.md) for full Windows details.

---

## ⚙️ Configuration

<details>
<summary><b>macOS Configuration (<code>~/.config/aether-glass/config.json</code>)</b></summary>

```json
{
  "upstreamWS": "ws://127.0.0.1:10501/ws",
  "proxyPort": 10502,
  "raidbossMode": "native",
  "nativeDPSEnabled": true,
  "dpsAutoHideOutOfCombat": true,
  "dpsShowHPS": false,
  "bossCastbarEnabled": true,
  "raidSuiteEnabled": true,
  "stanceWatchdogEnabled": true,
  "esunaTTSHintEnabled": true,
  "rotationCoachEnabled": true,
  "nativeTTS": true,
  "nativeChimes": true,
  "autoHideWhenInactive": true,
  "staticCactbotDir": null
}
```
Changes to `config.json` hot-reload automatically.

</details>

<details>
<summary><b>Windows Configuration (<code>%APPDATA%\AetherGlass\config.json</code>)</b></summary>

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

</details>

---

## 📚 Authoritative Specifications & Development

Every architecture decision, wire protocol invariant, filter rule, and platform contract is documented in [`specs/INDEX.md`](specs/INDEX.md) and [`AGENTS.md`](AGENTS.md):

| Spec | Scope | Status |
| :--- | :--- | :--- |
| [INDEX.md](specs/INDEX.md) | Master spec catalog, reading order, and release milestone ledger (`v0.1.0` → `v1.6.0`) | Active |
| [01-architecture.md](specs/01-architecture.md) | Topology, process supervision, memory/latency budgets | Implemented |
| [02-wire-protocol-and-filter.md](specs/02-wire-protocol-and-filter.md) | OverlayPlugin WS protocol, `O(1)` filter rules, real-log benchmarks | Implemented |
| [03-macos-overlay-host.md](specs/03-macos-overlay-host.md) | macOS AppKit host, Control Panel, `AVSpeech` TTS, `⌃⌥⌘L` hotkey | Implemented |
| [04-build-test-and-ops.md](specs/04-build-test-and-ops.md) | Build guardrails, `Makefile` targets, Swift 6 rules, verification matrix | Implemented |
| [05-roadmap-phase2-and-beyond.md](specs/05-roadmap-phase2-and-beyond.md) | Milestone roadmap & explicit project boundaries | Implemented |
| [06-phase3-engine-and-hud.md](specs/06-phase3-engine-and-hud.md) | Split IR schema, `aether-engine`, Native CoreAnimation HUD & Replay | Implemented |
| [07-windows-host.md](specs/07-windows-host.md) | Pure-Rust Win32 x64 host (`AetherGlass.exe`), SAPI 5, PCM chimes & CI | Implemented |
| [08-combat-suite.md](specs/08-combat-suite.md) | Native Combat Suite: Boss Castbar, Party Mit & 2m Buffs, Death Recap What-If, Oopsy Lite, Stance Watchdog, Esuna & Rez Triage | Implemented |
| [09-rotation-coach.md](specs/09-rotation-coach.md) | Native Rotation Coach: `SGE`/`PLD`/`PCT` 7.x Opener Drills, 21-Job Fundamentals HUD, Local XIVAnalysis Lite Report Card, `track_self` filter | Implemented |

### Running Tests
```bash
# Run Rust proxy + O(1) filter + DPS + boa_engine cactbot trigger integration tests
cargo test --manifest-path proxy/Cargo.toml --features js

# Cross-check Windows Win32 host (from macOS/Linux with x86_64-pc-windows-gnu)
cargo check --manifest-path windows/Cargo.toml --target x86_64-pc-windows-gnu

# Verify macOS native app build
make app
```

---

<div align="center">
  <sub>Built with Rust, Swift, and Win32 for zero-compromise FFXIV raiding. Integrates strictly via sanctioned OverlayPlugin / IINACT WebSocket interfaces.</sub>
</div>
