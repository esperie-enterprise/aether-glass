//! Native Windows 21-Job Level-Synced Rotation Coach (parity with macOS v1.4.1):
//! - Live ABC (Always Be Casting) GCD uptime with idle decay & adaptive Skill/Spell Speed
//! - Level-sync aware across all 21 combat jobs (zero false drift on synced-out abilities)
//! - Cross-pack persistent cooldowns (resets only on wipe `33` / zone `01` / job change)
//! - Shared-cooldown groups (Upheaval/Orogeny, Carve/Abyssal, Senei/Guren, Soul Slice/Scythe, etc.)
//! - Multi-charge cooldown drift tracking (Infuriate + -5s Beast spenders, Phlegma, Living Muse, etc.)
//! - AoE & per-target DoT early-refresh suppression
//! - Live `NEXT GCD` / `WEAVE NOW` priority hints + Post-Pull XIVAnalysis Lite Grade (S/A/B/C/D)

use std::collections::{HashMap, HashSet};

#[derive(Debug, Clone)]
pub struct TrackedCooldown {
    pub name: &'static str,
    pub action_ids: &'static [&'static str],
    pub recast: f64,
    pub min_level: u32,
    pub max_charges: u32,
    pub charges_unlock_level: u32,
    pub is_burst_2m: bool,
}

#[derive(Debug, Clone)]
pub struct JobProfile {
    pub abbr: &'static str,
    pub dot_or_buff_name: &'static str,
    pub dot_ids: &'static [&'static str],
    pub dot_duration: f64,
    pub dot_is_self_buff: bool,
    pub filler_gcd: &'static str,
    pub cooldowns: &'static [TrackedCooldown],
}

#[derive(Debug, Clone)]
pub struct CooldownRuntime {
    pub name: String,
    pub recast: f64,
    pub max_charges: u32,
    pub last_used: Option<f64>,
    pub charges_used_at: Vec<f64>,
    pub total_drift: f64,
    pub ready_since: Option<f64>,
    pub is_burst_2m: bool,
}

#[derive(Debug, Clone)]
pub struct CoachAlert {
    pub text: String,
    pub severity: String, // "warn" | "info" | "good"
}

#[derive(Debug, Clone)]
pub struct PullReport {
    pub job: String,
    pub grade: &'static str,
    pub abc_pct: f64,
    pub dot_uptime_pct: f64,
    pub total_drift_secs: f64,
    pub duration_secs: f64,
    pub summary: String,
}

#[derive(Debug, Clone, Default)]
pub struct RotationCoachSnapshot {
    pub job: String,
    pub player_level: u32,
    pub in_combat: bool,
    pub abc_pct: f64,
    pub observed_gcd: f64,
    pub dot_label: String,
    pub dot_remaining: f64,
    pub next_gcd: String,
    pub weave_now: String,
    pub alerts: Vec<CoachAlert>,
    pub last_report: Option<PullReport>,
}

pub struct RotationCoachTracker {
    pub primary_player_id: String,
    pub job: String,
    pub player_level: u32,
    in_combat: bool,
    combat_started_at: Option<f64>,
    last_gcd_at: Option<f64>,
    gcd_count: u32,
    gcd_active_time: f64,
    observed_base_gcd: f64,
    dot_expires_by_target: HashMap<String, f64>,
    self_buff_expires_at: f64,
    dot_active_time: f64,
    last_tick_at: f64,
    cooldowns: Vec<CooldownRuntime>,
    last_report: Option<PullReport>,
    pull_reported: bool,
    recent_alerts: Vec<(f64, CoachAlert)>,
}

impl Default for RotationCoachTracker {
    fn default() -> Self {
        Self::new()
    }
}

impl RotationCoachTracker {
    pub fn new() -> Self {
        let mut s = Self {
            primary_player_id: String::new(),
            job: "ADV".to_string(),
            player_level: 100,
            in_combat: false,
            combat_started_at: None,
            last_gcd_at: None,
            gcd_count: 0,
            gcd_active_time: 0.0,
            observed_base_gcd: 2.50,
            dot_expires_by_target: HashMap::new(),
            self_buff_expires_at: 0.0,
            dot_active_time: 0.0,
            last_tick_at: 0.0,
            cooldowns: Vec::new(),
            last_report: None,
            pull_reported: false,
            recent_alerts: Vec::new(),
        };
        s.rebuild_cooldowns();
        s
    }

    pub fn reset_zone_or_wipe(&mut self) {
        self.in_combat = false;
        self.combat_started_at = None;
        self.last_gcd_at = None;
        self.gcd_count = 0;
        self.gcd_active_time = 0.0;
        self.dot_expires_by_target.clear();
        self.self_buff_expires_at = 0.0;
        self.dot_active_time = 0.0;
        self.recent_alerts.clear();
        self.pull_reported = false;
        self.rebuild_cooldowns();
    }

