# 08 — Native Combat Suite Specification (`v1.0.0`)

This specification defines AetherGlass's zero-CEF, zero-hook **Native Combat Suite** — four integrated combat intelligence modules running purely off the sanctioned OverlayPlugin WebSocket stream (`ws://127.0.0.1:10501/ws`), with `O(1)` filter parity across `proxy/src/filter.rs` and `macos/Sources/BuiltInProxy.swift`.

---

## 1. Hard Architectural Boundary (vs. `RezPls` / Dalamud)

AetherGlass **never hooks, injects into, or reads memory from `ffxiv_dx11.exe`**. Consequently:
- AetherGlass **cannot** paint highlights inside FFXIV's native `AddonPartyList` cells or project 3D world icons onto character nameplates (which require reading `AtkUnitBase` layout and camera matrices in-process).
- Instead, AetherGlass renders a **dedicated, click-through, movable glassmorphic Triage / Raid Utility HUD** that can be docked beside your in-game Party List, paired with native OS TTS & chimes. Users who want in-cell party-list coloring may keep lightweight `RezPls` (`0.08 MB`) enabled alongside AetherGlass.

---

## 2. O(1) Filter Whitelist Extension (`filter.rs` & `BuiltInProxy.swift`)

To keep overall combat log noise reduction at **~89–94%** while powering all four Combat Suite modules, both filters extend their exact `O(1)` ID whitelists:

| Line Type | Extended Whitelist | Purpose |
| :--- | :--- | :--- |
| `20` (`StartsUsing`) | Player Raise casts (`Raise`, `Resurrection`, `Ascend`, `Egeiro`, `Verraise`, `Angel Whisper`) | Live Rez-in-progress tracking (prevents double Swiftcast raises) |
| `21` / `22` (`Ability` / `AOEAbility`) | Tracked **Party Mitigations**, **2-Min Raid Buffs**, **Interrupts**, **Stances/Partner**, **Esuna**, and **Raise** completions | Party Mit & 2-Min Burst CD tracker, Interrupt credit, Raise completion |
| `26` / `30` (`GainsEffect` / `LosesEffect`) | Player-sourced **Tank Stances**, **Kardia/Kardion**, **Closed Position/Dance Partner**, and **Party Mitigation** buffs (`Reprisal`, `Feint`, `Addle`, `Heart of Light`, `Dark Missionary`, `Kerachole`, `Holos`, `Temperance`, `Sacred Soil`, `Expedient`, `Troubadour`, `Tactician`, `Shield Samba`, `Magick Barrier`, `Sun Sign`) | Active mit duration tracking, Death Recap "What-If" mitigation math, and Role/Stance Watchdog |
| `23` (`CancelAction`) | Always forwarded (already default) | Immediately clears Boss Castbar & cancelled Raise casts |
| `25` (`WasDefeated`) | Always forwarded (already default) | Triggers Death Recap snapshot, Oopsy death counter, and Rez Triage |

---

## 3. Module Specifications (Priority Order)

### 3.1 Priority 1 — Native Boss Castbar + Interrupt / Damage-Type Badge
- **Data source:** Boss/NPC `20|StartsUsing` (`sourceId` starts with `4`, `castTime >= 1.5s`), cancelled on `23|CancelAction`, completed on `21`/`22`, cleared on `25|WasDefeated` or zone change.
- **Classification tags:** Derived in `O(1)` from:
  1. Active compiled zone trigger metadata (`interrupt`, `tankBuster`, `aoe`, `lookAway`, `getIn`, `getOut`, `getBehind`, `knockback`).
  2. Built-in keyword/ID heuristics (`[INTERRUPT!]`, `[TANKBUSTER]`, `[RAIDWIDE]`, `[GAZE]`, `[DONUT]`, `[OUT]`, `[CLEAVE]`, `[KNOCKBACK]`).
- **Rendering:** Dedicated high-contrast castbar slot inside `NativeHUDWindow` (macOS) with 30 Hz progress bar, exact `0.1s` countdown, and pulsing red border when `[INTERRUPT!]` is flagged.

