//! Optimal FFXIV 7.x Crafting Planner, Macro Generator & Manual Step Simulator
//! powered by Apache-2.0 `raphael-sim`, `raphael-solver`, and `raphael-data`
//! (see repository `NOTICE` file for attribution).
//!
//! 100% read-only: zero game hooks, zero memory injection, zero input automation.

use raphael_data::{
    action_name, find_recipes, get_game_settings, get_item_name, get_job_name, get_raw_item_name,
    Consumable, CrafterStats as RaphaelStats, CustomRecipeOverrides, Locale, Recipe, RecipeFilters,
    RecipeSearchQuery, MEALS, POTIONS, RECIPES, RLVLS,
};
use raphael_sim::{Action, Condition, Settings, SimulationState};
use raphael_solver::{AtomicFlag, MacroSolver, SolverException, SolverSettings};
use serde::{Deserialize, Serialize};
use std::time::{Duration, Instant};

/// Exact FFXIV HQ probability lookup table (0%..=100% quality ratio),
/// matching `ffxiv-teamcraft/simulator/src/model/tables.ts` (`HQ_TABLE`).
pub const HQ_TABLE: [u8; 101] = [
    1, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 7, 7, 7, 7, 8, 8, 8,
    9, 9, 9, 10, 10, 10, 11, 11, 11, 12, 12, 12, 13, 13, 13, 14, 14, 14, 15, 15, 15, 16, 16, 17,
    17, 17, 18, 18, 18, 19, 19, 20, 20, 21, 22, 23, 24, 26, 28, 31, 34, 38, 42, 47, 52, 58, 64, 68,
    71, 74, 76, 78, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 94, 96, 98, 100,
];