    /// Ends a trash pack cleanly while preserving active CDs & self-buffs across packs (v1.4.1).
    fn finish_pull_keep_cds(&mut self, now: f64) {
        if self.in_combat && !self.pull_reported {
            if let Some(start) = self.combat_started_at {
                let dur = (now - start).max(0.0);
                if dur >= 15.0 && self.gcd_count >= 5 {
                    let abc = self.compute_live_abc(now);
                    let dot_pct = if dur > 1.0 {
                        (self.dot_active_time / dur * 100.0).clamp(0.0, 100.0)
                    } else {
                        100.0
                    };
                    let drift: f64 = self.cooldowns.iter().map(|c| c.total_drift).sum();
                    let grade = if abc >= 95.0 && drift <= 6.0 {
                        "S"
                    } else if abc >= 90.0 && drift <= 15.0 {
                        "A"
                    } else if abc >= 82.0 {
                        "B"
                    } else if abc >= 70.0 {
                        "C"
                    } else {
                        "D"
                    };
                    self.last_report = Some(PullReport {
                        job: self.job.clone(),
                        grade,
                        abc_pct: abc,
                        dot_uptime_pct: dot_pct,
                        total_drift_secs: drift,
                        duration_secs: dur,
                        summary: format!(
                            "Grade {grade} · ABC {abc:.1}% · Drift {drift:.1}s ({:.0}s)",
                            dur
                        ),
                    });
                    self.pull_reported = true;
                }
            }
        }
        self.in_combat = false;
        self.combat_started_at = None;
        self.last_gcd_at = None;
        self.gcd_count = 0;
        self.gcd_active_time = 0.0;
        self.dot_expires_by_target.clear();
        self.dot_active_time = 0.0;
        for cd in &mut self.cooldowns {
            cd.ready_since = None;
            cd.total_drift = 0.0;
        }
    }

    fn set_job_and_level(&mut self, new_job: Option<&str>, new_level: Option<u32>) -> bool {
        let mut changed = false;
        if let Some(j) = new_job {
            let up = j.trim().to_ascii_uppercase();
            if !up.is_empty() && up != "ADV" && up != self.job {
                self.job = up;
                self.observed_base_gcd = default_job_gcd(&self.job);
                changed = true;
            }
        }
        if let Some(lvl) = new_level {
            if lvl >= 1 && lvl <= 100 && lvl != self.player_level {
                self.player_level = lvl;
                changed = true;
            }
        }
        if changed {
            self.rebuild_cooldowns();
        }
        changed
    }

    fn rebuild_cooldowns(&mut self) {
        let Some(prof) = job_profile(&self.job) else {
            self.cooldowns.clear();
            return;
        };
        let mut prev: HashMap<String, CooldownRuntime> = self
            .cooldowns
            .drain(..)
            .map(|c| (c.name.clone(), c))
            .collect();
        self.cooldowns = prof
            .cooldowns
            .iter()
            .filter(|c| self.player_level >= c.min_level)
            .map(|c| {
                let charges = if c.max_charges > 1 && self.player_level >= c.charges_unlock_level {
                    c.max_charges
                } else {
                    1
                };
                if let Some(mut old) = prev.remove(c.name) {
                    old.max_charges = charges;
                    old
                } else {
                    CooldownRuntime {
                        name: c.name.to_string(),
                        recast: c.recast,
                        max_charges: charges,
                        last_used: None,
                        charges_used_at: Vec::new(),
                        total_drift: 0.0,
                        ready_since: None,
                        is_burst_2m: c.is_burst_2m,
                    }
                }
            })
            .collect();
    }

    pub fn process_ws_message(&mut self, text: &str, now: f64) -> bool {
        if text.contains("\"ChangePrimaryPlayer\"") {
            if let Ok(v) = serde_json::from_str::<serde_json::Value>(text) {
                if let Some(id_num) = v.get("charID").and_then(|x| x.as_u64()) {
                    self.primary_player_id = format!("{id_num:08X}");
                    return true;
                }
            }
            return false;
        }
        if text.contains("\"onPlayerChangedEvent\"") {
            if let Ok(v) = serde_json::from_str::<serde_json::Value>(text) {
                if let Some(det) = v.get("detail") {
                    if let Some(id_num) = det.get("id").and_then(|x| x.as_u64()) {
                        self.primary_player_id = format!("{id_num:08X}");
                    }
                    let j = det.get("job").and_then(|x| x.as_str());
                    let lvl = det.get("level").and_then(|x| x.as_u64()).map(|x| x as u32);
                    return self.set_job_and_level(j, lvl);
                }
            }
            return false;
        }
        if text.contains("\"LogLine\"") {
            if let Ok(v) = serde_json::from_str::<serde_json::Value>(text) {
                if let Some(arr) = v.get("line").and_then(|x| x.as_array()) {
                    let fields: Vec<&str> = arr.iter().filter_map(|x| x.as_str()).collect();
                    return self.process_fields(&fields, now);
                }
            }
        }
        false
    }

    pub fn process_raw_line(&mut self, line: &str, now: f64) -> bool {
        let fields: Vec<&str> = line.split('|').collect();
        self.process_fields(&fields, now)
    }