### 3.2 Priority 2 — Native Party Mitigation & 2-Minute Raid Buff Sync HUD
- **Dedicated movable HUD (`NativeRaidSuiteWindowController`):** Click-through when locked (`⌃⌥⌘L`), draggable/resizable when unlocked, independently toggleable from Control Panel & `config.json` (`raidSuiteEnabled`, `raidSuiteX/Y/W/H`, `raidSuiteOpacity`).
- **Tracked categories:**
  - **2-Minute Raid Buffs (`120s` CD):** `Battle Litany`, `Brotherhood`, `Dokumori`/`Mug`, `Arcane Circle`, `Battle Voice`, `Radiant Finale`, `Technical Finish`, `Searing Light`, `Embolden`, `Starry Muse`, `Divination`, `Chain Stratagem`.
  - **Party Mitigations (`30s–120s` CD):** `Reprisal`, `Feint`, `Addle`, `Divine Veil`, `Passage of Arms`, `Shake It Off`, `Dark Missionary`, `Heart of Light`, `Temperance`, `Sacred Soil`, `Expedient`, `Collective Unconscious`, `Sun Sign`, `Kerachole`, `Holos`, `Panhaima`, `Philosophia`, `Troubadour`, `Tactician`, `Shield Samba`, `Magick Barrier`.
- **Visual state per skill pill:**
  - **Active (glowing emerald/cyan):** Shows remaining active duration (`12.4s`).
  - **On Cooldown (muted amber/slate):** Shows remaining cooldown (`48s`).
  - **Ready:** Auto-pruned from active strip (or shown green when unlocked for preview) to keep screen clutter near zero.

### 3.3 Priority 3 — Native Death Recap ("What-If Mitigation") + Oopsy Lite Mistake Tracker
- **15-second per-player ring buffer:** Records every enemy `21`/`22` hit on a party member (`timestamp`, `source`, `ability`, `damage` decoded from ACT's hex damage field, `damageType` Phys/Magic/Unknown, `targetCurrentHP`, `targetMaxHP`, `activeMits` snapshot).
- **Death Recap (`25|WasDefeated`):**
  - Captures up to the last 20 deaths per session.
  - Computes **fatal hit**, **HP before hit**, **overkill** (`damage - hpBefore`), **active mits** vs. **missing role mits** (`Reprisal 10%`, `Addle 10%`, `Feint 10%`, `Party 10%`), and a concrete **What-If verdict** (*e.g., "Missing Reprisal (10%) would have saved by +3,820 HP"*).
- **Oopsy Lite Mistake Tracker:**
  - Tracks per-pull & session counts of **Vulnerability Up**, **Damage Down**, **Deaths**, and **Interrupts** per player.
- **UI:** Dedicated scrollable **Pull & Death Recap** window opened from Control Panel & Menu Bar (`Pull & Death Recap...`), plus a non-intrusive toast in the Combat Suite on player death.

### 3.4 Priority 4 — Role/Stance Watchdog + Esuna & Rez Triage
- **Role/Stance Watchdog:**
  - Tracks primary player's active `Iron Will` / `Defiance` / `Grit` / `Royal Guard` (Tanks), `Kardia` (SGE), and `Closed Position` (DNC).
  - When entering combat (`260|...|1|1` or first boss `20`/`21` in duty) without your role's required buff, fires **one** alert + TTS reminder per pull (*"Tank Stance Missing!"*, *"Kardia Missing!"*, *"Dance Partner Missing!"*).
- **Esuna & Rez Triage (inside `NativeRaidSuiteWindow`):**
  - **Dead / Rez tracking:** Adds player on `25|WasDefeated`; updates to `✨ Raising (Healer → Victim 4.1s)` on `20|StartsUsing` Raise; clears when raised/revived (`21`/`26` Raise/Transcendent or combat reset).
  - **Esuna tracking:** Tracks active cleansable debuffs (`Doom`, `Throttle`, `Paralysis`, `Bleeding`, `Poison`, `Heavy`, `Silence`, `Pacification`, `Blind`, `Burns`, `Frostbite`, `Electrocution`, `Deep Freeze` — verified `CanDispel=true` Status IDs) on party members; displays `🧪 Esuna: Player (Debuff 8s)` and optionally speaks `"Esuna <FirstName>"` when the local player is a Healer or BRD.

---

## 4. Verification & Performance Budget
- Filter parity unit tests in `proxy/src/filter.rs` (`cargo test`) verifying all whitelisted IDs pass while maintaining `> 88%` drop rate on real logs.
- Swift unit + real-log replay harness verifying Boss Castbar, Party Mit/2-Min Buff tracking, ACT hex damage decoding, Death Recap What-If math, Oopsy counters, Stance Watchdog, and Esuna/Rez Triage.
- Idle CPU remains **0.0%** out of combat (all HUD render timers sleep when no cast, buff, triage item, or alert is active).