pub fn hq_chance_pct(quality: u32, max_quality: u32) -> u8 {
    if max_quality == 0 {
        return 100;
    }
    let pct = ((quality.min(max_quality) as u64) * 100 / (max_quality as u64)) as usize;
    HQ_TABLE[pct.min(100)]
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum SimCondition {
    Normal,
    Good,
    Excellent,
    Poor,
}

impl Default for SimCondition {
    fn default() -> Self {
        Self::Normal
    }
}

impl From<SimCondition> for Condition {
    fn from(c: SimCondition) -> Self {
        match c {
            SimCondition::Normal => Condition::Normal,
            SimCondition::Good => Condition::Good,
            SimCondition::Excellent => Condition::Excellent,
            SimCondition::Poor => Condition::Poor,
        }
    }
}

impl SimCondition {
    pub fn next_deterministic(self) -> Self {
        match self {
            SimCondition::Excellent => SimCondition::Poor,
            _ => SimCondition::Normal,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CrafterStatsInput {
    #[serde(default = "default_level")]
    pub level: u8,
    pub craftsmanship: u16,
    pub control: u16,
    pub cp: u16,
    #[serde(default = "default_true")]
    pub manipulation: bool,
    #[serde(default)]
    pub heart_and_soul: bool,
    #[serde(default)]
    pub quick_innovation: bool,
}

fn default_level() -> u8 {
    100
}
fn default_true() -> bool {
    true
}

impl Default for CrafterStatsInput {
    fn default() -> Self {
        Self {
            level: 100,
            craftsmanship: 5400,
            control: 5100,
            cp: 710,
            manipulation: true,
            heart_and_soul: false,
            quick_innovation: false,
        }
    }
}

impl CrafterStatsInput {
    pub fn validate(&self) -> Result<(), String> {
        if self.level < 1 || self.level > 100 {
            return Err("Crafter level must be between 1 and 100.".into());
        }
        if self.craftsmanship < 1 || self.craftsmanship > 20_000 {
            return Err("Craftsmanship must be between 1 and 20,000.".into());
        }
        if self.control > 20_000 {
            return Err("Control must be between 0 and 20,000.".into());
        }
        if self.cp < 100 || self.cp > 2_000 {
            return Err("CP must be between 100 and 2,000.".into());
        }
        Ok(())
    }

    pub fn to_raphael(&self) -> RaphaelStats {
        RaphaelStats {
            craftsmanship: self.craftsmanship,
            control: self.control,
            cp: self.cp,
            level: self.level,
            manipulation: self.manipulation,
            heart_and_soul: self.heart_and_soul,
            quick_innovation: self.quick_innovation,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RecipeSummary {
    pub recipe_id: u32,
    pub item_id: u32,
    pub name: String,
    pub job: String,
    pub rlvl: u16,
    pub job_level: u8,
    pub difficulty: u16,
    pub quality: u16,
    pub durability: u16,
    pub is_expert: bool,
    pub req_craftsmanship: u16,
    pub req_control: u16,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ConsumableSummary {
    pub item_id: u32,
    pub hq: bool,
    pub name: String,
    pub item_level: u32,
    pub craft_rel: u16,
    pub craft_max: u16,
    pub control_rel: u16,
    pub control_max: u16,
    pub cp_rel: u16,
    pub cp_max: u16,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ConsumablesCatalog {
    pub meals: Vec<ConsumableSummary>,
    pub potions: Vec<ConsumableSummary>,
}

fn summarize_recipe(recipe_id: u32, r: &Recipe) -> Option<RecipeSummary> {
    let rlvl = RLVLS.get(r.recipe_level as usize)?;
    let name = get_raw_item_name(r.item_id, Locale::EN)?.to_string();
    let job = get_job_name(r.job_id, Locale::EN).to_string();
    let difficulty = (rlvl.max_progress * r.progress_factor / 100) as u16;
    let quality = (rlvl.max_quality * r.quality_factor / 100) as u16;
    let durability = rlvl.max_durability * r.durability_factor / 100;
    Some(RecipeSummary {
        recipe_id,
        item_id: r.item_id,
        name,
        job,
        rlvl: r.recipe_level,
        job_level: rlvl.job_level,
        difficulty,
        quality,
        durability,
        is_expert: r.is_expert,
        req_craftsmanship: r.req_craftsmanship,
        req_control: r.req_control,
    })
}

/// Returns curated real in-game recipes directly from the pinned `raphael-data` database
/// spanning ARR → Dawntrail 7.5 (zero hand-entered approximate numbers).
pub fn curated_presets() -> Vec<RecipeSummary> {
    // Pick representative real recipes across key tiers directly from RECIPES
    let targets: &[(u16, bool, Option<u16>)] = &[
        (770, false, Some(70)), // DT 7.4/7.5 Master XIV 3★ (70 dur)
        (740, false, Some(70)), // DT 7.2 Master XIII 2★ (70 dur)
        (740, false, Some(35)), // DT 7.2 Master XIII sub-mat (35 dur)
        (720, false, Some(70)), // DT 7.1 Master XII (70 dur)
        (710, false, Some(70)), // DT 7.05 Master XI 1★ (70 dur)
        (690, false, Some(80)), // DT 7.0 Lv 100 Normal (80 dur)
        (690, false, Some(40)), // DT 7.0 Lv 100 sub-mat (40 dur)
        (750, true, None),      // Dawntrail Expert
        (670, false, Some(80)), // DT Leveling Lv 96
        (640, false, Some(70)), // Endwalker Lv 90 Master
        (430, false, Some(80)), // Shadowbringers Lv 80
        (50, false, None),      // ARR Lv 50
    ];

    let mut out = Vec::new();
    for &(rlvl, expert, dur_opt) in targets {
        let matches = |r: &&Recipe, exact_factors: bool| -> bool {
            if r.recipe_level != rlvl || r.is_expert != expert || r.max_level_scaling != 0 {
                return false;
            }
            if exact_factors && (r.progress_factor != 100 || r.quality_factor != 100) {
                return false;
            }
            if let Some(d) = dur_opt {
                if let Some(rl) = RLVLS.get(r.recipe_level as usize) {
                    if rl.max_durability * r.durability_factor / 100 != d {
                        return false;
                    }
                }
            }
            get_raw_item_name(r.item_id, Locale::EN).is_some()
        };
        let found = RECIPES
            .entries()
            .find(|(_, r)| matches(r, true))
            .or_else(|| RECIPES.entries().find(|(_, r)| matches(r, false)));
        if let Some((rid, rec)) = found {
            if let Some(sum) = summarize_recipe(rid, rec) {
                out.push(sum);
            }
        }
    }
    out
}

/// Fuzzy-searches the full pinned `raphael-data` recipe database (ARR Lv 1 → Dawntrail 7.5).
pub fn search_recipes(query: &str, limit: usize) -> Vec<RecipeSummary> {
    let q = query.trim();
    if q.is_empty() {
        return curated_presets();
    }
    let lim = limit.clamp(1, 50);
    find_recipes(RecipeSearchQuery {
        text: q,
        locale: Locale::EN,
        filters: RecipeFilters::default(),
    })
    .filter_map(|(rid, rec)| summarize_recipe(rid, rec))
    .take(lim)
    .collect()
}

/// Returns top HQ crafting meals and potions/tisanes directly from `raphael-data`.
pub fn list_consumables() -> ConsumablesCatalog {
    let mut meals: Vec<ConsumableSummary> = MEALS
        .iter()
        .filter(|m| m.hq)
        .filter_map(|m| {
            let name = get_item_name(m.item_id, m.hq, Locale::EN)?;
            Some(ConsumableSummary {
                item_id: m.item_id,
                hq: m.hq,
                name,
                item_level: m.item_level,
                craft_rel: m.craft_rel,
                craft_max: m.craft_max,
                control_rel: m.control_rel,
                control_max: m.control_max,
                cp_rel: m.cp_rel,
                cp_max: m.cp_max,
            })
        })
        .collect();
    meals.sort_by(|a, b| b.item_level.cmp(&a.item_level));
    meals.truncate(25);

    let mut potions: Vec<ConsumableSummary> = POTIONS
        .iter()
        .filter(|p| p.hq)
        .filter_map(|p| {
            let name = get_item_name(p.item_id, p.hq, Locale::EN)?;
            Some(ConsumableSummary {
                item_id: p.item_id,
                hq: p.hq,
                name,
                item_level: p.item_level,
                craft_rel: p.craft_rel,
                craft_max: p.craft_max,
                control_rel: p.control_rel,
                control_max: p.control_max,
                cp_rel: p.cp_rel,
                cp_max: p.cp_max,
            })
        })
        .collect();
    potions.sort_by(|a, b| b.item_level.cmp(&a.item_level));
    potions.truncate(20);

    ConsumablesCatalog { meals, potions }
}

fn lookup_consumable(list: &[Consumable], id: Option<u32>, hq: bool) -> Option<Consumable> {
    let item_id = id?;
    list.iter()
        .find(|c| c.item_id == item_id && c.hq == hq)
        .or_else(|| list.iter().find(|c| c.item_id == item_id))
        .copied()
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CustomRecipeInput {
    pub rlvl: u16,
    pub difficulty: u16,
    pub quality: u16,
    pub durability: u16,
    #[serde(default)]
    pub is_expert: bool,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SolveRequest {
    pub stats: CrafterStatsInput,
    /// Real in-game recipe ID from `/craft/presets` or `/craft/search`.
    #[serde(default)]
    pub recipe_id: Option<u32>,
    /// Optional custom recipe override (used when `recipe_id` is omitted).
    #[serde(default)]
    pub custom_recipe: Option<CustomRecipeInput>,
    #[serde(default)]
    pub food_item_id: Option<u32>,
    #[serde(default = "default_true")]
    pub food_hq: bool,
    #[serde(default)]
    pub potion_item_id: Option<u32>,
    #[serde(default = "default_true")]
    pub potion_hq: bool,
    #[serde(default)]
    pub initial_quality: u16,
    /// Ensure 100% reliability even under worst-case Poor procs.
    #[serde(default)]
    pub adversarial: bool,
    #[serde(default = "default_true")]
    pub backload_progress: bool,
    /// Timeout in milliseconds (clamped to 1000..=20000 ms, default 10000 ms).
    #[serde(default = "default_timeout_ms")]
    pub timeout_ms: u64,
}

fn default_timeout_ms() -> u64 {
    10_000
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SolvedStep {
    pub step_num: usize,
    pub action: String,
    pub action_name: String,
    pub wait_secs: u8,
    pub progress: u16,
    pub quality: u16,
    pub durability: u16,
    pub cp: u16,
    pub inner_quiet: u8,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SolveResponse {
    pub ok: bool,
    pub error: Option<String>,
    pub recipe_name: String,
    pub is_expert: bool,
    pub completed: bool,
    pub hq_chance: u8,
    pub final_progress: u16,
    pub max_progress: u16,
    pub final_quality: u16,
    pub max_quality: u16,
    pub remaining_cp: u16,
    pub remaining_durability: u16,
    pub total_steps: usize,
    pub total_wait_secs: u32,
    pub solve_ms: u64,
    pub base_progress: u16,
    pub base_quality: u16,
    pub effective_craftsmanship: u16,
    pub effective_control: u16,
    pub effective_cp: u16,
    pub steps: Vec<SolvedStep>,
    /// Populated ONLY when completed, non-Expert, fresh Normal solve, and all actions are
    /// condition-independent (strict macro safety gate).
    pub macros: Vec<String>,
    pub macro_disabled_reason: Option<String>,
}

/// Manual step-by-step simulation request using exact `raphael-sim` transitions.
#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SimulateRequest {
    pub stats: CrafterStatsInput,
    #[serde(default)]
    pub recipe_id: Option<u32>,
    #[serde(default)]
    pub custom_recipe: Option<CustomRecipeInput>,
    #[serde(default)]
    pub food_item_id: Option<u32>,
    #[serde(default = "default_true")]
    pub food_hq: bool,
    #[serde(default)]
    pub potion_item_id: Option<u32>,
    #[serde(default = "default_true")]
    pub potion_hq: bool,
    #[serde(default)]
    pub initial_quality: u16,
    /// Sequence of `(action_id_string, condition)` steps already executed by the user.
    pub history: Vec<SimHistoryEntry>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SimHistoryEntry {
    pub action: String,
    #[serde(default)]
    pub condition: SimCondition,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SimulateResponse {
    pub ok: bool,
    pub error: Option<String>,
    pub completed: bool,
    pub failed: bool,
    pub hq_chance: u8,
    pub progress: u16,
    pub max_progress: u16,
    pub quality: u16,
    pub max_quality: u16,
    pub durability: u16,
    pub max_durability: u16,
    pub cp: u16,
    pub max_cp: u16,
    pub inner_quiet: u8,
    pub next_deterministic_condition: SimCondition,
    pub steps: Vec<SolvedStep>,
}

fn is_condition_gated_action(a: Action) -> bool {
    matches!(
        a,
        Action::PreciseTouch | Action::IntensiveSynthesis | Action::TricksOfTheTrade
    )
}

/// Formats a condition-independent action sequence into standard FFXIV 15-line `/ac` macros
/// (14 actions + 1 `/echo` line per macro, supporting arbitrary macro counts).
pub fn format_ffxiv_macros(actions: &[Action]) -> Vec<String> {
    if actions.is_empty() {
        return Vec::new();
    }
    const MAX_ACTIONS_PER_MACRO: usize = 14;
    let chunks: Vec<&[Action]> = actions.chunks(MAX_ACTIONS_PER_MACRO).collect();
    let total = chunks.len();
    chunks
        .into_iter()
        .enumerate()
        .map(|(idx, chunk)| {
            let mut lines: Vec<String> = chunk
                .iter()
                .map(|&a| {
                    format!(
                        "/ac \"{}\" <wait.{}>",
                        action_name(a, Locale::EN),
                        a.time_cost()
                    )
                })
                .collect();
            if idx + 1 < total {
                lines.push(format!(
                    "/echo Craft Part {}/{} complete — run next macro! <se.6>",
                    idx + 1,
                    total
                ));
            } else {
                lines.push("/echo Craft complete! <se.6>".to_string());
            }
            lines.join("\n")
        })
        .collect()
}

fn parse_action_name(s: &str) -> Option<Action> {
    let trimmed = s.trim();
    for a in [
        Action::BasicSynthesis,
        Action::BasicTouch,
        Action::MasterMend,
        Action::Observe,
        Action::TricksOfTheTrade,
        Action::WasteNot,
        Action::Veneration,
        Action::StandardTouch,
        Action::GreatStrides,
        Action::Innovation,
        Action::WasteNot2,
        Action::ByregotsBlessing,
        Action::PreciseTouch,
        Action::MuscleMemory,
        Action::CarefulSynthesis,
        Action::Manipulation,
        Action::PrudentTouch,
        Action::AdvancedTouch,
        Action::Reflect,
        Action::PreparatoryTouch,
        Action::Groundwork,
        Action::DelicateSynthesis,
        Action::IntensiveSynthesis,
        Action::HeartAndSoul,
        Action::PrudentSynthesis,
        Action::TrainedFinesse,
        Action::RefinedTouch,
        Action::ImmaculateMend,
        Action::TrainedPerfection,
        Action::TrainedEye,
        Action::QuickInnovation,
        Action::StellarSteadyHand,
        Action::RapidSynthesis,
        Action::HastyTouch,
        Action::DaringTouch,
    ] {
        if format!("{a:?}").eq_ignore_ascii_case(trimmed)
            || action_name(a, Locale::EN).eq_ignore_ascii_case(trimmed)
        {
            return Some(a);
        }
    }
    None
}

fn resolve_recipe_and_settings(
    stats: &CrafterStatsInput,
    recipe_id: Option<u32>,
    custom_recipe: Option<&CustomRecipeInput>,
    food_id: Option<u32>,
    food_hq: bool,
    potion_id: Option<u32>,
    potion_hq: bool,
) -> Result<(String, bool, Settings, u16, u16, u16), String> {
    stats.validate()?;
    let food = lookup_consumable(MEALS, food_id, food_hq);
    let potion = lookup_consumable(POTIONS, potion_id, potion_hq);

    let (recipe_name, recipe, custom_overrides) = if let Some(rid) = recipe_id {
        let Some(&rec) = RECIPES.get(rid) else {
            return Err(format!("Unknown recipe ID: {rid}"));
        };
        let name = get_raw_item_name(rec.item_id, Locale::EN)
            .unwrap_or("Recipe")
            .to_string();
        (name, rec, None)
    } else if let Some(custom) = custom_recipe {
        if (custom.rlvl as usize) >= RLVLS.len() || custom.rlvl == 0 {
            return Err(format!(
                "Custom rlvl must be between 1 and {}.",
                RLVLS.len() - 1
            ));
        }
        if custom.difficulty == 0 || custom.difficulty > 30_000 {
            return Err("Custom difficulty must be between 1 and 30,000.".into());
        }
        if custom.quality > 50_000 {
            return Err("Custom quality must be <= 50,000.".into());
        }
        if custom.durability < 10 || custom.durability > 120 {
            return Err("Custom durability must be between 10 and 120.".into());
        }
        let rec = Recipe {
            job_id: 0,
            item_id: 0,
            max_level_scaling: 0,
            recipe_level: custom.rlvl,
            progress_factor: 100,
            quality_factor: 100,
            durability_factor: 100,
            material_factor: 0,
            ingredients: Default::default(),
            is_expert: custom.is_expert,
            req_craftsmanship: 0,
            req_control: 0,
        };
        let ov = CustomRecipeOverrides {
            max_progress_override: custom.difficulty,
            max_quality_override: custom.quality,
            max_durability_override: custom.durability,
            base_progress_override: None,
            base_quality_override: None,
        };
        (format!("Custom Recipe (rlvl {})", custom.rlvl), rec, Some(ov))
    } else {
        return Err("Provide either `recipeId` or `customRecipe`.".into());
    };

    let r_stats = stats.to_raphael();
    let eff_craft =
        r_stats.craftsmanship + raphael_data::craftsmanship_bonus(r_stats.craftsmanship, &[food, potion]);
    let eff_ctrl =
        r_stats.control + raphael_data::control_bonus(r_stats.control, &[food, potion]);
    let eff_cp = r_stats.cp + raphael_data::cp_bonus(r_stats.cp, &[food, potion]);

    let settings = get_game_settings(recipe, custom_overrides, r_stats, food, potion);
    Ok((
        recipe_name,
        recipe.is_expert,
        settings,
        eff_craft,
        eff_ctrl,
        eff_cp,
    ))
}

/// Runs the provably optimal `raphael-solver` (`MacroSolver`) with a hard `AtomicFlag` timeout.
pub fn solve_optimal_macro(req: &SolveRequest) -> Result<SolveResponse, String> {
    let t0 = Instant::now();
    let (recipe_name, is_expert, mut settings, eff_craft, eff_ctrl, eff_cp) =
        resolve_recipe_and_settings(
            &req.stats,
            req.recipe_id,
            req.custom_recipe.as_ref(),
            req.food_item_id,
            req.food_hq,
            req.potion_item_id,
            req.potion_hq,
        )?;

    let full_max_quality = settings.max_quality;
    let init_qual = req.initial_quality.min(full_max_quality);
    settings.adversarial = req.adversarial;
    settings.backload_progress = req.backload_progress;
    settings.max_quality = full_max_quality.saturating_sub(init_qual);

    let timeout_ms = req.timeout_ms.clamp(1_000, 20_000);
    let interrupt = AtomicFlag::new();
    let cancel_flag = interrupt.clone();
    let timer_done = AtomicFlag::new();
    let timer_done_bg = timer_done.clone();

    std::thread::spawn(move || {
        let deadline = Instant::now() + Duration::from_millis(timeout_ms);
        while Instant::now() < deadline {
            if timer_done_bg.is_set() {
                return;
            }
            std::thread::sleep(Duration::from_millis(50));
        }
        if !timer_done_bg.is_set() {
            cancel_flag.set();
        }
    });

    let solver_settings = SolverSettings {
        simulator_settings: settings,
        allow_non_max_quality_solutions: true,
    };
    let mut solver = MacroSolver::new(
        solver_settings,
        Box::new(|_| {}),
        Box::new(|_| {}),
        interrupt.clone(),
    );

    let solve_res = solver.solve();
    timer_done.set();

    let solve_ms = t0.elapsed().as_millis() as u64;
    let actions = match solve_res {
        Ok(acts) => acts,
        Err(SolverException::Interrupted) => {
            return Ok(SolveResponse {
                ok: false,
                error: Some(format!(
                    "Solver timed out after {timeout_ms} ms — try higher stats, food/tea, or disabling Adversarial mode."
                )),
                recipe_name,
                is_expert,
                completed: false,
                hq_chance: hq_chance_pct(u32::from(init_qual), u32::from(full_max_quality)),
                final_progress: 0,
                max_progress: settings.max_progress,
                final_quality: init_qual,
                max_quality: full_max_quality,
                remaining_cp: settings.max_cp,
                remaining_durability: settings.max_durability,
                total_steps: 0,
                total_wait_secs: 0,
                solve_ms,
                base_progress: settings.base_progress,
                base_quality: settings.base_quality,
                effective_craftsmanship: eff_craft,
                effective_control: eff_ctrl,
                effective_cp: eff_cp,
                steps: Vec::new(),
                macros: Vec::new(),
                macro_disabled_reason: Some("Solver timed out before finding a solution.".into()),
            });
        }
        Err(SolverException::NoSolution) => {
            return Ok(SolveResponse {
                ok: false,
                error: Some("No completing rotation found for these stats and recipe.".into()),
                recipe_name,
                is_expert,
                completed: false,
                hq_chance: hq_chance_pct(u32::from(init_qual), u32::from(full_max_quality)),
                final_progress: 0,
                max_progress: settings.max_progress,
                final_quality: init_qual,
                max_quality: full_max_quality,
                remaining_cp: settings.max_cp,
                remaining_durability: settings.max_durability,
                total_steps: 0,
                total_wait_secs: 0,
                solve_ms,
                base_progress: settings.base_progress,
                base_quality: settings.base_quality,
                effective_craftsmanship: eff_craft,
                effective_control: eff_ctrl,
                effective_cp: eff_cp,
                steps: Vec::new(),
                macros: Vec::new(),
                macro_disabled_reason: Some("Stats are insufficient to complete Progress.".into()),
            });
        }
        Err(e) => {
            return Err(format!("Solver error: {e:?}"));
        }
    };

    // Simulate step-by-step using `raphael_sim` (non-adversarial Normal trace for UI readout)
    let mut sim_settings = settings;
    sim_settings.adversarial = false;
    let mut cur = SimulationState::new(&sim_settings);
    let mut steps = Vec::with_capacity(actions.len());
    let mut total_wait: u32 = 0;

    for (i, &act) in actions.iter().enumerate() {
        cur = cur
            .use_action(act, Condition::Normal, &sim_settings)
            .map_err(|e| format!("Simulation error on step {}: {e:?}", i + 1))?;
        let w = act.time_cost();
        total_wait += u32::from(w);
        steps.push(SolvedStep {
            step_num: i + 1,
            action: format!("{act:?}"),
            action_name: action_name(act, Locale::EN).to_string(),
            wait_secs: w,
            progress: cur.progress.min(settings.max_progress),
            quality: cur.quality.saturating_add(init_qual).min(full_max_quality),
            durability: cur.durability,
            cp: cur.cp,
            inner_quiet: cur.effects.inner_quiet(),
        });
    }

    let completed = cur.progress >= settings.max_progress;
    let final_quality = cur.quality.saturating_add(init_qual).min(full_max_quality);
    let has_cond_gated = actions.iter().any(|&a| is_condition_gated_action(a));

    let (macros, macro_disabled_reason) = if !completed {
        (
            Vec::new(),
            Some("Macro export disabled: rotation does not complete Progress.".into()),
        )
    } else if is_expert {
        (
            Vec::new(),
            Some("Macro export disabled: Expert recipes require dynamic condition reaction.".into()),
        )
    } else if has_cond_gated {
        (
            Vec::new(),
            Some("Macro export disabled: contains condition-gated actions.".into()),
        )
    } else {
        (format_ffxiv_macros(&actions), None)
    };

    Ok(SolveResponse {
        ok: true,
        error: None,
        recipe_name,
        is_expert,
        completed,
        hq_chance: hq_chance_pct(u32::from(final_quality), u32::from(full_max_quality)),
        final_progress: cur.progress.min(settings.max_progress),
        max_progress: settings.max_progress,
        final_quality,
        max_quality: full_max_quality,
        remaining_cp: cur.cp,
        remaining_durability: cur.durability,
        total_steps: steps.len(),
        total_wait_secs: total_wait,
        solve_ms,
        base_progress: settings.base_progress,
        base_quality: settings.base_quality,
        effective_craftsmanship: eff_craft,
        effective_control: eff_ctrl,
        effective_cp: eff_cp,
        steps,
        macros,
        macro_disabled_reason,
    })
}

/// Simulates a user-supplied sequence of `(action, condition)` steps cleanly via `raphael-sim`.
pub fn simulate_history(req: &SimulateRequest) -> Result<SimulateResponse, String> {
    if req.history.len() > 60 {
        return Err("History cannot exceed 60 steps.".into());
    }
    let (_name, _is_expert, settings, _, _, _) = resolve_recipe_and_settings(
        &req.stats,
        req.recipe_id,
        req.custom_recipe.as_ref(),
        req.food_item_id,
        req.food_hq,
        req.potion_item_id,
        req.potion_hq,
    )?;

    let init_qual = req.initial_quality.min(settings.max_quality);
    let mut cur = SimulationState::new(&settings);
    let mut steps = Vec::with_capacity(req.history.len());
    let mut last_cond = SimCondition::Normal;

    for (idx, item) in req.history.iter().enumerate() {
        let Some(act) = parse_action_name(&item.action) else {
            return Ok(SimulateResponse {
                ok: false,
                error: Some(format!("Unknown action '{}' at step {}", item.action, idx + 1)),
                completed: cur.progress >= settings.max_progress,
                failed: cur.durability == 0 && cur.progress < settings.max_progress,
                hq_chance: hq_chance_pct(
                    u32::from(cur.quality.saturating_add(init_qual).min(settings.max_quality)),
                    u32::from(settings.max_quality),
                ),
                progress: cur.progress.min(settings.max_progress),
                max_progress: settings.max_progress,
                quality: cur.quality.saturating_add(init_qual).min(settings.max_quality),
                max_quality: settings.max_quality,
                durability: cur.durability,
                max_durability: settings.max_durability,
                cp: cur.cp,
                max_cp: settings.max_cp,
                inner_quiet: cur.effects.inner_quiet(),
                next_deterministic_condition: last_cond.next_deterministic(),
                steps,
            });
        };
        last_cond = item.condition;
        match cur.use_action(act, item.condition.into(), &settings) {
            Ok(nxt) => {
                cur = nxt;
                steps.push(SolvedStep {
                    step_num: idx + 1,
                    action: format!("{act:?}"),
                    action_name: action_name(act, Locale::EN).to_string(),
                    wait_secs: act.time_cost(),
                    progress: cur.progress.min(settings.max_progress),
                    quality: cur.quality.saturating_add(init_qual).min(settings.max_quality),
                    durability: cur.durability,
                    cp: cur.cp,
                    inner_quiet: cur.effects.inner_quiet(),
                });
            }
            Err(err) => {
                return Ok(SimulateResponse {
                    ok: false,
                    error: Some(format!(
                        "Step {} ({}) invalid: {:?}",
                        idx + 1,
                        action_name(act, Locale::EN),
                        err
                    )),
                    completed: cur.progress >= settings.max_progress,
                    failed: cur.durability == 0 && cur.progress < settings.max_progress,
                    hq_chance: hq_chance_pct(
                        u32::from(cur.quality.saturating_add(init_qual).min(settings.max_quality)),
                        u32::from(settings.max_quality),
                    ),
                    progress: cur.progress.min(settings.max_progress),
                    max_progress: settings.max_progress,
                    quality: cur.quality.saturating_add(init_qual).min(settings.max_quality),
                    max_quality: settings.max_quality,
                    durability: cur.durability,
                    max_durability: settings.max_durability,
                    cp: cur.cp,
                    max_cp: settings.max_cp,
                    inner_quiet: cur.effects.inner_quiet(),
                    next_deterministic_condition: last_cond.next_deterministic(),
                    steps,
                });
            }
        }
    }

    let final_q = cur.quality.saturating_add(init_qual).min(settings.max_quality);
    Ok(SimulateResponse {
        ok: true,
        error: None,
        completed: cur.progress >= settings.max_progress,
        failed: cur.durability == 0 && cur.progress < settings.max_progress,
        hq_chance: hq_chance_pct(u32::from(final_q), u32::from(settings.max_quality)),
        progress: cur.progress.min(settings.max_progress),
        max_progress: settings.max_progress,
        quality: final_q,
        max_quality: settings.max_quality,
        durability: cur.durability,
        max_durability: settings.max_durability,
        cp: cur.cp,
        max_cp: settings.max_cp,
        inner_quiet: cur.effects.inner_quiet(),
        next_deterministic_condition: last_cond.next_deterministic(),
        steps,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn exact_teamcraft_hq_table_values() {
        assert_eq!(hq_chance_pct(0, 10000), 1);
        assert_eq!(hq_chance_pct(5000, 10000), 15);
        assert_eq!(hq_chance_pct(7000, 10000), 28);
        assert_eq!(hq_chance_pct(8000, 10000), 71);
        assert_eq!(hq_chance_pct(9000, 10000), 86);
        assert_eq!(hq_chance_pct(9900, 10000), 98);
        assert_eq!(hq_chance_pct(10000, 10000), 100);
    }

    #[test]
    fn golden_master_xi_and_xiii_real_recipes_hit_100_hq() {
        let presets = curated_presets();
        assert!(presets.len() >= 8);
        let cons = list_consumables();
        let meal = cons
            .meals
            .iter()
            .find(|m| m.cp_max >= 80 && m.control_max >= 80)
            .expect("top Control+CP HQ meal present in raphael-data");
        let potion = cons
            .potions
            .iter()
            .find(|p| p.cp_max >= 20)
            .expect("top CP HQ tisane present in raphael-data");

        let stats = CrafterStatsInput {
            level: 100,
            craftsmanship: 5400,
            control: 5100,
            cp: 650,
            manipulation: true,
            heart_and_soul: false,
            quick_innovation: false,
        };

        // 1. Real DT 7.0 Lv100 Normal (rlvl 690, 80 dur) -> 100% HQ with zero consumables
        let n690 = presets.iter().find(|p| p.rlvl == 690 && p.durability == 80).unwrap();
        let r690 = solve_optimal_macro(&SolveRequest {
            stats: stats.clone(),
            recipe_id: Some(n690.recipe_id),
            custom_recipe: None,
            food_item_id: None,
            food_hq: true,
            potion_item_id: None,
            potion_hq: true,
            initial_quality: 0,
            adversarial: false,
            backload_progress: true,
            timeout_ms: 10_000,
        })
        .unwrap();
        assert!(r690.ok && r690.completed, "DT Lv100 Normal must complete");
        assert_eq!(r690.hq_chance, 100, "DT Lv100 Normal must hit 100% HQ");
        assert!(!r690.macros.is_empty());

        // 2. Real DT 7.05 Master XI (rlvl 710, 70 dur) with HQ Meal + HQ Tisane -> 100% HQ
        let m11 = presets.iter().find(|p| p.rlvl == 710 && p.durability == 70).unwrap();
        let r11 = solve_optimal_macro(&SolveRequest {
            stats: stats.clone(),
            recipe_id: Some(m11.recipe_id),
            custom_recipe: None,
            food_item_id: Some(meal.item_id),
            food_hq: true,
            potion_item_id: Some(potion.item_id),
            potion_hq: true,
            initial_quality: 0,
            adversarial: false,
            backload_progress: true,
            timeout_ms: 15_000,
        })
        .unwrap();
        assert!(r11.ok && r11.completed, "Master XI must complete (err: {:?})", r11.error);
        assert_eq!(r11.hq_chance, 100, "Master XI with HQ food+tea must hit 100% HQ (got {})", r11.hq_chance);
        assert!(r11.effective_cp > stats.cp, "Food+tea must boost effective CP");
        assert!(!r11.macros.is_empty());
        assert!(r11.macros.iter().all(|m| m.lines().count() <= 15));

        // 3. Real DT 7.2 Master XIII (rlvl 740, 70 dur) with HQ Meal + HQ Tisane + HQ pre-crafts -> 100% HQ
        let m13 = presets.iter().find(|p| p.rlvl == 740 && p.durability == 70).unwrap();
        let r13 = solve_optimal_macro(&SolveRequest {
            stats,
            recipe_id: Some(m13.recipe_id),
            custom_recipe: None,
            food_item_id: Some(meal.item_id),
            food_hq: true,
            potion_item_id: Some(potion.item_id),
            potion_hq: true,
            initial_quality: 4_000,
            adversarial: false,
            backload_progress: true,
            timeout_ms: 15_000,
        })
        .unwrap();
        assert!(r13.ok && r13.completed, "Master XIII must complete (err: {:?})", r13.error);
        assert_eq!(r13.hq_chance, 100, "Master XIII with HQ food+tea+pre-crafts must hit 100% HQ (got {})", r13.hq_chance);
        assert!(!r13.macros.is_empty());
    }

    #[test]
    fn macro_export_strictly_gated_on_expert_recipes() {
        let stats = CrafterStatsInput::default();
        let res = solve_optimal_macro(&SolveRequest {
            stats,
            recipe_id: None,
            custom_recipe: Some(CustomRecipeInput {
                rlvl: 690,
                difficulty: 6600,
                quality: 12000,
                durability: 60,
                is_expert: true,
            }),
            food_item_id: None,
            food_hq: true,
            potion_item_id: None,
            potion_hq: true,
            initial_quality: 0,
            adversarial: false,
            backload_progress: false,
            timeout_ms: 8_000,
        })
        .unwrap();
        assert!(res.completed);
        assert!(res.macros.is_empty(), "Expert recipes MUST NOT export static macros");
        assert!(res.macro_disabled_reason.is_some());
    }

    #[test]
    fn validation_rejects_overflow_and_invalid_inputs() {
        let mut bad = CrafterStatsInput::default();
        bad.level = 0;
        assert!(bad.validate().is_err());
        bad.level = 100;
        bad.cp = 50;
        assert!(bad.validate().is_err());
    }

    #[test]
    fn macro_splitter_supports_3_plus_macros() {
        let actions = vec![Action::BasicTouch; 30];
        let macros = format_ffxiv_macros(&actions);
        assert_eq!(macros.len(), 3);
        assert_eq!(macros[0].lines().count(), 15);
        assert_eq!(macros[1].lines().count(), 15);
        assert_eq!(macros[2].lines().count(), 3);
    }
}