    fn process_fields(&mut self, f: &[&str], now: f64) -> bool {
        if f.len() < 3 {
            return false;
        }
        match f[0] {
            "01" => {
                self.reset_zone_or_wipe();
                true
            }
            "02" if f.len() >= 4 => {
                self.primary_player_id = norm_id(f[2]);
                false
            }
            "03" if f.len() >= 6 => {
                let id = norm_id(f[2]);
                if id == self.primary_player_id {
                    let job_id = u32::from_str_radix(f[4].trim(), 16).unwrap_or(0);
                    let lvl = u32::from_str_radix(f[5].trim(), 16).unwrap_or(0);
                    return self.set_job_and_level(job_id_to_abbr(job_id), if lvl > 0 { Some(lvl) } else { None });
                }
                false
            }
            "33" if f.len() >= 4 => {
                let cmd = f[3].trim().to_ascii_uppercase();
                if cmd == "40000005" || cmd == "4000000F" || cmd == "40000010" || cmd == "40000012" {
                    self.reset_zone_or_wipe();
                    return true;
                }
                false
            }
            "260" if f.len() >= 3 => {
                let in_c = f[2].trim() == "1";
                if in_c && !self.in_combat {
                    self.in_combat = true;
                    self.combat_started_at = Some(now);
                    self.last_tick_at = now;
                    self.pull_reported = false;
                    return true;
                } else if !in_c && self.in_combat {
                    self.finish_pull_keep_cds(now);
                    return true;
                }
                false
            }
            "21" | "22" if f.len() >= 8 => {
                let src_id = norm_id(f[2]);
                if self.primary_player_id.is_empty() || src_id != self.primary_player_id {
                    return false;
                }
                let ab_id = f[4].trim().to_ascii_uppercase();
                let ab_name = f[5];
                let tgt_id = norm_id(f[6]);

                // Strict item / auto-attack / non-combat filter (v1.3.2)
                if is_ignored_action(&ab_id, ab_name) {
                    return false;
                }

                // Start dummy/combat tracking if attacking an NPC target (`40xxxxxx`)
                if !self.in_combat && tgt_id.starts_with("40") {
                    self.in_combat = true;
                    self.combat_started_at = Some(now);
                    self.last_tick_at = now;
                    self.pull_reported = false;
                }

                // Advance active time accounting
                if self.in_combat && self.last_tick_at > 0.0 {
                    let dt = (now - self.last_tick_at).clamp(0.0, 5.0);
                    if self.has_active_dot_or_buff(now) {
                        self.dot_active_time += dt;
                    }
                    self.last_tick_at = now;
                }

                // WAR Beast spenders reduce Infuriate CD by 5s (v1.3.3)
                if self.job == "WAR" && matches!(ab_id.as_str(), "DD8" | "DFB" | "4053" | "4054") {
                    if let Some(inf) = self.cooldowns.iter_mut().find(|c| c.name == "Infuriate") {
                        for ts in &mut inf.charges_used_at {
                            *ts -= 5.0;
                        }
                        if let Some(ref mut lu) = inf.last_used {
                            *lu -= 5.0;
                        }
                    }
                }

                // Cooldown usage tracking (supports pre-pull pops, shared CDs & multi-charge)
                let mut drift_alerts: Vec<String> = Vec::new();
                if let Some(prof) = job_profile(&self.job) {
                    for (idx, spec) in prof
                        .cooldowns
                        .iter()
                        .filter(|c| self.player_level >= c.min_level)
                        .enumerate()
                    {
                        if spec.action_ids.contains(&ab_id.as_str()) {
                            if let Some(rt) = self.cooldowns.get_mut(idx) {
                                // Prune recharged charges first
                                rt.charges_used_at.retain(|&t| now - t < rt.recast);
                                if let Some(ready_at) = rt.ready_since.take() {
                                    let d = (now - ready_at).max(0.0);
                                    if d > 2.5 {
                                        rt.total_drift += d;
                                        drift_alerts.push(format!("{} drifted {:.1}s", rt.name, d));
                                    }
                                }
                                rt.last_used = Some(now);
                                rt.charges_used_at.push(now);
                            }
                        }
                    }
                    for msg in drift_alerts {
                        self.push_alert(now, msg, "warn");
                    }

                    // DoT / Self-Buff tracking with AoE/multi-target early-refresh suppression (v1.4.1)
                    if prof.dot_ids.contains(&ab_id.as_str()) {
                        let is_aoe_passive = is_aoe_or_passive_refresh(&ab_id);
                        if prof.dot_is_self_buff {
                            let rem = (self.self_buff_expires_at - now).max(0.0);
                            if !is_aoe_passive && rem > 10.0 && self.in_combat {
                                self.push_alert(
                                    now,
                                    format!("Early {} refresh ({:.0}s left)", prof.dot_or_buff_name, rem),
                                    "info",
                                );
                            }
                            self.self_buff_expires_at = (now + prof.dot_duration).min(now + 60.0);
                        } else if tgt_id.starts_with("40") {
                            let prev_rem = self
                                .dot_expires_by_target
                                .get(&tgt_id)
                                .map(|&e| (e - now).max(0.0))
                                .unwrap_or(0.0);
                            if !is_aoe_passive && prev_rem > 5.0 && self.in_combat {
                                self.push_alert(
                                    now,
                                    format!("Early {} refresh ({:.0}s left)", prof.dot_or_buff_name, prev_rem),
                                    "info",
                                );
                            }
                            self.dot_expires_by_target
                                .insert(tgt_id.clone(), now + prof.dot_duration);
                        }
                    }
                }

                // GCD ABC tracking (only for GCD weaponskills/spells, never oGCDs)
                if !is_known_ogcd(&ab_id) && self.in_combat {
                    if let Some(prev) = self.last_gcd_at {
                        let gap = now - prev;
                        if (1.85..=2.55).contains(&gap) {
                            // Exponential moving average for Skill/Spell Speed
                            self.observed_base_gcd = self.observed_base_gcd * 0.7 + gap * 0.3;
                        }
                        if gap >= 1.3 {
                            self.gcd_active_time += gap.min(self.observed_base_gcd);
                            self.gcd_count += 1;
                            self.last_gcd_at = Some(now);
                        }
                    } else {
                        self.gcd_count += 1;
                        self.gcd_active_time += self.observed_base_gcd;
                        self.last_gcd_at = Some(now);
                    }
                }
                true
            }
            _ => false,
        }
    }

    fn has_active_dot_or_buff(&self, now: f64) -> bool {
        let Some(prof) = job_profile(&self.job) else {
            return true;
        };
        if prof.dot_is_self_buff {
            self.self_buff_expires_at > now
        } else {
            self.dot_expires_by_target.values().any(|&e| e > now)
        }
    }

    fn push_alert(&mut self, now: f64, text: String, severity: &str) {
        self.recent_alerts.retain(|(t, _)| now - *t < 6.0);
        self.recent_alerts.insert(
            0,
            (
                now,
                CoachAlert {
                    text,
                    severity: severity.to_string(),
                },
            ),
        );
        self.recent_alerts.truncate(3);
    }

