# 10 — Native Intelligent Crafting Solver & Live Intervention Coach

> **Scope:** 100% read-only, zero-game-hook Dawntrail 7.x FFXIV crafting simulator, Pareto-pruned optimal rotation solver, real-time Expert Craft condition intervention advisor, and official in-game `/ac` macro exporter shared across macOS (`AetherGlass.app`) and Windows (`AetherGlass.exe`) via `proxy/src/crafting.rs`.

---

## 1. Hard Boundaries & Sanctioned Integration

- **Zero automated input / zero game hooks:** AetherGlass **never** injects keystrokes, automates clicks, or hooks `ffxiv_dx11.exe` / Dalamud crafting functions.
- **Official Macro Output Only:** Exports standard Square Enix-sanctioned 15-line `/ac "<Action>" <wait.N>` macros (auto-split into Part 1 / Part 2 / Part 3 with `/echo` completion chimes) for pasting into FFXIV's built-in User Macros window.
- **Live Read-Only Intervention:** Users manually press each skill in-game and click live condition procs (`Good`, `Excellent`, `Poor`, `Centered`, `Sturdy`, `Pliant`, `Malleable`, `Primed`, `Good Omen`, `Robust`) in the Crafting Coach overlay; the Rust solver re-solves the remaining craft in `<15ms` and recommends the exact optimal next action & reason.

---

## 2. Exact Dawntrail 7.x Crafting Math

Verified against FFXIV Patch 7.0–7.5 (`RecipeLevelTable` / `raphael-rs` integer formulas):

### 2.1 Base Progress & Base Quality
Given `craftsmanship`, `control`, `crafter_level`, and `RecipeLevel { job_level, progress_div, quality_div, progress_mod, quality_mod }`:

```text
base_progress = floor( (craftsmanship * 10.0 / progress_div + 2.0) * (crafter_level <= job_level ? progress_mod / 100.0 : 1.0) )
base_quality  = floor( (control * 10.0 / quality_div + 35.0)       * (crafter_level <= job_level ? quality_mod  / 100.0 : 1.0) )
```

### 2.2 Per-Step Progress & Quality Gains
- **Progress Gain:**
  - `effect_mod = 10 + (10 if MuscleMemory > 0) + (5 if Veneration > 0)`
  - `cond_mod = 3 if Condition == Malleable else 2`
  - `progress = floor(base_progress * action_efficiency * effect_mod * cond_mod / 2000)`
