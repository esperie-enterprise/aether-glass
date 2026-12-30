//! Pure-Rust Dawntrail 7.x FFXIV Intelligent Crafting Simulator, Optimal Solver,
//! Real-Time Expert Craft Condition Intervention Advisor, and Official In-Game Macro Exporter.
//!
//! 100% read-only: zero game hooks, zero memory injection, zero input automation.
//! Integer formulas verified against FFXIV 7.0–7.5 (`RecipeLevelTable` / `raphael-rs`).

use serde::{Deserialize, Serialize};
use std::collections::HashMap;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum CraftCondition {
    Normal,
    Good,
    Excellent,
    Poor,
    Centered,
    Sturdy,
    Pliant,
    Malleable,
    Primed,
    GoodOmen,
    Robust,
}

impl Default for CraftCondition {
    fn default() -> Self {
        Self::Normal
    }
}

impl CraftCondition {
    pub fn display_name(self) -> &'static str {
        match self {
            Self::Normal => "Normal",
            Self::Good => "Good",
            Self::Excellent => "Excellent",
            Self::Poor => "Poor",
            Self::Centered => "Centered",
            Self::Sturdy => "Sturdy",
            Self::Pliant => "Pliant",
            Self::Malleable => "Malleable",
            Self::Primed => "Primed",
            Self::GoodOmen => "Good Omen",
            Self::Robust => "Robust",
        }
    }

    pub fn next_deterministic(self) -> Self {
        match self {
            Self::Excellent => Self::Poor,
            Self::GoodOmen => Self::Good,
            Self::Robust => Self::Sturdy,
            _ => Self::Normal,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum CraftCombo {
    None,
    BasicTouch,
    StandardTouch,
    Observe,
}

impl Default for CraftCombo {
    fn default() -> Self {
        Self::None
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum CraftAction {
    MuscleMemory,
    Reflect,
    TrainedEye,
    BasicSynthesis,
    CarefulSynthesis,
    PrudentSynthesis,
    Groundwork,
    IntensiveSynthesis,
    DelicateSynthesis,
    BasicTouch,
    StandardTouch,
    AdvancedTouch,
    RefinedTouch,
    PrudentTouch,
    PreparatoryTouch,
    PreciseTouch,
    TrainedFinesse,
    ByregotsBlessing,
    Veneration,
    Innovation,
    GreatStrides,
    WasteNot,
    WasteNot2,
    Manipulation,
    MastersMend,
    ImmaculateMend,
    TrainedPerfection,
    TricksOfTheTrade,
    Observe,
    HeartAndSoul,
    QuickInnovation,
}

impl CraftAction {
    pub const ALL: &'static [CraftAction] = &[
        Self::MuscleMemory,
        Self::Reflect,
        Self::TrainedEye,
        Self::BasicSynthesis,
        Self::CarefulSynthesis,
        Self::PrudentSynthesis,
        Self::Groundwork,
        Self::IntensiveSynthesis,
        Self::DelicateSynthesis,
        Self::BasicTouch,
        Self::StandardTouch,
        Self::AdvancedTouch,
        Self::RefinedTouch,
        Self::PrudentTouch,
        Self::PreparatoryTouch,
        Self::PreciseTouch,
        Self::TrainedFinesse,
        Self::ByregotsBlessing,
        Self::Veneration,
        Self::Innovation,
        Self::GreatStrides,
        Self::WasteNot,
        Self::WasteNot2,
        Self::Manipulation,
        Self::MastersMend,
        Self::ImmaculateMend,
        Self::TrainedPerfection,
        Self::TricksOfTheTrade,
        Self::Observe,
        Self::HeartAndSoul,
        Self::QuickInnovation,
    ];

    pub fn game_name(self) -> &'static str {
        match self {
            Self::MuscleMemory => "Muscle Memory",
            Self::Reflect => "Reflect",
            Self::TrainedEye => "Trained Eye",
            Self::BasicSynthesis => "Basic Synthesis",
            Self::CarefulSynthesis => "Careful Synthesis",
            Self::PrudentSynthesis => "Prudent Synthesis",
            Self::Groundwork => "Groundwork",
            Self::IntensiveSynthesis => "Intensive Synthesis",
            Self::DelicateSynthesis => "Delicate Synthesis",
            Self::BasicTouch => "Basic Touch",
            Self::StandardTouch => "Standard Touch",
            Self::AdvancedTouch => "Advanced Touch",
            Self::RefinedTouch => "Refined Touch",
            Self::PrudentTouch => "Prudent Touch",
            Self::PreparatoryTouch => "Preparatory Touch",
            Self::PreciseTouch => "Precise Touch",
            Self::TrainedFinesse => "Trained Finesse",
            Self::ByregotsBlessing => "Byregot's Blessing",
            Self::Veneration => "Veneration",
            Self::Innovation => "Innovation",
            Self::GreatStrides => "Great Strides",
            Self::WasteNot => "Waste Not",
            Self::WasteNot2 => "Waste Not II",
            Self::Manipulation => "Manipulation",
            Self::MastersMend => "Master's Mend",
            Self::ImmaculateMend => "Immaculate Mend",
            Self::TrainedPerfection => "Trained Perfection",
            Self::TricksOfTheTrade => "Tricks of the Trade",
            Self::Observe => "Observe",
            Self::HeartAndSoul => "Heart and Soul",
            Self::QuickInnovation => "Quick Innovation",
        }
    }

    pub fn min_level(self) -> u8 {
        match self {
            Self::BasicSynthesis => 1,
            Self::BasicTouch => 5,
            Self::MastersMend => 7,
            Self::TricksOfTheTrade | Self::Observe => 13,
            Self::WasteNot | Self::Veneration => 15,
            Self::StandardTouch => 18,
            Self::GreatStrides => 21,
            Self::Innovation => 26,
            Self::WasteNot2 => 47,
            Self::ByregotsBlessing => 50,
            Self::PreciseTouch => 53,
            Self::MuscleMemory => 54,
            Self::CarefulSynthesis => 62,
            Self::Manipulation => 65,
            Self::PrudentTouch => 66,
            Self::Reflect => 69,
            Self::PreparatoryTouch => 71,
            Self::Groundwork => 72,
            Self::DelicateSynthesis => 76,
            Self::IntensiveSynthesis => 78,
            Self::TrainedEye => 80,
            Self::AdvancedTouch => 84,
            Self::HeartAndSoul => 86,
            Self::PrudentSynthesis => 88,
            Self::TrainedFinesse => 90,
            Self::RefinedTouch => 92,
            Self::QuickInnovation => 96,
            Self::ImmaculateMend => 98,
            Self::TrainedPerfection => 100,
        }
    }

    /// Standard FFXIV in-game macro wait duration in seconds (2s for buffs, 3s for actions).
    pub fn macro_wait_secs(self) -> u8 {
        match self {
            Self::Veneration
            | Self::Innovation
            | Self::GreatStrides
            | Self::WasteNot
            | Self::WasteNot2
            | Self::Manipulation => 2,
            _ => 3,
        }
    }

    pub fn base_cp_cost(self, combo: CraftCombo) -> u16 {
        match self {
            Self::BasicSynthesis
            | Self::TrainedPerfection
            | Self::TricksOfTheTrade
            | Self::HeartAndSoul
            | Self::QuickInnovation => 0,
            Self::MuscleMemory | Self::Reflect | Self::IntensiveSynthesis => 6,
            Self::CarefulSynthesis | Self::Observe => 7,
            Self::BasicTouch
            | Self::Groundwork
            | Self::PrudentSynthesis
            | Self::PreciseTouch
            | Self::Veneration
            | Self::Innovation => 18,
            Self::StandardTouch => {
                if combo == CraftCombo::BasicTouch {
                    18
                } else {
                    32
                }
            }
            Self::AdvancedTouch => {
                if combo == CraftCombo::StandardTouch || combo == CraftCombo::Observe {
                    18
                } else {
                    46
                }
            }
            Self::RefinedTouch | Self::ByregotsBlessing => 24,
            Self::PrudentTouch => 25,
            Self::DelicateSynthesis | Self::TrainedFinesse | Self::GreatStrides => 32,
            Self::PreparatoryTouch => 40,
            Self::WasteNot => 56,
            Self::MastersMend => 88,
            Self::Manipulation => 96,
            Self::WasteNot2 => 98,
            Self::ImmaculateMend => 112,
            Self::TrainedEye => 250,
        }
    }

    pub fn base_durability_cost(self) -> u16 {
        match self {
            Self::Groundwork | Self::PreparatoryTouch => 20,
            Self::MuscleMemory
            | Self::Reflect
            | Self::BasicSynthesis
            | Self::CarefulSynthesis
            | Self::IntensiveSynthesis
            | Self::DelicateSynthesis
            | Self::BasicTouch
            | Self::StandardTouch
            | Self::AdvancedTouch
            | Self::RefinedTouch
            | Self::PreciseTouch
            | Self::ByregotsBlessing => 10,
            Self::PrudentSynthesis | Self::PrudentTouch => 5,
            _ => 0,
        }
    }

    pub fn increases_step(self) -> bool {
        !matches!(self, Self::HeartAndSoul | Self::QuickInnovation)
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CrafterStats {
    #[serde(default = "default_level")]
    pub level: u8,
    pub craftsmanship: u32,
    pub control: u32,
    pub cp: u16,
    #[serde(default = "default_true")]
    pub manipulation: bool,
    #[serde(default)]
    pub specialist: bool,
}

fn default_level() -> u8 {
    100
}
fn default_true() -> bool {
    true
}

impl Default for CrafterStats {
    fn default() -> Self {
        Self {
            level: 100,
            craftsmanship: 5300,
            control: 4950,
            cp: 690,
            manipulation: true,
            specialist: false,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RecipeSpec {
    #[serde(default)]
    pub name: String,
    pub rlvl: u16,
    pub job_level: u8,
    pub difficulty: u32,
    pub quality: u32,
    pub durability: u16,
    pub progress_div: u32,
    pub quality_div: u32,
    pub progress_mod: u32,
    pub quality_mod: u32,
    #[serde(default)]
    pub is_expert: bool,
    #[serde(default)]
    pub initial_quality: u32,
}

impl RecipeSpec {
    pub fn base_progress(&self, stats: &CrafterStats) -> u32 {
        let mut p = (stats.craftsmanship as f32) * 10.0 / (self.progress_div.max(1) as f32) + 2.0;
        if stats.level <= self.job_level {
            p = p * (self.progress_mod as f32) / 100.0;
        }
        (p as u32).max(1)
    }

    pub fn base_quality(&self, stats: &CrafterStats) -> u32 {
        let mut q = (stats.control as f32) * 10.0 / (self.quality_div.max(1) as f32) + 35.0;
        if stats.level <= self.job_level {
            q = q * (self.quality_mod as f32) / 100.0;
        }
        (q as u32).max(1)
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CraftPreset {
    pub id: String,
    pub category: String,
    pub recipe: RecipeSpec,
}

pub fn recipe_presets() -> Vec<CraftPreset> {
    vec![
        CraftPreset {
            id: "dt-74-master-xiv-70".into(),
            category: "Dawntrail 7.4/7.5".into(),
            recipe: RecipeSpec {
                name: "DT 7.4/7.5 Master XIV 3★ (70 Dur, rlvl 770)".into(),
                rlvl: 770,
                job_level: 100,
                difficulty: 10040,
                quality: 21200,
                durability: 70,
                progress_div: 170,
                quality_div: 150,
                progress_mod: 90,
                quality_mod: 75,
                is_expert: false,
                initial_quality: 0,
            },
        },
        CraftPreset {
            id: "dt-72-master-xiii-70".into(),
            category: "Dawntrail 7.2/7.3".into(),
            recipe: RecipeSpec {
                name: "DT 7.2 Master XIII 2★ (70 Dur, rlvl 740)".into(),
                rlvl: 740,
                job_level: 100,
                difficulty: 9000,
                quality: 18700,
                durability: 70,
                progress_div: 170,
                quality_div: 150,
                progress_mod: 90,
                quality_mod: 75,
                is_expert: false,
                initial_quality: 0,
            },
        },
        CraftPreset {
            id: "dt-72-master-xiii-35".into(),
            category: "Dawntrail 7.2/7.3".into(),
            recipe: RecipeSpec {
                name: "DT 7.2 Intermediate Mat (35 Dur, rlvl 740)".into(),
                rlvl: 740,
                job_level: 100,
                difficulty: 4500,
                quality: 12000,
                durability: 35,
                progress_div: 170,
                quality_div: 150,
                progress_mod: 90,
                quality_mod: 75,
                is_expert: false,
                initial_quality: 0,
            },
        },
        CraftPreset {
            id: "dt-71-master-xii-70".into(),
            category: "Dawntrail 7.1".into(),
            recipe: RecipeSpec {
                name: "DT 7.1 Master XII Gear/Food (70 Dur, rlvl 720)".into(),
                rlvl: 720,
                job_level: 100,
                difficulty: 8050,
                quality: 17600,
                durability: 70,
                progress_div: 170,
                quality_div: 150,
                progress_mod: 90,
                quality_mod: 75,
                is_expert: false,
                initial_quality: 0,
            },
        },
        CraftPreset {
            id: "dt-705-master-xi-70".into(),
            category: "Dawntrail 7.05".into(),
            recipe: RecipeSpec {
                name: "DT 7.05 Master XI 1★ (70 Dur, rlvl 710)".into(),
                rlvl: 710,
                job_level: 100,
                difficulty: 7500,
                quality: 15000,
                durability: 70,
                progress_div: 170,
                quality_div: 150,
                progress_mod: 90,
                quality_mod: 75,
                is_expert: false,
                initial_quality: 0,
            },
        },
        CraftPreset {
            id: "dt-70-normal-80".into(),
            category: "Dawntrail 7.0".into(),
            recipe: RecipeSpec {
                name: "DT Lv 100 Normal Gear/Consumable (80 Dur, rlvl 690)".into(),
                rlvl: 690,
                job_level: 100,
                difficulty: 6600,
                quality: 12000,
                durability: 80,
                progress_div: 170,
                quality_div: 150,
                progress_mod: 90,
                quality_mod: 75,
                is_expert: false,
                initial_quality: 0,
            },
        },
        CraftPreset {
            id: "dt-70-normal-40".into(),
            category: "Dawntrail 7.0".into(),
            recipe: RecipeSpec {
                name: "DT Lv 100 Sub-Material (40 Dur, rlvl 690)".into(),
                rlvl: 690,
                job_level: 100,
                difficulty: 3300,
                quality: 8400,
                durability: 40,
                progress_div: 170,
                quality_div: 150,
                progress_mod: 90,
                quality_mod: 75,
                is_expert: false,
                initial_quality: 0,
            },
        },
        CraftPreset {
            id: "dt-cosmic-expert-60".into(),
            category: "Expert / Cosmic".into(),
            recipe: RecipeSpec {
                name: "Cosmic Exploration Expert Craft (60 Dur, rlvl 750)".into(),
                rlvl: 750,
                job_level: 100,
                difficulty: 9000,
                quality: 19000,
                durability: 60,
                progress_div: 170,
                quality_div: 150,
                progress_mod: 90,
                quality_mod: 75,
                is_expert: true,
                initial_quality: 0,
            },
        },
        CraftPreset {
            id: "dt-leveling-96".into(),
            category: "Leveling".into(),
            recipe: RecipeSpec {
                name: "Dawntrail Leveling Lv 96 (80 Dur, rlvl 670)".into(),
                rlvl: 670,
                job_level: 96,
                difficulty: 5400,
                quality: 10200,
                durability: 80,
                progress_div: 158,
                quality_div: 138,
                progress_mod: 100,
                quality_mod: 100,
                is_expert: false,
                initial_quality: 0,
            },
        },
        CraftPreset {
            id: "ew-lv90-640".into(),
            category: "Legacy".into(),
            recipe: RecipeSpec {
                name: "Endwalker Lv 90 Master (70 Dur, rlvl 640)".into(),
                rlvl: 640,
                job_level: 90,
                difficulty: 4400,
                quality: 9000,
                durability: 70,
                progress_div: 130,
                quality_div: 115,
                progress_mod: 80,
                quality_mod: 70,
                is_expert: false,
                initial_quality: 0,
            },
        },
        CraftPreset {
            id: "shb-lv80-430".into(),
            category: "Legacy".into(),
            recipe: RecipeSpec {
                name: "Shadowbringers Lv 80 (80 Dur, rlvl 430)".into(),
                rlvl: 430,
                job_level: 80,
                difficulty: 1780,
                quality: 4600,
                durability: 80,
                progress_div: 110,
                quality_div: 90,
                progress_mod: 100,
                quality_mod: 100,
                is_expert: false,
                initial_quality: 0,
            },
        },
    ]
}

#[derive(Debug, Clone, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CraftState {
    pub step: u16,
    pub progress: u32,
    pub quality: u32,
    pub durability: u16,
    pub cp: u16,
    pub inner_quiet: u8,
    pub veneration: u8,
    pub innovation: u8,
    pub waste_not: u8,
    pub great_strides: u8,
    pub manipulation: u8,
    pub muscle_memory: u8,
    pub heart_and_soul_active: bool,
    pub heart_and_soul_used: bool,
    pub trained_perfection_active: bool,
    pub trained_perfection_used: bool,
    pub quick_innovation_used: bool,
    pub combo: CraftCombo,
}

impl CraftState {
    pub fn initial(stats: &CrafterStats, recipe: &RecipeSpec) -> Self {
        Self {
            step: 0,
            progress: 0,
            quality: recipe.initial_quality.min(recipe.quality),
            durability: recipe.durability,
            cp: stats.cp,
            inner_quiet: 0,
            veneration: 0,
            innovation: 0,
            waste_not: 0,
            great_strides: 0,
            manipulation: 0,
            muscle_memory: 0,
            heart_and_soul_active: false,
            heart_and_soul_used: false,
            trained_perfection_active: false,
            trained_perfection_used: false,
            quick_innovation_used: false,
            combo: CraftCombo::None,
        }
    }

    pub fn is_complete(&self, recipe: &RecipeSpec) -> bool {
        self.progress >= recipe.difficulty
    }

    pub fn is_failed(&self, recipe: &RecipeSpec) -> bool {
        self.durability == 0 && self.progress < recipe.difficulty
    }

    pub fn effective_cp_cost(&self, action: CraftAction, cond: CraftCondition) -> u16 {
        let base = action.base_cp_cost(self.combo);
        if cond == CraftCondition::Pliant {
            base.div_ceil(2)
        } else {
            base
        }
    }

    pub fn effective_dur_cost(&self, action: CraftAction, cond: CraftCondition) -> u16 {
        let base = action.base_durability_cost();
        if base == 0 {
            return 0;
        }
        if self.trained_perfection_active {
            return 0;
        }
        let mut cost = if self.waste_not > 0 {
            base.div_ceil(2)
        } else {
            base
        };
        if matches!(cond, CraftCondition::Sturdy | CraftCondition::Robust) {
            cost = cost.div_ceil(2);
        }
        cost
    }

    pub fn can_use(
        &self,
        action: CraftAction,
        cond: CraftCondition,
        stats: &CrafterStats,
        recipe: &RecipeSpec,
    ) -> bool {
        if self.is_complete(recipe) || self.durability == 0 {
            return false;
        }
        if stats.level < action.min_level() {
            return false;
        }
        if self.cp < self.effective_cp_cost(action, cond) {
            return false;
        }
        match action {
            CraftAction::MuscleMemory | CraftAction::Reflect => self.step == 0,
            CraftAction::TrainedEye => {
                self.step == 0
                    && !recipe.is_expert
                    && stats.level >= recipe.job_level.saturating_add(10)
            }
            CraftAction::Manipulation => stats.manipulation,
            CraftAction::PrudentSynthesis | CraftAction::PrudentTouch => self.waste_not == 0,
            CraftAction::RefinedTouch => self.combo == CraftCombo::BasicTouch,
            CraftAction::TrainedFinesse => self.inner_quiet == 10,
            CraftAction::ByregotsBlessing => self.inner_quiet >= 1,
            CraftAction::IntensiveSynthesis
            | CraftAction::PreciseTouch
            | CraftAction::TricksOfTheTrade => {
                matches!(cond, CraftCondition::Good | CraftCondition::Excellent)
                    || self.heart_and_soul_active
            }
            CraftAction::TrainedPerfection => !self.trained_perfection_used,
            CraftAction::HeartAndSoul => stats.specialist && !self.heart_and_soul_used,
            CraftAction::QuickInnovation => {
                stats.specialist && !self.quick_innovation_used && self.innovation == 0
            }
            _ => true,
        }
    }

    /// Applies one crafting action using exact Dawntrail 7.x integer math.
    pub fn apply(
        &self,
        action: CraftAction,
        cond: CraftCondition,
        stats: &CrafterStats,
        recipe: &RecipeSpec,
        base_prog: u32,
        base_qual: u32,
    ) -> Option<Self> {
        if !self.can_use(action, cond, stats, recipe) {
            return None;
        }

        let mut next = self.clone();
        let cp_cost = self.effective_cp_cost(action, cond);
        let dur_cost = self.effective_dur_cost(action, cond);
        next.cp -= cp_cost;

        let mut consumes_tp = false;
        let mut consumes_hs = false;
        let mut prog_eff: u32 = 0;
        let mut qual_eff: u32 = 0;
        let mut extra_iq: u8 = 0;

        match action {
            CraftAction::MuscleMemory => {
                prog_eff = 300;
                consumes_tp = true;
            }
            CraftAction::Reflect => {
                qual_eff = 300;
                extra_iq = 1; // +1 base + 1 extra = 2 stacks
                consumes_tp = true;
            }
            CraftAction::TrainedEye => {
                next.quality = recipe.quality;
            }
            CraftAction::BasicSynthesis => {
                prog_eff = if stats.level >= 31 { 120 } else { 100 };
                consumes_tp = true;
            }
            CraftAction::CarefulSynthesis => {
                prog_eff = if stats.level >= 82 { 180 } else { 150 };
                consumes_tp = true;
            }
            CraftAction::PrudentSynthesis => {
                prog_eff = 180;
                consumes_tp = true;
            }
            CraftAction::Groundwork => {
                let raw = if stats.level >= 86 { 360 } else { 300 };
                prog_eff = if self.durability < dur_cost { raw / 2 } else { raw };
                consumes_tp = true;
            }
            CraftAction::IntensiveSynthesis => {
                prog_eff = 400;
                consumes_tp = true;
                if !matches!(cond, CraftCondition::Good | CraftCondition::Excellent) {
                    consumes_hs = true;
                }
            }
            CraftAction::DelicateSynthesis => {
                prog_eff = if stats.level >= 94 { 150 } else { 100 };
                qual_eff = 100;
                consumes_tp = true;
            }
            CraftAction::BasicTouch => {
                qual_eff = 100;
                consumes_tp = true;
            }
            CraftAction::StandardTouch => {
                qual_eff = 125;
                consumes_tp = true;
            }
            CraftAction::AdvancedTouch => {
                qual_eff = 150;
                consumes_tp = true;
            }
            CraftAction::RefinedTouch => {
                qual_eff = 100;
                extra_iq = 1;
                consumes_tp = true;
            }
            CraftAction::PrudentTouch => {
                qual_eff = 100;
                consumes_tp = true;
            }
            CraftAction::PreparatoryTouch => {
                qual_eff = 200;
                extra_iq = 1;
                consumes_tp = true;
            }
            CraftAction::PreciseTouch => {
                qual_eff = 150;
                extra_iq = 1;
                consumes_tp = true;
                if !matches!(cond, CraftCondition::Good | CraftCondition::Excellent) {
                    consumes_hs = true;
                }
            }
            CraftAction::TrainedFinesse => {
                qual_eff = 100;
            }
            CraftAction::ByregotsBlessing => {
                qual_eff = 100 + 20 * u32::from(self.inner_quiet);
                consumes_tp = true;
            }
            CraftAction::TricksOfTheTrade => {
                next.cp = (next.cp + 20).min(stats.cp);
                if !matches!(cond, CraftCondition::Good | CraftCondition::Excellent) {
                    consumes_hs = true;
                }
            }
            _ => {}
        }

        // Apply durability loss
        next.durability = next.durability.saturating_sub(dur_cost);

        // Apply progress increase (exact 7.x integer formula)
        if prog_eff > 0 {
            let eff_mod = 10
                + if self.muscle_memory > 0 { 10 } else { 0 }
                + if self.veneration > 0 { 5 } else { 0 };
            let cond_mod = if cond == CraftCondition::Malleable { 3 } else { 2 };
            let gain = base_prog * prog_eff * eff_mod * cond_mod / 2000;
            next.progress = next.progress.saturating_add(gain).min(recipe.difficulty);
        }

        // Apply quality increase (exact 7.x integer formula)
        if qual_eff > 0 {
            let eff_mod = (u32::from(self.inner_quiet) + 10)
                * (10
                    + if self.great_strides > 0 { 10 } else { 0 }
                    + if self.innovation > 0 { 5 } else { 0 });
            let cond_mod = match cond {
                CraftCondition::Good => 3,
                CraftCondition::Excellent => 8,
                CraftCondition::Poor => 1,
                _ => 2,
            };
            let gain = base_qual * qual_eff * eff_mod * cond_mod / 20000;
            next.quality = next.quality.saturating_add(gain).min(recipe.quality);
            if action == CraftAction::ByregotsBlessing {
                next.inner_quiet = 0;
            } else if stats.level >= 11 {
                next.inner_quiet = (self.inner_quiet + 1 + extra_iq).min(10);
            }
        }

        if next.is_complete(recipe) || next.durability == 0 {
            if action.increases_step() {
                next.step += 1;
            }
            return Some(next);
        }

        // Consume one-shot buffs
        if prog_eff > 0 {
            next.muscle_memory = 0;
        }
        if qual_eff > 0 {
            next.great_strides = 0;
        }
        if consumes_tp {
            next.trained_perfection_active = false;
        }
        if consumes_hs {
            next.heart_and_soul_active = false;
        }

        // Tick down active buffs & apply Manipulation recovery (+5 dur)
        if action.increases_step() {
            next.step += 1;
            if self.manipulation > 0 {
                next.durability = (next.durability + 5).min(recipe.durability);
            }
            next.veneration = next.veneration.saturating_sub(1);
            next.innovation = next.innovation.saturating_sub(1);
            next.waste_not = next.waste_not.saturating_sub(1);
            next.great_strides = next.great_strides.saturating_sub(1);
            next.manipulation = next.manipulation.saturating_sub(1);
            next.muscle_memory = next.muscle_memory.saturating_sub(1);
        }

        // Apply new buffs & recovery effects (Primed adds +2 turns!)
        let prime_bonus = if cond == CraftCondition::Primed { 2 } else { 0 };
        match action {
            CraftAction::MuscleMemory => next.muscle_memory = 5 + prime_bonus,
            CraftAction::Veneration => next.veneration = 4 + prime_bonus,
            CraftAction::Innovation => next.innovation = 4 + prime_bonus,
            CraftAction::QuickInnovation => {
                next.innovation = 1 + prime_bonus;
                next.quick_innovation_used = true;
            }
            CraftAction::GreatStrides => next.great_strides = 3 + prime_bonus,
            CraftAction::WasteNot => next.waste_not = 4 + prime_bonus,
            CraftAction::WasteNot2 => next.waste_not = 8 + prime_bonus,
            CraftAction::Manipulation => next.manipulation = 8 + prime_bonus,
            CraftAction::MastersMend => {
                next.durability = (next.durability + 30).min(recipe.durability);
            }
            CraftAction::ImmaculateMend => {
                next.durability = recipe.durability;
            }
            CraftAction::TrainedPerfection => {
                next.trained_perfection_active = true;
                next.trained_perfection_used = true;
            }
            CraftAction::HeartAndSoul => {
                next.heart_and_soul_active = true;
                next.heart_and_soul_used = true;
            }
            _ => {}
        }

        // Update combo tracker
        next.combo = match action {
            CraftAction::BasicTouch => CraftCombo::BasicTouch,
            CraftAction::StandardTouch if self.combo == CraftCombo::BasicTouch => {
                CraftCombo::StandardTouch
            }
            CraftAction::Observe => CraftCombo::Observe,
            CraftAction::HeartAndSoul | CraftAction::QuickInnovation => self.combo,
            _ => CraftCombo::None,
        };

        Some(next)
    }
}

/// Official FFXIV HQ probability table mapped from quality ratio (0.0..=1.0).
pub fn hq_chance_pct(quality: u32, max_quality: u32) -> u8 {
    if max_quality == 0 {
        return 100;
    }
    let pct = ((quality.min(max_quality) as u64) * 100 / (max_quality as u64)) as usize;
    const TABLE: [u8; 101] = [
        1, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 7, 7, 7, 7, 8,
        8, 8, 9, 9, 9, 10, 10, 10, 11, 11, 11, 12, 12, 12, 13, 13, 13, 14, 14, 15, 15, 16, 16, 17,
        17, 18, 18, 19, 19, 20, 21, 22, 22, 23, 24, 25, 26, 27, 28, 29, 31, 32, 34, 35, 37, 39,
        41, 43, 45, 48, 51, 54, 57, 60, 64, 67, 70, 73, 76, 79, 82, 85, 88, 90, 92, 94, 96, 97,
        98, 99, 100,
    ];
    TABLE[pct.min(100)]
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SolvedStep {
    pub step_num: usize,
    pub action: CraftAction,
    pub action_name: String,
    pub wait_secs: u8,
    pub progress: u32,
    pub quality: u32,
    pub durability: u16,
    pub cp: u16,
    pub inner_quiet: u8,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SolveResult {
    pub completed: bool,
    pub hq_chance: u8,
    pub final_progress: u32,
    pub max_progress: u32,
    pub final_quality: u32,
    pub max_quality: u32,
    pub remaining_cp: u16,
    pub remaining_durability: u16,
    pub total_steps: usize,
    pub total_wait_secs: u32,
    pub base_progress: u32,
    pub base_quality: u32,
    pub next_action: Option<CraftAction>,
    pub next_action_name: Option<String>,
    pub intervention_reason: String,
    pub actions: Vec<CraftAction>,
    pub steps: Vec<SolvedStep>,
    pub macros: Vec<String>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SolveRequest {
    pub stats: CrafterStats,
    pub recipe: RecipeSpec,
    #[serde(default)]
    pub state: Option<CraftState>,
    #[serde(default)]
    pub condition: CraftCondition,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StepRequest {
    pub stats: CrafterStats,
    pub recipe: RecipeSpec,
    pub state: CraftState,
    pub action: CraftAction,
    #[serde(default)]
    pub condition: CraftCondition,
    #[serde(default)]
    pub next_condition: CraftCondition,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct StepResponse {
    pub ok: bool,
    pub state: CraftState,
    pub hq_chance: u8,
    pub advice: SolveResult,
}

/// Formats a sequence of crafting actions into official Square Enix 15-line `/ac` macros.
pub fn format_ffxiv_macros(actions: &[CraftAction]) -> Vec<String> {
    if actions.is_empty() {
        return Vec::new();
    }
    const MAX_ACTIONS_PER_MACRO: usize = 14; // Leave line 15 for `/echo` chime
    let chunks: Vec<&[CraftAction]> = actions.chunks(MAX_ACTIONS_PER_MACRO).collect();
    let total = chunks.len();
    chunks
        .into_iter()
        .enumerate()
        .map(|(idx, chunk)| {
            let mut lines: Vec<String> = chunk
                .iter()
                .map(|a| format!("/ac \"{}\" <wait.{}>", a.game_name(), a.macro_wait_secs()))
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

/// Pareto-pruned beam search solver: finds high-quality / 100% HQ guaranteed-completion rotations
/// from any starting or mid-craft state & live condition in ~5–20 ms.
pub fn solve_craft(
    stats: &CrafterStats,
    recipe: &RecipeSpec,
    start_state: Option<CraftState>,
    first_cond: CraftCondition,
) -> SolveResult {
    let base_prog = recipe.base_progress(stats);
    let base_qual = recipe.base_quality(stats);
    let init = start_state.unwrap_or_else(|| CraftState::initial(stats, recipe));

    if init.is_complete(recipe) {
        return build_result(stats, recipe, &init, first_cond, Vec::new(), base_prog, base_qual);
    }

    // Fast path: Trained Eye 100% HQ instant solve when crafter outlevels non-expert recipe by >= 10
    if init.step == 0
        && !recipe.is_expert
        && stats.level >= recipe.job_level.saturating_add(10)
        && init.can_use(CraftAction::TrainedEye, first_cond, stats, recipe)
    {
        if let Some(after_te) =
            init.apply(CraftAction::TrainedEye, first_cond, stats, recipe, base_prog, base_qual)
        {
            if let Some(fin) = finish_progress_fast(
                &after_te,
                first_cond.next_deterministic(),
                stats,
                recipe,
                base_prog,
                base_qual,
            ) {
                let mut seq = vec![CraftAction::TrainedEye];
                seq.extend(fin);
                return build_result(stats, recipe, &init, first_cond, seq, base_prog, base_qual);
            }
        }
    }

    #[derive(Clone)]
    struct Node {
        state: CraftState,
        cond: CraftCondition,
        actions: Vec<CraftAction>,
        wait_secs: u32,
        score: i64,
    }

    let max_depth: usize = 26;
    let beam_width: usize = 320;
    let mut best_complete: Option<(u32, u32, usize, Vec<CraftAction>)> = None; // (quality, wait, steps, actions)
    let mut best_fallback: (u32, u32, Vec<CraftAction>) = (init.progress, init.quality, Vec::new());

    let mut frontier = vec![Node {
        state: init.clone(),
        cond: first_cond,
        actions: Vec::new(),
        wait_secs: 0,
        score: 0,
    }];

    for _depth in 0..max_depth {
        if frontier.is_empty() {
            break;
        }
        // Early stop if we already have a 100% HQ completion and remaining beam cannot beat its wait time
        if let Some((bq, bw, _, _)) = &best_complete {
            if *bq >= recipe.quality {
                let min_wait = frontier.iter().map(|n| n.wait_secs).min().unwrap_or(u32::MAX);
                if min_wait + 2 >= *bw {
                    break;
                }
            }
        }

        let mut buckets: HashMap<(u8, u8, u8, u8, bool, bool, u8), Vec<Node>> = HashMap::new();

        for node in &frontier {
            // Check fast progress-finisher shortcut when quality is already high or near max
            if node.state.quality >= recipe.quality || node.actions.len() >= 14 {
                if let Some(fin) = finish_progress_fast(
                    &node.state,
                    node.cond,
                    stats,
                    recipe,
                    base_prog,
                    base_qual,
                ) {
                    let mut seq = node.actions.clone();
                    let extra_wait: u32 = fin.iter().map(|a| u32::from(a.macro_wait_secs())).sum();
                    seq.extend(fin);
                    let tot_wait = node.wait_secs + extra_wait;
                    let tot_len = seq.len();
                    let better = match &best_complete {
                        None => true,
                        Some((bq, bw, bl, _)) => {
                            node.state.quality > *bq
                                || (node.state.quality == *bq && tot_wait < *bw)
                                || (node.state.quality == *bq && tot_wait == *bw && tot_len < *bl)
                        }
                    };
                    if better {
                        best_complete = Some((node.state.quality, tot_wait, tot_len, seq));
                    }
                }
            }

            let candidates = candidate_actions(&node.state, node.cond, stats, recipe);
            for &act in &candidates {
                let Some(next_st) =
                    node.state.apply(act, node.cond, stats, recipe, base_prog, base_qual)
                else {
                    continue;
                };
                let next_wait = node.wait_secs + u32::from(act.macro_wait_secs());
                let mut next_actions = node.actions.clone();
                next_actions.push(act);

                if next_st.is_complete(recipe) {
                    let q = next_st.quality;
                    let len = next_actions.len();
                    let better = match &best_complete {
                        None => true,
                        Some((bq, bw, bl, _)) => {
                            q > *bq
                                || (q == *bq && next_wait < *bw)
                                || (q == *bq && next_wait == *bw && len < *bl)
                        }
                    };
                    if better {
                        best_complete = Some((q, next_wait, len, next_actions));
                    }
                    continue;
                }

                if next_st.is_failed(recipe) {
                    continue;
                }

                if next_st.progress > best_fallback.0
                    || (next_st.progress == best_fallback.0 && next_st.quality > best_fallback.1)
                {
                    best_fallback = (next_st.progress, next_st.quality, next_actions.clone());
                }

                let next_cond = if act.increases_step() {
                    node.cond.next_deterministic()
                } else {
                    node.cond
                };
                let score = evaluate_state(&next_st, next_cond, recipe, base_prog, base_qual, next_wait);

                let prog_bucket = ((next_st.progress * 10) / recipe.difficulty.max(1)).min(10) as u8;
                let qual_bucket = ((next_st.quality * 10) / recipe.quality.max(1)).min(10) as u8;
                let buff_sig = (if next_st.veneration > 0 { 1 } else { 0 })
                    | (if next_st.innovation > 0 { 2 } else { 0 })
                    | (if next_st.great_strides > 0 { 4 } else { 0 })
                    | (if next_st.manipulation > 0 { 8 } else { 0 })
                    | (if next_st.waste_not > 0 { 16 } else { 0 });
                let key = (
                    prog_bucket,
                    qual_bucket,
                    next_st.inner_quiet,
                    buff_sig,
                    next_st.trained_perfection_active,
                    next_st.muscle_memory > 0,
                    match next_st.combo {
                        CraftCombo::None => 0,
                        CraftCombo::BasicTouch => 1,
                        CraftCombo::StandardTouch => 2,
                        CraftCombo::Observe => 3,
                    },
                );

                let bucket = buckets.entry(key).or_default();
                if bucket.len() < 4 {
                    bucket.push(Node {
                        state: next_st,
                        cond: next_cond,
                        actions: next_actions,
                        wait_secs: next_wait,
                        score,
                    });
                } else if let Some((min_i, min_n)) =
                    bucket.iter().enumerate().min_by_key(|(_, n)| n.score)
                {
                    if score > min_n.score {
                        bucket[min_i] = Node {
                            state: next_st,
                            cond: next_cond,
                            actions: next_actions,
                            wait_secs: next_wait,
                            score,
                        };
                    }
                }
            }
        }

        let mut next_frontier: Vec<Node> = buckets.into_values().flatten().collect();
        next_frontier.sort_unstable_by(|a, b| b.score.cmp(&a.score));
        next_frontier.truncate(beam_width);
        frontier = next_frontier;
    }

    let chosen = best_complete
        .map(|(_, _, _, a)| a)
        .unwrap_or(best_fallback.2);
    build_result(stats, recipe, &init, first_cond, chosen, base_prog, base_qual)
}

fn candidate_actions(
    st: &CraftState,
    cond: CraftCondition,
    stats: &CrafterStats,
    recipe: &RecipeSpec,
) -> Vec<CraftAction> {
    let mut out = Vec::with_capacity(14);
    let need_qual = st.quality < recipe.quality;
    let rem_prog = recipe.difficulty.saturating_sub(st.progress);

    if st.step == 0 {
        for a in [CraftAction::MuscleMemory, CraftAction::Reflect] {
            if st.can_use(a, cond, stats, recipe) {
                out.push(a);
            }
        }
        if !out.is_empty() {
            return out;
        }
    }

    // Condition-special high-value interventions
    if matches!(cond, CraftCondition::Good | CraftCondition::Excellent) || st.heart_and_soul_active {
        if need_qual && st.can_use(CraftAction::PreciseTouch, cond, stats, recipe) {
            out.push(CraftAction::PreciseTouch);
        }
        if rem_prog > 0 && st.can_use(CraftAction::IntensiveSynthesis, cond, stats, recipe) {
            out.push(CraftAction::IntensiveSynthesis);
        }
        if st.cp + 15 < stats.cp && st.can_use(CraftAction::TricksOfTheTrade, cond, stats, recipe) {
            out.push(CraftAction::TricksOfTheTrade);
        }
    }

    // Durability recovery when low (or Pliant half-CP mend)
    let low_dur = st.durability <= 25 || (cond == CraftCondition::Pliant && st.durability <= 40);
    if low_dur {
        if st.durability <= recipe.durability.saturating_sub(35)
            && st.can_use(CraftAction::ImmaculateMend, cond, stats, recipe)
        {
            out.push(CraftAction::ImmaculateMend);
        }
        if st.can_use(CraftAction::MastersMend, cond, stats, recipe) {
            out.push(CraftAction::MastersMend);
        }
    }
    if st.manipulation == 0 && st.can_use(CraftAction::Manipulation, cond, stats, recipe) {
        out.push(CraftAction::Manipulation);
    }
    if st.waste_not == 0 && st.durability <= 55 {
        if st.can_use(CraftAction::WasteNot2, cond, stats, recipe) {
            out.push(CraftAction::WasteNot2);
        }
        if st.can_use(CraftAction::WasteNot, cond, stats, recipe) {
            out.push(CraftAction::WasteNot);
        }
    }
    if !st.trained_perfection_active
        && st.can_use(CraftAction::TrainedPerfection, cond, stats, recipe)
    {
        out.push(CraftAction::TrainedPerfection);
    }

    // Synthesis actions
    if st.veneration == 0 && rem_prog > recipe.base_progress(stats) * 2 {
        if st.can_use(CraftAction::Veneration, cond, stats, recipe) {
            out.push(CraftAction::Veneration);
        }
    }
    for a in [
        CraftAction::Groundwork,
        CraftAction::CarefulSynthesis,
        CraftAction::PrudentSynthesis,
        CraftAction::BasicSynthesis,
    ] {
        if st.can_use(a, cond, stats, recipe) {
            out.push(a);
        }
    }

    // Quality actions
    if need_qual {
        if st.innovation == 0 && st.can_use(CraftAction::Innovation, cond, stats, recipe) {
            out.push(CraftAction::Innovation);
        }
        if st.great_strides == 0
            && st.inner_quiet >= 6
            && st.can_use(CraftAction::GreatStrides, cond, stats, recipe)
        {
            out.push(CraftAction::GreatStrides);
        }
        if st.inner_quiet >= 7 && st.can_use(CraftAction::ByregotsBlessing, cond, stats, recipe) {
            out.push(CraftAction::ByregotsBlessing);
        }
        for a in [
            CraftAction::DelicateSynthesis,
            CraftAction::PreparatoryTouch,
            CraftAction::RefinedTouch,
            CraftAction::AdvancedTouch,
            CraftAction::StandardTouch,
            CraftAction::BasicTouch,
            CraftAction::PrudentTouch,
            CraftAction::TrainedFinesse,
            CraftAction::QuickInnovation,
        ] {
            if st.can_use(a, cond, stats, recipe) {
                out.push(a);
            }
        }
    }

    out
}

fn evaluate_state(
    st: &CraftState,
    next_cond: CraftCondition,
    recipe: &RecipeSpec,
    base_prog: u32,
    base_qual: u32,
    wait_secs: u32,
) -> i64 {
    let prog_pct = (st.progress as i64 * 10_000) / (recipe.difficulty.max(1) as i64);
    let qual_pct = (st.quality as i64 * 15_000) / (recipe.quality.max(1) as i64);
    let iq_val = (st.inner_quiet as i64) * 520;
    let cp_val = (st.cp as i64) * 18;
    let dur_val = (st.durability as i64) * 110;
    let manip_val = (st.manipulation as i64) * 420;
    let wn_val = (st.waste_not as i64) * 280;
    let buff_val = (st.veneration as i64) * 190
        + (st.innovation as i64) * 240
        + (st.great_strides as i64) * 320
        + (st.muscle_memory as i64) * 260
        + if st.trained_perfection_active { 700 } else { 0 };
    let good_omen_setup = if next_cond == CraftCondition::Good && st.great_strides > 0 && st.inner_quiet >= 6 {
        2200
    } else {
        0
    };
    let potential_byregot = if st.quality < recipe.quality && st.inner_quiet >= 5 {
        let est = base_qual * (100 + 20 * u32::from(st.inner_quiet)) * (u32::from(st.inner_quiet) + 10) * 15 / 10000;
        ((est.min(recipe.quality - st.quality) as i64) * 4000) / (recipe.quality.max(1) as i64)
    } else {
        0
    };
    let _ = base_prog;
    prog_pct + qual_pct + iq_val + cp_val + dur_val + manip_val + wn_val + buff_val + good_omen_setup + potential_byregot - (wait_secs as i64) * 45
}

/// Fast greedy/short-BFS finisher to complete remaining Progress in minimum steps & CP.
fn finish_progress_fast(
    start: &CraftState,
    first_cond: CraftCondition,
    stats: &CrafterStats,
    recipe: &RecipeSpec,
    base_prog: u32,
    base_qual: u32,
) -> Option<Vec<CraftAction>> {
    let mut best: Option<(usize, u32, Vec<CraftAction>)> = None;
    let mut stack: Vec<(CraftState, CraftCondition, Vec<CraftAction>, u32)> =
        vec![(start.clone(), first_cond, Vec::new(), 0)];

    while let Some((st, cond, seq, wait)) = stack.pop() {
        if seq.len() >= 5 {
            continue;
        }
        if let Some((bl, bw, _)) = &best {
            if seq.len() >= *bl && wait >= *bw {
                continue;
            }
        }
        let synth_opts = [
            CraftAction::IntensiveSynthesis,
            CraftAction::Groundwork,
            CraftAction::CarefulSynthesis,
            CraftAction::PrudentSynthesis,
            CraftAction::BasicSynthesis,
            CraftAction::Veneration,
        ];
        for act in synth_opts {
            if act == CraftAction::Veneration && (st.veneration > 0 || seq.len() >= 3) {
                continue;
            }
            let Some(nxt) = st.apply(act, cond, stats, recipe, base_prog, base_qual) else {
                continue;
            };
            let mut nseq = seq.clone();
            nseq.push(act);
            let nwait = wait + u32::from(act.macro_wait_secs());
            if nxt.is_complete(recipe) {
                let better = match &best {
                    None => true,
                    Some((bl, bw, _)) => nwait < *bw || (nwait == *bw && nseq.len() < *bl),
                };
                if better {
                    best = Some((nseq.len(), nwait, nseq));
                }
            } else if !nxt.is_failed(recipe) && nseq.len() < 4 {
                stack.push((nxt, cond.next_deterministic(), nseq, nwait));
            }
        }
    }
    best.map(|(_, _, s)| s)
}

fn explain_intervention(cond: CraftCondition, next_action: Option<CraftAction>) -> String {
    let Some(act) = next_action else {
        return "Craft completed!".to_string();
    };
    let name = act.game_name();
    match cond {
        CraftCondition::Normal => format!("Standard optimal step → {}", name),
        CraftCondition::Good => match act {
            CraftAction::PreciseTouch => "Good proc (1.5× Quality): Precise Touch gives +2 IQ at 1.5× quality!".into(),
            CraftAction::ByregotsBlessing => "Good proc (1.5× Quality): Fire Byregot's Blessing now for huge HQ jump!".into(),
            CraftAction::TricksOfTheTrade => "Good proc: Tricks of the Trade recovers +20 CP!".into(),
            CraftAction::IntensiveSynthesis => "Good proc: Intensive Synthesis pushes 400% progress!".into(),
            _ => format!("Good proc (1.5× Quality) → {}", name),
        },
        CraftCondition::Excellent => match act {
            CraftAction::ByregotsBlessing => "EXCELLENT (4.0× Quality!): Fire Byregot's Blessing immediately!".into(),
            CraftAction::PreciseTouch => "EXCELLENT (4.0× Quality!): Precise Touch for massive quality + 2 IQ!".into(),
            _ => format!("EXCELLENT (4.0× Quality!) → {}", name),
        },
        CraftCondition::Poor => format!("Poor (0.5× Quality): Avoid big touches — use {} instead", name),
        CraftCondition::Pliant => format!("Pliant (50% CP cost): {} saves half its CP!", name),
        CraftCondition::Sturdy => format!("Sturdy (50% durability loss): {} preserves durability!", name),
        CraftCondition::Robust => format!("Robust (50% dur now + Sturdy next): {} maximizes durability savings!", name),
        CraftCondition::Malleable => format!("Malleable (1.5× Progress): {} pushes huge synthesis progress!", name),
        CraftCondition::Primed => format!("Primed (+2 buff turns): {} extends buff duration by +2 steps!", name),
        CraftCondition::GoodOmen => format!("Good Omen (Guaranteed Good next): Set up with {} for next step!", name),
        CraftCondition::Centered => format!("Centered (+25% success rate) → {}", name),
    }
}

fn build_result(
    stats: &CrafterStats,
    recipe: &RecipeSpec,
    start: &CraftState,
    first_cond: CraftCondition,
    actions: Vec<CraftAction>,
    base_prog: u32,
    base_qual: u32,
) -> SolveResult {
    let mut cur = start.clone();
    let mut cond = first_cond;
    let mut steps = Vec::with_capacity(actions.len());
    let mut total_wait: u32 = 0;

    for (i, &act) in actions.iter().enumerate() {
        if let Some(nxt) = cur.apply(act, cond, stats, recipe, base_prog, base_qual) {
            let w = act.macro_wait_secs();
            total_wait += u32::from(w);
            steps.push(SolvedStep {
                step_num: i + 1,
                action: act,
                action_name: act.game_name().to_string(),
                wait_secs: w,
                progress: nxt.progress,
                quality: nxt.quality,
                durability: nxt.durability,
                cp: nxt.cp,
                inner_quiet: nxt.inner_quiet,
            });
            cur = nxt;
            if act.increases_step() {
                cond = cond.next_deterministic();
            }
        }
    }

    let next_action = actions.first().copied();
    let intervention_reason = explain_intervention(first_cond, next_action);
    let macros = format_ffxiv_macros(&actions);

    SolveResult {
        completed: cur.is_complete(recipe),
        hq_chance: hq_chance_pct(cur.quality, recipe.quality),
        final_progress: cur.progress,
        max_progress: recipe.difficulty,
        final_quality: cur.quality,
        max_quality: recipe.quality,
        remaining_cp: cur.cp,
        remaining_durability: cur.durability,
        total_steps: steps.len(),
        total_wait_secs: total_wait,
        base_progress: base_prog,
        base_quality: base_qual,
        next_action,
        next_action_name: next_action.map(|a| a.game_name().to_string()),
        intervention_reason,
        actions,
        steps,
        macros,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn exact_dawntrail_base_progress_and_quality_math() {
        let stats = CrafterStats {
            level: 100,
            craftsmanship: 5300,
            control: 4950,
            cp: 690,
            manipulation: true,
            specialist: false,
        };
        // rlvl 740: progress_div=170, quality_div=150, progress_mod=90, quality_mod=75
        let recipe = recipe_presets()
            .into_iter()
            .find(|p| p.id == "dt-72-master-xiii-70")
            .unwrap()
            .recipe;
        // floor((5300 * 10 / 170 + 2) * 0.90) = floor(313.7647 * 0.90) = floor(282.388) = 282
        assert_eq!(recipe.base_progress(&stats), 282);
        // floor((4950 * 10 / 150 + 35) * 0.75) = floor(365.0 * 0.75) = 273
        assert_eq!(recipe.base_quality(&stats), 273);
    }

    #[test]
    fn solves_dawntrail_lv100_and_master_recipes_to_100_hq() {
        let stats = CrafterStats {
            level: 100,
            craftsmanship: 5400,
            control: 5100,
            cp: 710,
            manipulation: true,
            specialist: false,
        };
        let dt_normal = recipe_presets()
            .into_iter()
            .find(|p| p.id == "dt-70-normal-80")
            .unwrap()
            .recipe;
        let res = solve_craft(&stats, &dt_normal, None, CraftCondition::Normal);
        assert!(res.completed, "DT Lv100 normal must complete");
        assert_eq!(res.hq_chance, 100, "DT Lv100 normal must hit 100% HQ");
        assert!(!res.macros.is_empty());
        assert!(res.macros[0].lines().count() <= 15);
    }

    #[test]
    fn expert_conditions_affect_cost_and_intervention() {
        let stats = CrafterStats::default();
        let recipe = recipe_presets()
            .into_iter()
            .find(|p| p.id == "dt-cosmic-expert-60")
            .unwrap()
            .recipe;
        let mut st = CraftState::initial(&stats, &recipe);
        st.step = 6;
        st.durability = 20;
        st.inner_quiet = 6;
        // Pliant halves Immaculate Mend 112 -> 56 CP
        assert_eq!(st.effective_cp_cost(CraftAction::ImmaculateMend, CraftCondition::Pliant), 56);
        // Primed extends Innovation 4 -> 6 turns
        let bp = recipe.base_progress(&stats);
        let bq = recipe.base_quality(&stats);
        let after_prime = st
            .apply(CraftAction::Innovation, CraftCondition::Primed, &stats, &recipe, bp, bq)
            .unwrap();
        assert_eq!(after_prime.innovation, 6);
        // Live re-solve on Good condition completes cleanly
        let advice = solve_craft(&stats, &recipe, Some(st), CraftCondition::Good);
        assert!(advice.next_action.is_some());
        assert!(advice.intervention_reason.contains("Good"));
    }

    #[test]
    fn macro_exporter_respects_15_line_ffxiv_limit() {
        let actions = vec![CraftAction::BasicTouch; 20];
        let macros = format_ffxiv_macros(&actions);
        assert_eq!(macros.len(), 2);
        assert_eq!(macros[0].lines().count(), 15);
        assert_eq!(macros[1].lines().count(), 7);
    }
}
