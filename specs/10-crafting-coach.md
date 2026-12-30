# 10 — Optimal Crafting Planner, Macro Generator & Manual Step Simulator

> **Scope:** 100% read-only, zero-game-hook FFXIV crafting planner, optimal `/ac` macro generator, and offline manual step simulator powered by the pinned Apache-2.0 **`raphael-rs`** crates (`raphael-sim`, `raphael-solver`, `raphael-data`; see repository [`NOTICE`](../NOTICE)). Shared across macOS (`AetherGlass.app`) and Windows (`AetherGlass.exe`) via `proxy/src/crafting.rs`.

---

## 1. Hard Boundaries & Scope Honesty

- **100% Read-Only — Zero Automation / Zero Game Hooks:** AetherGlass **never** injects keystrokes or mouse clicks, auto-runs macros, reads FFXIV crafting memory, or hooks `ffxiv_dx11.exe` / Dalamud crafting functions.
- **On-Demand Planner, Not Auto-Synced Live State:** OverlayPlugin's WebSocket API does not expose live crafting progress, quality, durability, buffs, or conditions. AetherGlass is therefore an **on-demand crafting planner, optimal macro generator, and manual step-by-step sandbox simulator**—not a live game-synced tracker.
- **Standard First-Party Macro Text:** Exports standard 15-line FFXIV `/ac "<Action>" <wait.N>` text (14 actions + `/echo` status chime per macro part, supporting 1, 2, 3+ parts) for users to manually paste into FFXIV's built-in User Macros window and trigger manually.
- **Strict Macro Safety Gate:** `macros` is populated **only** when:
  1. `completed == true` (`final_progress >= max_progress`),
  2. `!is_expert` (Expert recipes remove Excellent/Poor and require dynamic manual reaction rather than static macros),
  3. Solved from a fresh `Normal` state, and
  4. Every action in the solved rotation is condition-independent (zero `Precise Touch`, `Intensive Synthesis`, or `Tricks of the Trade`).
  Otherwise, `macros` is returned empty (`[]`) alongside an explicit `macroDisabledReason` shown in both macOS and Windows UIs.

---

## 2. Solver Engine, Game Data & Probability Table

- **Pinned Upstream Engine (`proxy/Cargo.toml`):**
  - `raphael-sim`, `raphael-solver`, `raphael-data` pinned to commit `9311b0d262259bd8db727fbec2dfd08ff453b87b` (Apache-2.0, attributed in [`NOTICE`](../NOTICE)).
  - Uses `raphael-solver::MacroSolver` (branch-and-bound / Pareto DP optimality) with full ARR Lv 1 → Dawntrail 7.5 (`rlvl 770`) recipe database (`RECIPES`, `RLVLS`), real HQ Meals (`MEALS`) and Potions/Tisanes (`POTIONS`), HQ starting quality (`initialQuality`), Specialist skills (`Heart and Soul`, `Quick Innovation`), and optional **Poor-Proof (`adversarial`)** mode guaranteeing reliability against worst-case `Poor` procs.
- **Exact HQ Probability Table (`HQ_TABLE`):**
  - Uses the exact 101-entry FFXIV HQ probability curve matching `ffxiv-teamcraft/simulator` (e.g., `70% -> 28% HQ`, `80% -> 71% HQ`, `90% -> 86% HQ`, `100% -> 100% HQ`).

---

## 3. Hardened Local Proxy HTTP API (`127.0.0.1:10502`)

All `/craft/*` routes in `proxy/src/server.rs` are mounted **outside** `CorsLayer::permissive()` and hardened against external web abuse and resource exhaustion:

- **Loopback-Only Origin Guard:** Requests bearing a non-loopback `Origin` header (anything other than `http://127.0.0.1*`, `http://localhost*`, or `http://[::1]*`) are rejected with HTTP `403 Forbidden`.
- **Concurrency Cap:** Bounded by `tokio::sync::Semaphore::new(2)` — excess concurrent `/craft/solve` requests immediately return HTTP `429 Too Many Requests`.
- **Hard Solver Timeout:** Every solve runs with a `raphael_solver::AtomicFlag` watchdog clamped to `1,000..=15,000 ms` (default `8,000 ms`).
- **Input Validation & Zero Panics:** Strict bounds on crafter level (`1..=100`), craftsmanship (`1..=20,000`), control (`0..=20,000`), CP (`100..=2,000`), custom recipe params, and simulation history length (`<= 60`). Invalid inputs return HTTP `400 Bad Request`; task errors return HTTP `500` cleanly with zero `.expect()` panics.