    pub fn compute_live_abc(&self, now: f64) -> f64 {
        let Some(start) = self.combat_started_at else {
            return 100.0;
        };
        let elapsed = (now - start).max(self.observed_base_gcd);
        let tail_credit = self
            .last_gcd_at
            .map(|l| (now - l).clamp(0.0, self.observed_base_gcd))
            .unwrap_or(0.0);
        // Active time already credited the last GCD's base window, so only decay when idle > base GCD
        let effective = if let Some(l) = self.last_gcd_at {
            let idle = now - l;
            if idle > self.observed_base_gcd {
                self.gcd_active_time
            } else {
                self.gcd_active_time.min(elapsed)
            }
        } else {
            tail_credit
        };
        (effective / elapsed * 100.0).clamp(0.0, 100.0)
    }

    pub fn snapshot(&mut self, now: f64) -> RotationCoachSnapshot {
        // Auto-timeout striking dummy after 12s of no GCDs
        if self.in_combat {
            if let Some(last) = self.last_gcd_at {
                if now - last > 12.0 {
                    self.finish_pull_keep_cds(now);
                }
            }
        }

        // Update ready_since for drift tracking when in combat (multi-charge aware!)
        let mut ready_weaves: Vec<String> = Vec::new();
        if self.in_combat {
            for cd in &mut self.cooldowns {
                cd.charges_used_at.retain(|&t| now - t < cd.recast);
                let charges_avail = cd.max_charges.saturating_sub(cd.charges_used_at.len() as u32);
                if charges_avail == cd.max_charges {
                    // All charges full -> capping/drifting if unused!
                    if cd.ready_since.is_none() {
                        cd.ready_since = Some(now);
                    }
                    ready_weaves.push(cd.name.clone());
                } else {
                    cd.ready_since = None;
                }
            }
        }

        self.recent_alerts.retain(|(t, _)| now - *t < 6.0);

        let (dot_label, dot_remaining, next_gcd) = if let Some(prof) = job_profile(&self.job) {
            let rem = if prof.dot_is_self_buff {
                (self.self_buff_expires_at - now).max(0.0)
            } else {
                self.dot_expires_by_target
                    .values()
                    .map(|&e| (e - now).max(0.0))
                    .fold(0.0f64, f64::max)
            };
            let next = if !prof.dot_or_buff_name.is_empty() && rem <= 3.0 && self.in_combat {
                format!("Refresh {}", prof.dot_or_buff_name)
            } else {
                prof.filler_gcd.to_string()
            };
            (prof.dot_or_buff_name.to_string(), rem, next)
        } else {
            ("—".to_string(), 0.0, "Keep Rolling GCD".to_string())
        };

        let weave_now = if ready_weaves.is_empty() {
            "On Cooldown".to_string()
        } else {
            ready_weaves.into_iter().take(2).collect::<Vec<_>>().join(" · ")
        };

        let mut alerts: Vec<CoachAlert> = self.recent_alerts.iter().map(|(_, a)| a.clone()).collect();
        if self.in_combat {
            for cd in &self.cooldowns {
                if let Some(rs) = cd.ready_since {
                    let wait = now - rs;
                    if wait >= 3.0 {
                        alerts.insert(
                            0,
                            CoachAlert {
                                text: format!("{} READY ({:.0}s drift)", cd.name, wait),
                                severity: "warn".to_string(),
                            },
                        );
                    }
                }
            }
            alerts.truncate(3);
        }

        RotationCoachSnapshot {
            job: self.job.clone(),
            player_level: self.player_level,
            in_combat: self.in_combat,
            abc_pct: self.compute_live_abc(now),
            observed_gcd: self.observed_base_gcd,
            dot_label,
            dot_remaining,
            next_gcd,
            weave_now,
            alerts,
            last_report: self.last_report.clone(),
        }
    }
}

fn norm_id(raw: &str) -> String {
    let t = raw.trim().to_ascii_uppercase();
    if t.is_empty() {
        t
    } else if t.len() < 8 && t.chars().all(|c| c.is_ascii_hexdigit()) {
        format!("{:0>8}", t)
    } else {
        t
    }
}

fn is_ignored_action(ab_id: &str, ab_name: &str) -> bool {
    if ab_id == "07" || ab_id == "7" || ab_id == "08" || ab_id == "8" || ab_id == "03" || ab_id == "3" {
        return true; // Attack, Shot, Sprint
    }
    if ab_id.starts_with("ITEM_") {
        return true;
    }
    if let Ok(num) = u32::from_str_radix(ab_id, 16) {
        if num >= 0x200_0000 {
            return true; // Items / potions / food
        }
    }
    matches!(
        ab_name,
        "Attack" | "Shot" | "Sprint" | "Teleport" | "Return" | "Mount" | "Dismount" | "Duty Action I" | "Duty Action II"
    )
}

fn is_aoe_or_passive_refresh(ab_id: &str) -> bool {
    matches!(
        ab_id,
        "404E" // WAR Mythril Tempest
            | "1CE5" // WAR Inner Release
            | "4059" // MNK Four-Point Fury
            | "5F3C" // RPR Whorl of Death
            | "1CE7" // DRG Sonic Thrust
            | "1D3C" // SAM Mangetsu
            | "1D3D" // SAM Oka
            | "1D13" // BLM Thunder II
            | "1D14" // BLM Thunder IV
            | "9079" // BLM High Thunder II
    )
}

