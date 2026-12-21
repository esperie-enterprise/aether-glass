# 09 — Native Rotation Coach (`v1.1.0`)

> **Status:** Implemented (`v1.1.0`)  
> **Primary Code Paths:**
> - `macos/Sources/RotationCoachTracker.swift`
> - `macos/Sources/NativeRotationCoachWindow.swift`
> - `macos/Sources/NativeRaidSuiteWindow.swift` (`PullRecapWindowController` dual-tab Report Card)
> - `proxy/src/filter.rs`, `proxy/src/server.rs`, `macos/Sources/BuiltInProxy.swift`
> - `macos/Sources/NativeEngine.swift`, `macos/Sources/Config.swift`, `macos/Sources/main.swift`

---

## 1. Mission & Zero-Hook Boundary

AetherGlass Rotation Coach is a **100% read-only educational training suite** powered solely by ACT/IINACT WebSocket `LogLine` telemetry. It never hooks, reads memory from, or sends input to `ffxiv_dx11.exe`.

Because raw job-gauge memory values (e.g., Kenki `0–100`, PCT Palette, RNG DNC steps) are not directly emitted by ACT logs, the Rotation Coach focuses on the three highest-impact, 100%-accurate training modes:

1. **Guided Opener & Striking Dummy Drill ("Guitar Hero" Mode):** Deterministic prepull → opener step-by-step trainer with GCD vs. oGCD weave slots, live green/amber coaching feedback, smart recovery on skipped weaves, neutral utility/mitigation pass-through, and an **`S / A / B / C`** drill grade. Ships authentic Dawntrail 7.x Balance openers for **all 21 combat jobs** (`WAR`, `PLD`, `DRK`, `GNB`, `SGE`, `WHM`, `SCH`, `AST`, `MNK`, `DRG`, `NIN`, `SAM`, `RPR`, `VPR`, `BRD`, `MCH`, `DNC`, `PCT`, `BLM`, `SMN`, `RDM`) in `macos/Sources/RotationJobDatabase.swift`.
2. **Live Fundamentals Coach (All 21 Combat Jobs):**
   - **ABC ("Always Be Casting") Gauge:** Live rolling GCD Uptime % + dead-time and weave-clip detection.
   - **DoT & Self-Buff Expiry Alerts:** Pulses at `< 3.5s` remaining (`Eukrasian Dosis III`, `Dia`, `Biolysis`, `Combust III`, `Higanbana`, `High Thunder`, `Sonic Break`, `Caustic Bite`, `Stormbite`, `Chaotic Spring`, `Death's Design`, `Surging Tempest`, `Disciplined Fist`, `Noxious Gnash`).
   - **Key Cooldown Drift Coach:** Tracks 30s / 60s / 120s core offensive CDs across all 21 jobs; nudges when an offensive CD sits off-cooldown in combat for `> 2.5s`.
   - **2-Min Burst Window Sync:** Hooks directly into `CombatSuiteTracker` party raid buff windows (`"2m Burst in 10s — Pool!"` / `"BURST NOW"`).
   - **Combo & Proc Hygiene:** Detects broken 1-2-3 combos (`PLD` `Fast Blade → Riot Blade → Royal Authority`, etc.) and expired unspent `Ready` procs (`Atonement/Supplication/Sepulchre/Blade of Honor/Goring Blade Ready`, `Divine Might`, `Starstruck`, `Rainbow Bright`, `Hammer Time`, `Subtractive Spectrum`, `Firestarter`, `Verfire/Verstone Ready`).
3. **Instant Local "XIVAnalysis Lite" Post-Pull Report Card:**
   - Integrated as a second native tab inside `PullRecapWindowController` (**`Death & Oopsy`** | **`Rotation Coach`**).
   - Automatically snapshots every pull / striking dummy session with Overall Grade (`S / A / B / C / D`), GCD Uptime %, oGCD Weave Clips, Cooldown Efficiency & Drift table, DoT/Buff Uptime %, 2-Min Burst Alignment %, Combo/Proc Waste, Opener Drill summary, and **Top 3 Concrete Fixes** ranked by DPS impact.