### Endpoints
| Method & Path | Purpose |
| :--- | :--- |
| `GET /craft/presets` | Returns 12 curated real in-game recipes directly from `raphael-data::RECIPES` (ARR Lv 50 → Dawntrail 7.4/7.5 `rlvl 770` + Expert `rlvl 750`). |
| `GET /craft/search?q=<text>&limit=<1..50>` | Fuzzy-searches the full pinned `raphael-data` recipe catalog by English item name. |
| `GET /craft/consumables` | Returns top 25 HQ crafting Meals and top 20 HQ Potions/Tisanes directly from `raphael-data`. |
| `POST /craft/solve` | Runs `raphael_solver::MacroSolver` on `{ stats, recipeId?, customRecipe?, foodItemId?, potionItemId?, initialQuality, adversarial, backloadProgress, timeoutMs }`. Returns `{ ok, error, recipeName, isExpert, completed, hqChance, finalProgress, maxProgress, finalQuality, maxQuality, remainingCp, remainingDurability, totalSteps, totalWaitSecs, solveMs, baseProgress, baseQuality, effectiveCraftsmanship, effectiveControl, effectiveCp, steps[], macros[], macroDisabledReason }`. |
| `POST /craft/simulate` | Replays a user-supplied `history: [{ action, condition }]` through `raphael_sim::SimulationState::use_action`. Returns `ok: false` + exact error message on illegal actions, and `nextDeterministicCondition` (`Excellent -> Poor`, else `Normal`). |

---

## 4. Native UI Integration (macOS & Windows)

- **macOS (`macos/Sources/NativeCraftingCoachWindow.swift`):** Native dark AppKit window reachable from the Control Panel (`Crafting Planner` button) and Menu Bar (`Crafting Planner & Macro Generator...`). Supports crafter stat persistence (`5400/5100/710` defaults), HQ Meal & Potion dropdowns, real-time recipe search across ARR–DT 7.5, curated tier selector, optional custom recipe override, **Poor-Proof** toggle, strictly gated **Copy Macro 1 / 2 / 3 / Copy All** buttons (disabled with reason tooltip when gated), and an explicit **Manual Step Simulator** sandbox with `Simulate Next Step` / `Undo` / `Reset Sim`.
- **Windows (`windows/src/win32_ui.rs`):** Native Control Panel card wired directly into `aether_proxy::crafting` (`curated_presets`, `solve_optimal_macro`) with `<` / `>` curated real recipe picker, `Poor-Proof: ON/OFF` toggle, `Solve Craft`, and strictly gated `Macro 1 / Macro 2 / Macro 3` clipboard copy buttons showing `macro_disabled_reason` when export is disabled.

---

## 5. Verification Matrix (`proxy/src/crafting.rs` Unit Tests)
1. `exact_teamcraft_hq_table_values` — Verifies exact `HQ_TABLE` values at key indices (`0, 50, 70, 80, 90, 99, 100`).
2. `golden_master_xi_and_xiii_real_recipes_hit_100_hq` — Solves real Master XI (`rlvl 710`) and Master XIII (`rlvl 740`) recipes from `raphael-data` and asserts `completed == true`, `hq_chance == 100`, non-empty valid `/ac` macros, and zero condition-gated actions.
3. `macro_export_strictly_gated_on_expert_recipes` — Verifies Expert recipes return `macros.is_empty()` and `macro_disabled_reason.is_some()`.
4. `validation_rejects_overflow_and_invalid_inputs` — Verifies invalid levels, overflow stats, and unknown recipe IDs fail cleanly with `Err(...)`.
5. `macro_splitter_supports_3_plus_macros` — Verifies 30-step rotations cleanly split into 3 15-line macros (`14 + 14 + 2` actions + `/echo` chimes).