fn is_known_ogcd(ab_id: &str) -> bool {
    static OGCDS: std::sync::OnceLock<HashSet<&'static str>> = std::sync::OnceLock::new();
    let set = OGCDS.get_or_init(|| {
        [
            // Tanks
            "14", "17", "1CEE", "1CF2", "3F12", "6494", "1CE5", "1CE6", "34", "1CE7", "6498",
            "E2D", "E3B", "3F0E", "649C", "3F23", "3F27", "3F28", "3F29", "3F2C", "3F2D",
            // Healers
            "8C", "DF3", "1D09", "E08", "A7", "1D0C", "4098", "1D11", "40A8", "6507", "5EE9",
            "5EEF", "5EF0", "90AF", "90B5",
            // Melee
            "1CE4", "1D48", "3F39", "64A6", "55", "DF7", "DF8", "1CEB", "1CEC", "3F40", "64AA",
            "8CA", "8CE", "8D2", "8D8", "DFC", "1D4E", "1D42", "1D45", "1D47", "4065", "5F55",
            "5F58", "5F5A", "875A", "8763",
            // Ranged
            "65", "72", "75", "DFB", "1CEF", "3F47", "64B9", "B44", "B48", "B4A", "1CFF", "4077",
            "3E8B", "3E8D", "3E8E", "3E8F",
            // Casters
            "9E", "DF5", "1D01", "64C4", "A5", "DFC", "64CC", "1D5C", "1D5E", "1D60", "1D61",
            "8774", "877A", "8781", "8782", "8785", "8786",
            // Role
            "1D6B", "1D6E", "1D71", "1D73", "1D77", "1D7A", "1D88", "1D8A",
        ]
        .into_iter()
        .collect()
    });
    set.contains(ab_id)
}

fn default_job_gcd(job: &str) -> f64 {
    match job {
        "MNK" => 1.94,
        "NIN" | "VPR" => 2.12,
        "SAM" => 2.14,
        "GNB" => 2.40,
        _ => 2.50,
    }
}

fn job_id_to_abbr(id: u32) -> Option<&'static str> {
    Some(match id {
        1 | 19 => "PLD",
        3 | 21 => "WAR",
        32 => "DRK",
        37 => "GNB",
        6 | 24 => "WHM",
        28 => "SCH",
        33 => "AST",
        40 => "SGE",
        2 | 20 => "MNK",
        4 | 22 => "DRG",
        29 | 30 => "NIN",
        34 => "SAM",
        39 => "RPR",
        41 => "VPR",
        5 | 23 => "BRD",
        31 => "MCH",
        38 => "DNC",
        7 | 25 => "BLM",
        26 | 27 => "SMN",
        35 => "RDM",
        42 => "PCT",
        _ => return None,
    })
}