4. **Continuous Mid-Fight Live Priority Advisor (`v1.2.0` – `v1.3.0`):**
   - Seamlessly takes over after an Opener Drill finishes (or whenever fighting without a drill) with a 2-slot native priority bar (**`▶ NEXT GCD`** + **`⚡ WEAVE NOW` / `THEN`**) for the entire fight across **all 21 combat jobs**:
     - **Tanks (`WAR`, `PLD`, `DRK`, `GNB`):** Full deterministic burst & combo tracking (`WAR` Surging Tempest + Inner Release + Primal Rend/Ruination/Wrath + Infuriate/Inner Chaos; `PLD` FoF/Imperator Blades + Sword Oath/Divine Might; `DRK` Delirium 1-2-3 + Disesteem + Living Shadow; `GNB` Gnashing Fang + Continuation + Lion Heart + No Mercy).
     - **Healers (`SGE`, `WHM`, `SCH`, `AST`):** DoT `<3.5s` refresh, 2-charge `Phlegma III`, `Glare IV`, `Baneful Impaction`, `Oracle`, and 40s/60s/120s weaves.
     - **Melee (`MNK`, `DRG`, `NIN`, `SAM`, `RPR`, `VPR`):** Full burst/proc/combo tracking (Replies/PB, DRG 5-hit + Life of Dragon, NIN Kassatsu/Raiju/Tenri Jindo, SAM Tendo/Ogi/Higanbana, RPR Death's Design/Executioner/Perfectio, VPR Reawaken 4-Gen + Ouroboros + Legacies).
     - **Phys Ranged (`BRD`, `MCH`, `DNC`) & Casters (`PCT`, `BLM`, `SMN`, `RDM`):** BRD dual-DoT Iron Jaws + Song/Procs; MCH Heat/Full Metal Field/Excavator; DNC Dance/Proc priority; PCT Aetherhues/Subtractive/Hammer/3-Canvas; BLM High Thunder/Firestarter/Ley Lines; SMN Demi/Gem cycle; RDM Dualcast + Enchanted Melee → Resolution + Prefulgence/Grand Impact.
5. **Deep Dungeon & Field Ops Unengaged-Mob Alert Guard (`v1.3.0`):**
   - `NativeEngine` and `CombatSuiteTracker` track per-enemy combat engagement (`engagedEnemyIds`, updated from `20`/`21`/`22`/`26`/`35`, cleared on `04`/`25`/`33`/`260=0`/`01`).
   - In Deep Dungeons (PotD, HoH, EO, Pilgrim's Traverse) and Field Operations (Eureka, Bozja/Zadnor, Occult Crescent), self-targeted / ambient mob casts from enemies neither you nor your party are fighting (e.g. roaming **Smoldering Scales**) are suppressed from Raidboss alerts, TTS, and the Boss Castbar. Raid/Trial/Dungeon boss clones remain unaffected.

---

## 2. Local-Player Filter Contract (`0.60%` Overhead ON, `0.0%` OFF)

To analyze the local player's own rotation without flooding Cactbot/Raidboss with the other 7–23 party members' casts:

- Both `proxy/src/filter.rs` (Rust `aether-proxy`) and `macos/Sources/BuiltInProxy.swift` (Swift fallback) maintain:
  - `track_self: bool` (toggled via `POST /config?track_self=1|0&player_id=<HEX8>`)
  - `primary_player_id: Option<String>` (auto-learned from ACT line `02` / `ChangePrimaryPlayer` JSON AND updatable via `/config` for mid-session attach)
- When `track_self == true` and `primary_player_id` is known (`8`-char uppercase hex starting with `10`):
  - `20`, `21`, `22`, `23` lines where `sourceId == primary_player_id` are forwarded.
  - `26`, `30` lines where `sourceId == primary_player_id` OR `targetId == primary_player_id` are forwarded.
- **Measured real-log impact (`Network_30307_20261219.log`, 106,766 combat lines):** Only **640 lines (`0.60%`)** added when ON; **`0.0%`** when Rotation Coach is OFF.

---

## 3. Verified Dawntrail 7.x Opener Drills (`SGE`, `PLD`, `PCT`)

All Action & Status IDs are verified directly against `https://v2.xivapi.com` (`IsPvP=false`):

| Job | Opener Drill | Step Count | Prepull / Key Sequence |
| :--- | :--- | :---: | :--- |
| **SGE** | Standard 7.x Opener | 10 steps | `Eukrasia` (`5EE2`) → `Eukrasian Dosis III` (`5EFA`) → `Dosis III` ×2 (`5EF8`) → `Phlegma III` (`5EF9`) + weave `Psyche` (`90A9`) → `Phlegma III` (`5EF9`) → `Dosis III` ×3 (`5EF8`) |
| **PLD** | Standard 7.x Opener | 19 steps | Prepull `Holy Spirit` (`1CD8`) → `Fast Blade` (`9`) → `Riot Blade` (`F`) → `Royal Authority` (`DD3`) + double-weave `Fight or Flight` (`14`) + `Imperator` (`9039`/`1CD7`) → `Confiteor` (`404B`) + `Circle of Scorn` (`17`) + `Expiacion` (`6493`) → `Blade of Faith` (`6494`) + `Intervene` (`404D`) → `Blade of Truth` (`6495`) + `Intervene` (`404D`) → `Blade of Valor` (`6496`) + `Blade of Honor` (`903A`) → `Goring Blade` (`DD2`) → `Atonement` (`404C`) → `Supplication` (`9036`) → `Sepulchre` (`9037`) → `Holy Spirit` (`1CD8`) |
| **PCT** | Standard 7.x 2nd-GCD Starry Muse | 16 steps | Prepull `Rainbow Drip` (`8780`) → `Fire in Red` (`875A`) + weave `Living Muse` (`876E`–`8771`) + `Striking Muse` (`8772`) → `Wing Motif`/`Aero in Green` (`8769`/`875B`) + weave `Starry Muse` (`8773`) + `Subtractive Palette` (`877B`) → `Hammer Stamp` (`8776`) → `Hammer Brush` (`8777`) → `Polishing Hammer` (`8778`) → `Comet in Black` (`8767`) → `Blizzard in Cyan` (`875D`) → `Stone in Yellow` (`875E`) → `Thunder in Magenta` (`875F`) → `Star Prism` (`8779`) → instant `Rainbow Drip` (`8780`) |

Utility, healing, mitigation, movement, and potion actions (e.g., `Kerachole`, `Ixochole`, `Lucid Dreaming`, `Swiftcast`, `Rampart`, `Holy Sheltron`, `Reprisal`, `Tempera Coat`, `Smudge`, `Addle`, `Sprint`, `Medicated`) are treated as **neutral** during drills so defensive play never penalizes an opener streak.

---

## 4. Configuration Schema (`~/.config/aether-glass/config.json`)

Added fields (backward-compatible defaults):
- `rotationCoachEnabled: Bool` (default `true`)
- `rotationCoachX / Y / Width / Height / Opacity` (default floating strip positioned above hotbars, `⌃⌥⌘L` unlockable/draggable/resizable)