- **Quality Gain:**
  - `effect_mod = (inner_quiet + 10) * (10 + (10 if GreatStrides > 0) + (5 if Innovation > 0))`
  - `cond_mod = Normal: 2, Good: 3, Excellent: 8, Poor: 1` (Expert conditions other than `Good` use `2`)
  - `quality = floor(base_quality * action_efficiency * effect_mod * cond_mod / 20000)`
  - Every successful Quality action increments `inner_quiet` by `+1` (max `10`; `Reflect` grants `2` initial stacks; `Preparatory Touch`, `Precise Touch`, and combo'd `Refined Touch` grant `+2` total stacks).

### 2.3 Durability, CP & Condition Mechanics
| Condition | Effect |
| :--- | :--- |
| `Normal` | Standard `1.0x` Progress / Quality / Durability / CP |
| `Good` | `1.5x` Quality; unlocks `Precise Touch` & `Tricks of the Trade` (+20 CP) & `Intensive Synthesis` (400% prog) |
| `Excellent` | `4.0x` Quality; unlocks `Precise Touch`, `Tricks of the Trade`, `Intensive Synthesis` (next step becomes `Poor`) |
| `Poor` | `0.5x` Quality (avoid spending Great Strides / Byregot's Blessing) |
| `Centered` | `+25%` success rate on RNG actions (e.g. `Rapid Synthesis`, `Hasty Touch`) |
| `Sturdy` | `50%` durability loss (`ceil(cost / 2)`), stacks with `Waste Not` |
| `Pliant` | `50%` CP cost (`ceil(cp / 2)`) — high priority for `Immaculate Mend`, `Manipulation`, `Waste Not II`, `Preparatory Touch` |
| `Malleable` | `1.5x` Progress — high priority for `Groundwork`, `Careful Synthesis`, `Prudent Synthesis` |
| `Primed` | Buffs applied on this step gain `+2` extra turns (`Innovation` 4→6, `Veneration` 4→6, `Manipulation` 8→10, `Waste Not` 4→6, `Waste Not II` 8→10) |
| `Good Omen` | Guarantees next step is `Good` — ideal for `Great Strides` / `Innovation` setup |
| `Robust` | `50%` durability loss now + guarantees next step is `Sturdy` |

---

## 3. Supported Dawntrail 7.x Actions (Level 1–100)

| Action | Lv | CP | Dur | Eff (Prog / Qual) | Macro Wait | Notes |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| `Muscle Memory` | 54 | 6 | 10 | 300 / 0 | `<wait.3>` | Step 1 only; next Synthesis +100% (5 turns) |
| `Reflect` | 69 | 6 | 10 | 0 / 300 | `<wait.3>` | Step 1 only; sets Inner Quiet = 2 |
| `Trained Eye` | 80 | 250 | 0 | 0 / 100% | `<wait.3>` | Step 1 only; requires `crafter_level >= rlvl_job_level + 10` & non-Expert |
| `Basic Synthesis` | 1 | 0 | 10 | 100 (120 @ Lv31) / 0 | `<wait.3>` | Zero CP filler |
| `Careful Synthesis` | 62 | 7 | 10 | 150 (180 @ Lv82) / 0 | `<wait.3>` | High efficiency |
| `Prudent Synthesis` | 88 | 18 | 5 | 180 / 0 | `<wait.3>` | Unavailable under Waste Not |
| `Groundwork` | 72 | 18 | 20 | 300 (360 @ Lv86) / 0 | `<wait.3>` | Halved if remaining dur < cost |
| `Intensive Synthesis` | 78 | 6 | 10 | 400 / 0 | `<wait.3>` | Requires `Good` / `Excellent` or `Heart and Soul` |
| `Delicate Synthesis` | 76 | 32 | 10 | 100 (150 @ Lv94) / 100 | `<wait.3>` | Dual Progress + Quality |
| `Basic Touch` | 5 | 18 | 10 | 0 / 100 | `<wait.3>` | Combo starter |
| `Standard Touch` | 18 | 32 (18 combo) | 10 | 0 / 125 | `<wait.3>` | Combos from `Basic Touch` |
| `Advanced Touch` | 84 | 46 (18 combo) | 10 | 0 / 150 | `<wait.3>` | Combos from `Standard Touch` or `Observe` |
| `Refined Touch` | 92 | 24 | 10 | 0 / 100 | `<wait.3>` | Combos from `Basic Touch` (+2 total IQ stacks) |
| `Prudent Touch` | 66 | 25 | 5 | 0 / 100 | `<wait.3>` | Unavailable under Waste Not |
| `Preparatory Touch` | 71 | 40 | 20 | 0 / 200 | `<wait.3>` | +2 total IQ stacks |
| `Precise Touch` | 53 | 18 | 10 | 0 / 150 | `<wait.3>` | Requires `Good` / `Excellent` or `Heart and Soul` (+2 IQ) |
| `Trained Finesse` | 90 | 32 | 0 | 0 / 100 | `<wait.3>` | Requires IQ == 10; 0 durability cost |
| `Byregot's Blessing` | 50 | 24 | 10 | 0 / 100 + 20×IQ | `<wait.3>` | Requires IQ >= 1; consumes all IQ stacks |
| `Veneration` | 15 | 18 | 0 | +50% Prog (4t) | `<wait.2>` | Buff |
| `Innovation` | 26 | 18 | 0 | +50% Qual (4t) | `<wait.2>` | Buff |
| `Great Strides` | 21 | 32 | 0 | +100% next Qual (3t) | `<wait.2>` | Consumed on next Quality action |
| `Waste Not` | 15 | 56 | 0 | 50% dur cost (4t) | `<wait.2>` | Buff |
| `Waste Not II` | 47 | 98 | 0 | 50% dur cost (8t) | `<wait.2>` | Buff |
| `Manipulation` | 65 | 96 | 0 | +5 dur/step (8t) | `<wait.2>` | Class quest unlock |
| `Master's Mend` | 7 | 88 | -30 | Restore 30 dur | `<wait.3>` | Capped at max durability |
| `Immaculate Mend` | 98 | 112 | -Max | Full durability restore | `<wait.3>` | Dawntrail 7.0 |
| `Trained Perfection` | 100 | 0 | 0 | Next action 0 dur | `<wait.3>` | Once per craft (Dawntrail 7.0) |
| `Tricks of the Trade` | 13 | 0 | 0 | +20 CP | `<wait.3>` | Requires `Good` / `Excellent` or `Heart and Soul` |
| `Observe` | 13 | 7 | 0 | Combo → `Advanced Touch` | `<wait.3>` | Also advances 1 step cleanly |
| `Heart and Soul` | 86 | 0 | 0 | Unlocks Good-only skill | `<wait.3>` | Specialist, once per craft |
| `Quick Innovation` | 96 | 0 | 0 | +50% Qual (1t, 0 steps) | `<wait.3>` | Specialist, once per craft, no step tick |

---

## 4. Solver Algorithm & Proxy HTTP API

### 4.1 Pareto-Pruned Beam / A* Solver (`proxy/src/crafting.rs`)
- **Two-Stage Architecture:**
  1. **Guaranteed-Completion Beam Search (`solve_craft`):** Searches from any `CraftState` (fresh or mid-craft!) with current `Condition` (including `Good Omen` → next `Good` and `Robust` → next `Sturdy` lookahead!). Uses Pareto pruning on `(cp, durability, progress, quality)` per buff-bucket to evaluate thousands of states in **< 15 ms** on Apple Silicon / x64.
  2. **Objective Priority:**
     1. Reach `progress >= max_progress` (`completed = true`).
     2. Maximize `quality` (capped at `max_quality`, targeting `100%` HQ).
     3. Minimize total macro duration (`wait_seconds`) & step count.
- **Condition Intervention Advisor (`advise_next_step`):** Given the live state + current condition proc, runs `solve_craft` with the exact active condition and returns the recommended next action, human-readable intervention explanation (e.g., `"Pliant proc: 50% CP Immaculate Mend saves 56 CP"`), full remaining rotation, projected HQ%, and split 15-line FFXIV macros.

### 4.2 Embedded `aether-proxy` HTTP Endpoints (`127.0.0.1:10502`)
- `GET /craft/presets` — Returns built-in recipe presets across ARR → Dawntrail 7.5 (`rlvl 1` → `770`, Master XI–XIV, Cosmic Exploration, Expert crafts) + food/tea presets.
- `POST /craft/solve` — Accepts `{ stats, recipe, state?, condition? }` → returns `{ completed, hq_chance, final_progress, final_quality, remaining_cp, remaining_durability, total_wait_secs, actions[], intervention_reason, macros[], steps[] }`.
- `POST /craft/step` — Applies a single chosen action + condition to a live `CraftState` and returns the updated state + immediately re-solved next recommendation.

---

## 5. Native UI Integration (macOS & Windows)
- **macOS (`macos/Sources/NativeCraftingCoachWindow.swift`):** Sleek dark native window reachable from the Control Panel (`Crafting Coach` button) & Menu Bar. Includes Crafter Stats inputs (persisted in `config.json`), Preset/Custom Recipe picker, **Solve Optimal Rotation**, **Live Condition Intervention Pills** (`Normal`/`Good`/`Excellent`/`Poor`/`Centered`/`Sturdy`/`Pliant`/`Malleable`/`Primed`/`Good Omen`/`Robust`), live Progress/Quality/Durability/CP bars, **`▶ NEXT ACTION`** + **`⚡ INTERVENTION`** card, `Step Done` button, and **1-Click Copy Macro 1 / Macro 2** clipboard buttons.
- **Windows (`windows/src/win32_ui.rs`):** Adds **Crafting Coach** quick-solve & 1-click macro copy directly in the Windows 11 Dark Control Panel + native Crafting Coach overlay powered by the exact same `aether_proxy::crafting` Rust module.