// Compact 21-job level-synced database (aligned with macOS RotationJobDatabase.swift)
static WAR_CDS: &[TrackedCooldown] = &[
    TrackedCooldown { name: "Inner Release", action_ids: &["1CE5", "26"], recast: 60.0, min_level: 6, max_charges: 1, charges_unlock_level: 100, is_burst_2m: false },
    TrackedCooldown { name: "Infuriate", action_ids: &["34"], recast: 60.0, min_level: 50, max_charges: 2, charges_unlock_level: 74, is_burst_2m: false },
    TrackedCooldown { name: "Upheaval/Orogeny", action_ids: &["1CE7", "6498"], recast: 30.0, min_level: 64, max_charges: 1, charges_unlock_level: 100, is_burst_2m: false },
];
static PLD_CDS: &[TrackedCooldown] = &[
    TrackedCooldown { name: "Fight or Flight", action_ids: &["14"], recast: 60.0, min_level: 2, max_charges: 1, charges_unlock_level: 100, is_burst_2m: false },
    TrackedCooldown { name: "Imperator/Req", action_ids: &["1CEE", "9039"], recast: 60.0, min_level: 68, max_charges: 1, charges_unlock_level: 100, is_burst_2m: false },
    TrackedCooldown { name: "Circle of Scorn", action_ids: &["17"], recast: 30.0, min_level: 50, max_charges: 1, charges_unlock_level: 100, is_burst_2m: false },
    TrackedCooldown { name: "Expiacion/Spirits", action_ids: &["1D", "6493"], recast: 30.0, min_level: 30, max_charges: 1, charges_unlock_level: 100, is_burst_2m: false },
];
static DRK_CDS: &[TrackedCooldown] = &[
    TrackedCooldown { name: "Delirium/Blood", action_ids: &["1CEE", "E29", "1CE8"], recast: 60.0, min_level: 35, max_charges: 1, charges_unlock_level: 100, is_burst_2m: false },
    TrackedCooldown { name: "Living Shadow", action_ids: &["4058"], recast: 120.0, min_level: 80, max_charges: 1, charges_unlock_level: 100, is_burst_2m: true },
    TrackedCooldown { name: "Carve/Abyssal", action_ids: &["E3B", "E39"], recast: 60.0, min_level: 56, max_charges: 1, charges_unlock_level: 100, is_burst_2m: false },
    TrackedCooldown { name: "Shadowbringer", action_ids: &["649D"], recast: 60.0, min_level: 90, max_charges: 2, charges_unlock_level: 90, is_burst_2m: false },
];
static GNB_CDS: &[TrackedCooldown] = &[
    TrackedCooldown { name: "No Mercy", action_ids: &["3F23"], recast: 60.0, min_level: 2, max_charges: 1, charges_unlock_level: 100, is_burst_2m: false },
    TrackedCooldown { name: "Bloodfest", action_ids: &["3F29"], recast: 120.0, min_level: 76, max_charges: 1, charges_unlock_level: 100, is_burst_2m: true },
    TrackedCooldown { name: "Gnashing Fang", action_ids: &["3F12"], recast: 30.0, min_level: 60, max_charges: 1, charges_unlock_level: 100, is_burst_2m: false },
];
static SGE_CDS: &[TrackedCooldown] = &[
    TrackedCooldown { name: "Phlegma", action_ids: &["5EE5", "5EF3", "5EF9"], recast: 40.0, min_level: 26, max_charges: 2, charges_unlock_level: 26, is_burst_2m: false },
    TrackedCooldown { name: "Psyche", action_ids: &["90B5"], recast: 60.0, min_level: 92, max_charges: 1, charges_unlock_level: 100, is_burst_2m: false },
];
static WHM_CDS: &[TrackedCooldown] = &[
    TrackedCooldown { name: "Presence of Mind", action_ids: &["88"], recast: 120.0, min_level: 30, max_charges: 1, charges_unlock_level: 100, is_burst_2m: true },
    TrackedCooldown { name: "Assize", action_ids: &["DF3"], recast: 40.0, min_level: 56, max_charges: 1, charges_unlock_level: 100, is_burst_2m: false },
];
static SCH_CDS: &[TrackedCooldown] = &[
    TrackedCooldown { name: "Chain Stratagem", action_ids: &["1D0C"], recast: 120.0, min_level: 66, max_charges: 1, charges_unlock_level: 100, is_burst_2m: true },
    TrackedCooldown { name: "Aetherflow", action_ids: &["A6"], recast: 60.0, min_level: 45, max_charges: 1, charges_unlock_level: 100, is_burst_2m: false },
];
static AST_CDS: &[TrackedCooldown] = &[
    TrackedCooldown { name: "Divination", action_ids: &["40A8"], recast: 120.0, min_level: 50, max_charges: 1, charges_unlock_level: 100, is_burst_2m: true },
    TrackedCooldown { name: "Lightspeed", action_ids: &["E16"], recast: 60.0, min_level: 6, max_charges: 2, charges_unlock_level: 68, is_burst_2m: false },
];
static PCT_CDS: &[TrackedCooldown] = &[
    TrackedCooldown { name: "Starry Muse", action_ids: &["8773"], recast: 120.0, min_level: 70, max_charges: 1, charges_unlock_level: 100, is_burst_2m: true },
    TrackedCooldown { name: "Living Muse", action_ids: &["876F", "8770", "8771", "8772"], recast: 40.0, min_level: 30, max_charges: 3, charges_unlock_level: 30, is_burst_2m: false },
    TrackedCooldown { name: "Striking Muse", action_ids: &["8775"], recast: 60.0, min_level: 50, max_charges: 2, charges_unlock_level: 50, is_burst_2m: false },
];
static MNK_CDS: &[TrackedCooldown] = &[
    TrackedCooldown { name: "Riddle of Fire", action_ids: &["1CE3"], recast: 60.0, min_level: 68, max_charges: 1, charges_unlock_level: 100, is_burst_2m: false },
    TrackedCooldown { name: "Brotherhood", action_ids: &["1CE4"], recast: 120.0, min_level: 70, max_charges: 1, charges_unlock_level: 100, is_burst_2m: true },
];
static DRG_CDS: &[TrackedCooldown] = &[
    TrackedCooldown { name: "Lance Charge", action_ids: &["55"], recast: 60.0, min_level: 30, max_charges: 1, charges_unlock_level: 100, is_burst_2m: false },
    TrackedCooldown { name: "Battle Litany", action_ids: &["DF9"], recast: 120.0, min_level: 52, max_charges: 1, charges_unlock_level: 100, is_burst_2m: true },
    TrackedCooldown { name: "High Jump", action_ids: &["405E", "5C"], recast: 30.0, min_level: 30, max_charges: 1, charges_unlock_level: 100, is_burst_2m: false },
];
static NIN_CDS: &[TrackedCooldown] = &[
    TrackedCooldown { name: "Kunai/Trick", action_ids: &["8D2", "905E"], recast: 60.0, min_level: 18, max_charges: 1, charges_unlock_level: 100, is_burst_2m: false },
    TrackedCooldown { name: "Dokumori/Mug", action_ids: &["8C8", "905D"], recast: 120.0, min_level: 15, max_charges: 1, charges_unlock_level: 100, is_burst_2m: true },
];
static SAM_CDS: &[TrackedCooldown] = &[
    TrackedCooldown { name: "Meikyo Shisui", action_ids: &["1D4B"], recast: 55.0, min_level: 50, max_charges: 2, charges_unlock_level: 88, is_burst_2m: false },
    TrackedCooldown { name: "Ikishoten", action_ids: &["4062"], recast: 120.0, min_level: 68, max_charges: 1, charges_unlock_level: 100, is_burst_2m: true },
    TrackedCooldown { name: "Senei/Guren", action_ids: &["4061", "1D48"], recast: 60.0, min_level: 70, max_charges: 1, charges_unlock_level: 100, is_burst_2m: false },
];
static RPR_CDS: &[TrackedCooldown] = &[
    TrackedCooldown { name: "Arcane Circle", action_ids: &["5F55"], recast: 120.0, min_level: 72, max_charges: 1, charges_unlock_level: 100, is_burst_2m: true },
    TrackedCooldown { name: "Soul Slice/Scythe", action_ids: &["5F3C", "5F3D"], recast: 30.0, min_level: 60, max_charges: 2, charges_unlock_level: 78, is_burst_2m: false },
];
static VPR_CDS: &[TrackedCooldown] = &[
    TrackedCooldown { name: "Serpent's Ire", action_ids: &["8757"], recast: 120.0, min_level: 86, max_charges: 1, charges_unlock_level: 100, is_burst_2m: true },
    TrackedCooldown { name: "Vicewinder/Pit", action_ids: &["873B", "8740"], recast: 40.0, min_level: 65, max_charges: 2, charges_unlock_level: 65, is_burst_2m: false },
];
static BRD_CDS: &[TrackedCooldown] = &[
    TrackedCooldown { name: "Raging Strikes", action_ids: &["65"], recast: 120.0, min_level: 4, max_charges: 1, charges_unlock_level: 100, is_burst_2m: true },
    TrackedCooldown { name: "Battle Voice", action_ids: &["76"], recast: 120.0, min_level: 50, max_charges: 1, charges_unlock_level: 100, is_burst_2m: true },
];
static MCH_CDS: &[TrackedCooldown] = &[
    TrackedCooldown { name: "Wildfire", action_ids: &["B3E"], recast: 120.0, min_level: 45, max_charges: 1, charges_unlock_level: 100, is_burst_2m: true },
    TrackedCooldown { name: "Drill/Bioblaster", action_ids: &["4072", "4073"], recast: 20.0, min_level: 58, max_charges: 2, charges_unlock_level: 98, is_burst_2m: false },
];
static DNC_CDS: &[TrackedCooldown] = &[
    TrackedCooldown { name: "Technical Step", action_ids: &["3E7E"], recast: 120.0, min_level: 70, max_charges: 1, charges_unlock_level: 100, is_burst_2m: true },
    TrackedCooldown { name: "Standard Step", action_ids: &["3E7D"], recast: 30.0, min_level: 15, max_charges: 1, charges_unlock_level: 100, is_burst_2m: false },
    TrackedCooldown { name: "Devilment", action_ids: &["3E8B"], recast: 120.0, min_level: 62, max_charges: 1, charges_unlock_level: 100, is_burst_2m: true },
];
static BLM_CDS: &[TrackedCooldown] = &[
    TrackedCooldown { name: "Ley Lines", action_ids: &["DF5"], recast: 120.0, min_level: 52, max_charges: 2, charges_unlock_level: 98, is_burst_2m: true },
    TrackedCooldown { name: "Amplifier", action_ids: &["64C4"], recast: 120.0, min_level: 86, max_charges: 1, charges_unlock_level: 100, is_burst_2m: true },
];
static SMN_CDS: &[TrackedCooldown] = &[
    TrackedCooldown { name: "Searing Light", action_ids: &["64B4"], recast: 120.0, min_level: 66, max_charges: 1, charges_unlock_level: 100, is_burst_2m: true },
    TrackedCooldown { name: "Energy Drain/Siphon", action_ids: &["407C", "407E"], recast: 60.0, min_level: 10, max_charges: 1, charges_unlock_level: 100, is_burst_2m: false },
];
static RDM_CDS: &[TrackedCooldown] = &[
    TrackedCooldown { name: "Embolden", action_ids: &["1D60"], recast: 120.0, min_level: 58, max_charges: 1, charges_unlock_level: 100, is_burst_2m: true },
    TrackedCooldown { name: "Manafication", action_ids: &["1D61"], recast: 110.0, min_level: 60, max_charges: 1, charges_unlock_level: 100, is_burst_2m: true },
    TrackedCooldown { name: "Fleche", action_ids: &["1D5D"], recast: 25.0, min_level: 45, max_charges: 1, charges_unlock_level: 100, is_burst_2m: false },
];

pub fn job_profile(abbr: &str) -> Option<JobProfile> {
    Some(match abbr {
        "WAR" => JobProfile { abbr: "WAR", dot_or_buff_name: "Surging Tempest", dot_ids: &["2D", "404E", "1CE5"], dot_duration: 30.0, dot_is_self_buff: true, filler_gcd: "Storm's Path / Fell Cleave", cooldowns: WAR_CDS },
        "PLD" => JobProfile { abbr: "PLD", dot_or_buff_name: "Goring Blade", dot_ids: &["DD2"], dot_duration: 60.0, dot_is_self_buff: false, filler_gcd: "Royal Authority / Blades", cooldowns: PLD_CDS },
        "DRK" => JobProfile { abbr: "DRK", dot_or_buff_name: "Darkside", dot_ids: &["4053", "4054", "E2D"], dot_duration: 30.0, dot_is_self_buff: true, filler_gcd: "Souleater / Bloodspiller", cooldowns: DRK_CDS },
        "GNB" => JobProfile { abbr: "GNB", dot_or_buff_name: "Sonic Break", dot_ids: &["3F19"], dot_duration: 30.0, dot_is_self_buff: false, filler_gcd: "Solid Barrel / Burst Strike", cooldowns: GNB_CDS },
        "SGE" => JobProfile { abbr: "SGE", dot_or_buff_name: "Eukrasian Dosis", dot_ids: &["5EE3", "5EF4", "5EFA"], dot_duration: 30.0, dot_is_self_buff: false, filler_gcd: "Dosis / Phlegma", cooldowns: SGE_CDS },
        "WHM" => JobProfile { abbr: "WHM", dot_or_buff_name: "Dia", dot_ids: &["79", "84", "4094"], dot_duration: 30.0, dot_is_self_buff: false, filler_gcd: "Glare / Afflatus Misery", cooldowns: WHM_CDS },
        "SCH" => JobProfile { abbr: "SCH", dot_or_buff_name: "Biolysis", dot_ids: &["B2", "B3", "409C"], dot_duration: 30.0, dot_is_self_buff: false, filler_gcd: "Broil", cooldowns: SCH_CDS },
        "AST" => JobProfile { abbr: "AST", dot_or_buff_name: "Combust", dot_ids: &["E0F", "E18", "40AA"], dot_duration: 30.0, dot_is_self_buff: false, filler_gcd: "Fall Malefic", cooldowns: AST_CDS },
        "PCT" => JobProfile { abbr: "PCT", dot_or_buff_name: "Canvas / Palette", dot_ids: &["8773"], dot_duration: 20.0, dot_is_self_buff: true, filler_gcd: "Aetherhues / Subtractive", cooldowns: PCT_CDS },
        "MNK" => JobProfile { abbr: "MNK", dot_or_buff_name: "Demolish / Fury", dot_ids: &["42", "4059"], dot_duration: 18.0, dot_is_self_buff: false, filler_gcd: "Leaping Opo / Pouncing Coeurl", cooldowns: MNK_CDS },
        "DRG" => JobProfile { abbr: "DRG", dot_or_buff_name: "Chaotic Spring", dot_ids: &["58", "64A8"], dot_duration: 24.0, dot_is_self_buff: false, filler_gcd: "Heavens' Thrust / Chaotic Spring", cooldowns: DRG_CDS },
        "NIN" => JobProfile { abbr: "NIN", dot_or_buff_name: "Huton", dot_ids: &["8DC", "9059"], dot_duration: 60.0, dot_is_self_buff: true, filler_gcd: "Aeolian Edge / Raiton", cooldowns: NIN_CDS },
        "SAM" => JobProfile { abbr: "SAM", dot_or_buff_name: "Higanbana", dot_ids: &["1D41"], dot_duration: 60.0, dot_is_self_buff: false, filler_gcd: "Midare / Sen Combo", cooldowns: SAM_CDS },
        "RPR" => JobProfile { abbr: "RPR", dot_or_buff_name: "Death's Design", dot_ids: &["5F39", "5F3C"], dot_duration: 30.0, dot_is_self_buff: false, filler_gcd: "Gibbet / Gallows / Enshroud", cooldowns: RPR_CDS },
        "VPR" => JobProfile { abbr: "VPR", dot_or_buff_name: "Noxious Gnash", dot_ids: &["8731", "873B"], dot_duration: 20.0, dot_is_self_buff: false, filler_gcd: "Reawaken / Twinfang Combo", cooldowns: VPR_CDS },
        "BRD" => JobProfile { abbr: "BRD", dot_or_buff_name: "Caustic / Stormbite", dot_ids: &["1CE8", "1CE9", "DE8"], dot_duration: 45.0, dot_is_self_buff: false, filler_gcd: "Burst Shot / Refulgent", cooldowns: BRD_CDS },
        "MCH" => JobProfile { abbr: "MCH", dot_or_buff_name: "Hypercharge", dot_ids: &["4075"], dot_duration: 10.0, dot_is_self_buff: true, filler_gcd: "Heated Combo / Drill", cooldowns: MCH_CDS },
        "DNC" => JobProfile { abbr: "DNC", dot_or_buff_name: "Standard Finish", dot_ids: &["3E7D", "3F43"], dot_duration: 60.0, dot_is_self_buff: true, filler_gcd: "Cascade / Fountain / Saber", cooldowns: DNC_CDS },
        "BLM" => JobProfile { abbr: "BLM", dot_or_buff_name: "High Thunder", dot_ids: &["90", "1D13", "1D14", "9078", "9079"], dot_duration: 30.0, dot_is_self_buff: false, filler_gcd: "Fire IV / Despair / Xenoglossy", cooldowns: BLM_CDS },
        "SMN" => JobProfile { abbr: "SMN", dot_or_buff_name: "Trance", dot_ids: &["1D03", "64B3"], dot_duration: 15.0, dot_is_self_buff: true, filler_gcd: "Gemshine / Astral Impulse", cooldowns: SMN_CDS },
        "RDM" => JobProfile { abbr: "RDM", dot_or_buff_name: "Dualcast", dot_ids: &["1D60"], dot_duration: 20.0, dot_is_self_buff: true, filler_gcd: "Jolt / Verfire / Melee Combo", cooldowns: RDM_CDS },
        _ => return None,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn level_sync_filters_locked_cooldowns() {
        let mut c = RotationCoachTracker::new();
        c.process_raw_line("02|ts|10000001|Me|h", 1.0);
        // SGE (0x28 = 40) at level 50 (0x32) -> Psyche (lvl 92) must be excluded!
        c.process_raw_line("03|ts|10000001|Me|28|32|0", 1.0);
        assert_eq!(c.job, "SGE");
        assert_eq!(c.player_level, 50);
        assert!(c.cooldowns.iter().all(|cd| cd.name != "Psyche"));
        assert!(c.cooldowns.iter().any(|cd| cd.name == "Phlegma"));
    }

    #[test]
    fn cross_pack_preserves_war_inner_release_and_suppresses_aoe_refresh() {
        let mut c = RotationCoachTracker::new();
        c.process_raw_line("02|ts|10000001|Me|h", 1.0);
        c.process_raw_line("03|ts|10000001|Me|15|64|0", 1.0); // WAR lvl 100
        c.process_raw_line("260|ts|1", 10.0);
        // Pop Inner Release (1CE5) on pack 1
        c.process_raw_line("21|ts|10000001|Me|1CE5|Inner Release|10000001|Me", 11.0);
        // AoE Mythril Tempest refresh while Surging Tempest has >25s -> must NOT emit early refresh warning!
        c.process_raw_line("22|ts|10000001|Me|404E|Mythril Tempest|40000001|Mob", 13.5);
        let snap1 = c.snapshot(14.0);
        assert!(!snap1.alerts.iter().any(|a| a.text.contains("Early")));
        // Pack 1 ends at t=20s; Pack 2 starts at t=30s -> Inner Release still on CD until t=71s!
        c.process_raw_line("260|ts|0", 20.0);
        c.process_raw_line("260|ts|1", 30.0);
        let snap2 = c.snapshot(35.0);
        assert!(!snap2.alerts.iter().any(|a| a.text.contains("Inner Release READY")));
    }

    #[test]
    fn items_do_not_trigger_combat() {
        let mut c = RotationCoachTracker::new();
        c.process_raw_line("02|ts|10000001|Me|h", 1.0);
        c.process_raw_line("21|ts|10000001|Me|item_1234|Grade 2 Gemdraught|10000001|Me", 5.0);
        assert!(!c.in_combat);
    }
}
