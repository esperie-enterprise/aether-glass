//! Native Windows Combat Suite Tracker (parity with macOS `CombatSuiteTracker.swift`):
//! - Boss Castbar (active enemy casts with INTERRUPT! & damage-type badges)
//! - Party Mitigation & 2-Minute Raid Buff Sync
//! - Esuna & Rez Triage (cleansable debuffs + dead party members + rez-in-progress)
//! - Multi-Tank Stance Watchdog (silent in 2+ tank parties if any tank has stance)
//! - Death Recap ("What-If" last 8s hits with official ACT packed hex damage decoding) & Oopsy Lite

use std::collections::{HashMap, HashSet, VecDeque};

#[derive(Debug, Clone)]
pub struct BossCast {
    pub source_id: String,
    pub source_name: String,
    pub ability_id: String,
    pub ability_name: String,
    pub duration: f64,
    pub started_at: f64,
    pub interruptible: bool,
    pub damage_kind: String, // "MAG", "PHY", "CAST"
}

#[derive(Debug, Clone)]
pub struct ActiveBuffEntry {
    pub key: String,
    pub label: String,
    pub source_name: String,
    pub category: String, // "mit" or "burst"
    pub expires_at: f64,
    pub duration: f64,
}

#[derive(Debug, Clone)]
pub struct EsunaTarget {
    pub target_id: String,
    pub target_name: String,
    pub debuff_name: String,
    pub expires_at: f64,
}

#[derive(Debug, Clone)]
pub struct DeadMember {
    pub target_id: String,
    pub target_name: String,
    pub died_at: f64,
    pub rez_caster: Option<String>,
}

#[derive(Debug, Clone)]
pub struct DamageHit {
    pub timestamp: f64,
    pub source_name: String,
    pub ability_name: String,
    pub amount: u32,
    pub is_magic: bool,
}

#[derive(Debug, Clone)]
pub struct DeathRecapEntry {
    pub victim_name: String,
    pub timestamp: f64,
    pub hits: Vec<DamageHit>,
}

#[derive(Debug, Clone)]
pub struct OopsyEntry {
    pub player_name: String,
    pub mistake: String,
    pub count: u32,
}

#[derive(Debug, Clone, Default)]
pub struct CombatSuiteSnapshot {
    pub boss_cast: Option<BossCast>,
    pub active_mits: Vec<ActiveBuffEntry>,
    pub active_bursts: Vec<ActiveBuffEntry>,
    pub esuna_targets: Vec<EsunaTarget>,
    pub dead_members: Vec<DeadMember>,
    pub stance_warning: Option<String>,
    pub death_recaps: Vec<DeathRecapEntry>,
    pub oopsy_list: Vec<OopsyEntry>,
    pub now_secs: f64,
}

#[derive(Debug, Clone)]
struct PartyMemberInfo {
    id: String,
    name: String,
    job_id: u32,
}

pub struct CombatSuiteTracker {
    primary_player_id: String,
    primary_job_id: u32,
    in_combat: bool,
    boss_casts: HashMap<String, BossCast>,
    active_buffs: HashMap<String, ActiveBuffEntry>,
    esuna_map: HashMap<String, EsunaTarget>,
    dead_map: HashMap<String, DeadMember>,
    party: HashMap<String, PartyMemberInfo>,
    tanks_with_stance: HashSet<String>,
    player_has_kardia: bool,
    player_has_closed_pos: bool,
    recent_damage: HashMap<String, VecDeque<DamageHit>>,
    death_recaps: VecDeque<DeathRecapEntry>,
    oopsy_counts: HashMap<(String, String), u32>,
    last_esuna_tts_at: f64,
    pub pending_tts: Vec<String>,
}

impl Default for CombatSuiteTracker {
    fn default() -> Self {
        Self::new()
    }
}

impl CombatSuiteTracker {
    pub fn new() -> Self {
        Self {
            primary_player_id: String::new(),
            primary_job_id: 0,
            in_combat: false,
            boss_casts: HashMap::new(),
            active_buffs: HashMap::new(),
            esuna_map: HashMap::new(),
            dead_map: HashMap::new(),
            party: HashMap::new(),
            tanks_with_stance: HashSet::new(),
            player_has_kardia: false,
            player_has_closed_pos: false,
            recent_damage: HashMap::new(),
            death_recaps: VecDeque::new(),
            oopsy_counts: HashMap::new(),
            last_esuna_tts_at: 0.0,
            pending_tts: Vec::new(),
        }
    }

    pub fn reset_pull(&mut self) {
        self.boss_casts.clear();
        self.active_buffs.clear();
        self.esuna_map.clear();
        self.dead_map.clear();
        self.recent_damage.clear();
        self.in_combat = false;
    }

    pub fn reset_zone(&mut self) {
        self.reset_pull();
        self.death_recaps.clear();
        self.oopsy_counts.clear();
    }

    pub fn process_ws_message(
        &mut self,
        text: &str,
        now_secs: f64,
        esuna_tts_enabled: bool,
    ) -> bool {
        if text.contains("\"PartyChanged\"") {
            if let Ok(v) = serde_json::from_str::<serde_json::Value>(text) {
                if let Some(arr) = v.get("party").and_then(|p| p.as_array()) {
                    self.party.clear();
                    for m in arr {
                        let id = norm_id(m.get("id").and_then(|x| x.as_str()).unwrap_or(""));
                        let name = m.get("name").and_then(|x| x.as_str()).unwrap_or("").to_string();
                        let job_id = m.get("job").and_then(|x| x.as_u64()).unwrap_or(0) as u32;
                        if !id.is_empty() {
                            if id == self.primary_player_id && job_id > 0 {
                                self.primary_job_id = job_id;
                            }
                            self.party.insert(id.clone(), PartyMemberInfo { id, name, job_id });
                        }
                    }
                    return true;
                }
            }
            return false;
        }
        if text.contains("\"ChangePrimaryPlayer\"") {
            if let Ok(v) = serde_json::from_str::<serde_json::Value>(text) {
                if let Some(id_num) = v.get("charID").and_then(|x| x.as_u64()) {
                    self.primary_player_id = format!("{id_num:08X}");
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
                    if let Some(j) = det.get("job").and_then(|x| x.as_str()) {
                        self.primary_job_id = job_abbr_to_id(j);
                    }
                }
            }
            return false;
        }
        if text.contains("\"LogLine\"") {
            if let Ok(v) = serde_json::from_str::<serde_json::Value>(text) {
                if let Some(arr) = v.get("line").and_then(|x| x.as_array()) {
                    let fields: Vec<&str> = arr.iter().filter_map(|x| x.as_str()).collect();
                    return self.process_fields(&fields, now_secs, esuna_tts_enabled);
                }
            }
        }
        false
    }

    pub fn process_raw_line(
        &mut self,
        line: &str,
        now_secs: f64,
        esuna_tts_enabled: bool,
    ) -> bool {
        let fields: Vec<&str> = line.split('|').collect();
        self.process_fields(&fields, now_secs, esuna_tts_enabled)
    }

    fn process_fields(
        &mut self,
        f: &[&str],
        now: f64,
        esuna_tts_enabled: bool,
    ) -> bool {
        if f.len() < 3 {
            return false;
        }
        match f[0] {
            "01" => {
                self.reset_zone();
                true
            }
            "02" if f.len() >= 4 => {
                self.primary_player_id = norm_id(f[2]);
                false
            }
            "03" if f.len() >= 5 => {
                let id = norm_id(f[2]);
                let job_id = u32::from_str_radix(f[4].trim(), 16).unwrap_or(0);
                if id == self.primary_player_id && job_id > 0 {
                    self.primary_job_id = job_id;
                }
                if id.starts_with("10") && job_id > 0 {
                    self.party.entry(id.clone()).or_insert(PartyMemberInfo {
                        id,
                        name: f[3].to_string(),
                        job_id,
                    });
                }
                false
            }
            // 20: StartsUsing (Boss Castbar + Rez-in-progress detection)
            "20" if f.len() >= 9 => {
                let src_id = norm_id(f[2]);
                let src_name = f[3];
                let ab_id = f[4].trim().to_ascii_uppercase();
                let ab_name = f[5];
                let tgt_id = norm_id(f[6]);
                let dur: f64 = f[8].parse().unwrap_or(0.0);

                // Player casting a Raise on a dead party member
                if src_id.starts_with("10") && is_rez_ability(&ab_id, ab_name) {
                    if let Some(dead) = self.dead_map.get_mut(&tgt_id) {
                        dead.rez_caster = Some(src_name.to_string());
                        return true;
                    }
                    return false;
                }

                // Boss/enemy cast
                if src_id.starts_with("40") && dur >= 0.8 && !ab_name.is_empty() && !ab_name.starts_with("Unknown_") {
                    self.in_combat = true;
                    let interruptible = is_known_interruptible(&ab_id, ab_name);
                    let damage_kind = classify_cast_damage(ab_name);
                    self.boss_casts.insert(
                        src_id.clone(),
                        BossCast {
                            source_id: src_id,
                            source_name: src_name.to_string(),
                            ability_id: ab_id,
                            ability_name: ab_name.to_string(),
                            duration: dur,
                            started_at: now,
                            interruptible,
                            damage_kind: damage_kind.to_string(),
                        },
                    );
                    return true;
                }
                false
            }
            // 21 / 22: Ability / AOEAbility (clears boss cast, records damage for Death Recap)
            "21" | "22" if f.len() >= 10 => {
                let src_id = norm_id(f[2]);
                let src_name = f[3];
                let ab_name = f[5];
                let tgt_id = norm_id(f[6]);
                let mut dirty = false;

                if src_id.starts_with("40") && self.boss_casts.remove(&src_id).is_some() {
                    dirty = true;
                }

                // Record damage taken by player/party for Death Recap
                if tgt_id.starts_with("10") && src_id.starts_with("40") {
                    let flags = u32::from_str_radix(f[8].trim(), 16).unwrap_or(0);
                    let raw_dmg = u32::from_str_radix(f[9].trim(), 16).unwrap_or(0);
                    if let Some((amount, is_magic)) = decode_act_damage(flags, raw_dmg) {
                        if amount > 0 {
                            self.in_combat = true;
                            let q = self.recent_damage.entry(tgt_id).or_default();
                            q.push_back(DamageHit {
                                timestamp: now,
                                source_name: src_name.to_string(),
                                ability_name: ab_name.to_string(),
                                amount,
                                is_magic,
                            });
                            while let Some(front) = q.front() {
                                if now - front.timestamp > 8.5 || q.len() > 10 {
                                    q.pop_front();
                                } else {
                                    break;
                                }
                            }
                        }
                    }
                }
                dirty
            }
            // 23: CancelAbility
            "23" if f.len() >= 4 => {
                let src_id = norm_id(f[2]);
                self.boss_casts.remove(&src_id).is_some()
            }
            // 25: Death
            "25" if f.len() >= 4 => {
                let tgt_id = norm_id(f[2]);
                let tgt_name = f[3];
                if tgt_id.starts_with("40") {
                    return self.boss_casts.remove(&tgt_id).is_some();
                }
                if tgt_id.starts_with("10") {
                    self.dead_map.insert(
                        tgt_id.clone(),
                        DeadMember {
                            target_id: tgt_id.clone(),
                            target_name: tgt_name.to_string(),
                            died_at: now,
                            rez_caster: None,
                        },
                    );
                    if let Some(hits) = self.recent_damage.get(&tgt_id) {
                        let tail: Vec<DamageHit> =
                            hits.iter().rev().take(5).cloned().collect::<Vec<_>>().into_iter().rev().collect();
                        if !tail.is_empty() {
                            self.death_recaps.push_front(DeathRecapEntry {
                                victim_name: tgt_name.to_string(),
                                timestamp: now,
                                hits: tail,
                            });
                            while self.death_recaps.len() > 8 {
                                self.death_recaps.pop_back();
                            }
                        }
                    }
                    return true;
                }
                false
            }
            // 26: GainsEffect
            "26" if f.len() >= 9 => {
                let eff_id = f[2].trim().to_ascii_uppercase();
                let eff_name = f[3];
                let dur: f64 = f[4].parse().unwrap_or(0.0);
                let src_id = norm_id(f[5]);
                let src_name = f[6];
                let tgt_id = norm_id(f[7]);
                let tgt_name = f[8];
                let mut dirty = false;

                // Tank stance / Kardia / Closed Position tracking
                if is_tank_stance(&eff_id) && tgt_id.starts_with("10") {
                    self.tanks_with_stance.insert(tgt_id.clone());
                    dirty = true;
                }
                if eff_id == "A2C" && src_id == self.primary_player_id {
                    self.player_has_kardia = true;
                    dirty = true;
                }
                if eff_id == "71F" && src_id == self.primary_player_id {
                    self.player_has_closed_pos = true;
                    dirty = true;
                }

                // Party Mitigation or 2m Raid Buff
                if let Some((cat, label)) = classify_mit_or_burst(&eff_id, eff_name) {
                    if dur > 0.5 && dur <= 45.0 {
                        let key = format!("{cat}:{label}");
                        self.active_buffs.insert(
                            key.clone(),
                            ActiveBuffEntry {
                                key,
                                label: label.to_string(),
                                source_name: src_name.to_string(),
                                category: cat.to_string(),
                                expires_at: now + dur,
                                duration: dur,
                            },
                        );
                        dirty = true;
                    }
                }

                // Cleansable debuff (Esuna Triage)
                if tgt_id.starts_with("10") && is_cleansable_debuff(&eff_id, eff_name) && dur > 1.0 {
                    let key = format!("{tgt_id}:{eff_id}");
                    self.esuna_map.insert(
                        key,
                        EsunaTarget {
                            target_id: tgt_id.clone(),
                            target_name: tgt_name.to_string(),
                            debuff_name: eff_name.to_string(),
                            expires_at: now + dur,
                        },
                    );
                    if esuna_tts_enabled && now - self.last_esuna_tts_at > 4.0 {
                        self.last_esuna_tts_at = now;
                        self.pending_tts.push(format!("Esuna {tgt_name}"));
                    }
                    dirty = true;
                }

                // Raise buff clears dead member
                if eff_id == "94" || eff_id == "474" || eff_name.eq_ignore_ascii_case("Raise") {
                    if self.dead_map.remove(&tgt_id).is_some() {
                        dirty = true;
                    }
                }

                // Oopsy Lite: Vulnerability Up / Damage Down
                if tgt_id.starts_with("10")
                    && (eff_name.eq_ignore_ascii_case("Vulnerability Up")
                        || eff_name.eq_ignore_ascii_case("Damage Down"))
                {
                    let k = (tgt_name.to_string(), eff_name.to_string());
                    *self.oopsy_counts.entry(k).or_insert(0) += 1;
                    dirty = true;
                }
                dirty
            }
            // 30: LosesEffect
            "30" if f.len() >= 8 => {
                let eff_id = f[2].trim().to_ascii_uppercase();
                let tgt_id = norm_id(f[7]);
                let mut dirty = false;
                if is_tank_stance(&eff_id) {
                    self.tanks_with_stance.remove(&tgt_id);
                    dirty = true;
                }
                let esuna_key = format!("{tgt_id}:{eff_id}");
                if self.esuna_map.remove(&esuna_key).is_some() {
                    dirty = true;
                }
                dirty
            }
            // 33: ActorControl wipe / reset
            "33" if f.len() >= 4 => {
                let cmd = f[3].trim().to_ascii_uppercase();
                if cmd == "40000005" || cmd == "4000000F" || cmd == "40000010" || cmd == "40000012" {
                    self.reset_pull();
                    return true;
                }
                false
            }
            // 260: InCombat
            "260" if f.len() >= 3 => {
                let in_c = f[2].trim() == "1";
                if in_c != self.in_combat {
                    self.in_combat = in_c;
                    if !in_c {
                        self.boss_casts.clear();
                    }
                    return true;
                }
                false
            }
            _ => false,
        }
    }

    pub fn snapshot(&mut self, now_secs: f64, stance_watchdog_enabled: bool) -> CombatSuiteSnapshot {
        self.boss_casts
            .retain(|_, c| now_secs < c.started_at + c.duration + 0.4);
        self.active_buffs.retain(|_, b| b.expires_at > now_secs);
        self.esuna_map.retain(|_, e| e.expires_at > now_secs);
        self.dead_map.retain(|_, d| now_secs - d.died_at < 60.0);

        let boss_cast = self
            .boss_casts
            .values()
            .min_by(|a, b| {
                let ra = (a.started_at + a.duration) - now_secs;
                let rb = (b.started_at + b.duration) - now_secs;
                ra.partial_cmp(&rb).unwrap_or(std::cmp::Ordering::Equal)
            })
            .cloned();

        let mut active_mits: Vec<ActiveBuffEntry> = self
            .active_buffs
            .values()
            .filter(|b| b.category == "mit")
            .cloned()
            .collect();
        active_mits.sort_by(|a, b| a.expires_at.partial_cmp(&b.expires_at).unwrap_or(std::cmp::Ordering::Equal));

        let mut active_bursts: Vec<ActiveBuffEntry> = self
            .active_buffs
            .values()
            .filter(|b| b.category == "burst")
            .cloned()
            .collect();
        active_bursts.sort_by(|a, b| a.expires_at.partial_cmp(&b.expires_at).unwrap_or(std::cmp::Ordering::Equal));

        let esuna_targets: Vec<EsunaTarget> = self.esuna_map.values().cloned().collect();
        let dead_members: Vec<DeadMember> = self.dead_map.values().cloned().collect();

        let stance_warning = if stance_watchdog_enabled && self.in_combat {
            self.compute_stance_warning()
        } else {
            None
        };

        let mut oopsy_list: Vec<OopsyEntry> = self
            .oopsy_counts
            .iter()
            .map(|((p, m), &c)| OopsyEntry {
                player_name: p.clone(),
                mistake: m.clone(),
                count: c,
            })
            .collect();
        oopsy_list.sort_by(|a, b| b.count.cmp(&a.count));

        CombatSuiteSnapshot {
            boss_cast,
            active_mits,
            active_bursts,
            esuna_targets,
            dead_members,
            stance_warning,
            death_recaps: self.death_recaps.iter().cloned().collect(),
            oopsy_list,
            now_secs,
        }
    }

    fn compute_stance_warning(&self) -> Option<String> {
        // Multi-tank aware (v1.3.3): if 2+ tanks in party, stay silent as long as ANY tank has stance.
        let party_tanks: Vec<&PartyMemberInfo> = self
            .party
            .values()
            .filter(|m| is_tank_job_id(m.job_id))
            .collect();

        if is_tank_job_id(self.primary_job_id) {
            if party_tanks.len() >= 2 {
                let any_tank_stanced = party_tanks
                    .iter()
                    .any(|t| self.tanks_with_stance.contains(&t.id));
                if !any_tank_stanced {
                    return Some("NO TANK HAS STANCE!".to_string());
                }
            } else if !self.primary_player_id.is_empty()
                && !self.tanks_with_stance.contains(&self.primary_player_id)
            {
                return Some("TANK STANCE OFF!".to_string());
            }
        } else if self.primary_job_id == 40 && !self.player_has_kardia {
            return Some("KARDIA NOT ASSIGNED!".to_string());
        } else if self.primary_job_id == 38 && !self.player_has_closed_pos && self.party.len() >= 2 {
            return Some("CLOSED POSITION OFF!".to_string());
        }
        None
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

fn is_tank_job_id(id: u32) -> bool {
    matches!(id, 1 | 3 | 19 | 21 | 32 | 37)
}

fn job_abbr_to_id(abbr: &str) -> u32 {
    match abbr.trim().to_ascii_uppercase().as_str() {
        "PLD" => 19,
        "WAR" => 21,
        "DRK" => 32,
        "GNB" => 37,
        "WHM" => 24,
        "SCH" => 28,
        "AST" => 33,
        "SGE" => 40,
        "MNK" => 20,
        "DRG" => 22,
        "NIN" => 30,
        "SAM" => 34,
        "RPR" => 39,
        "VPR" => 41,
        "BRD" => 23,
        "MCH" => 31,
        "DNC" => 38,
        "BLM" => 25,
        "SMN" => 27,
        "RDM" => 35,
        "PCT" => 42,
        _ => 0,
    }
}

fn is_tank_stance(eff_id: &str) -> bool {
    matches!(eff_id, "4F" | "5B" | "2E7" | "729")
}

fn is_rez_ability(ab_id: &str, ab_name: &str) -> bool {
    matches!(ab_id, "7D" | "AD" | "E13" | "5EDF" | "1D63" | "4782")
        || matches!(
            ab_name,
            "Raise" | "Resurrection" | "Ascend" | "Egeiro" | "Verraise" | "Angel Whisper"
        )
}

fn is_known_interruptible(_ab_id: &str, ab_name: &str) -> bool {
    let lower = ab_name.to_ascii_lowercase();
    lower.contains("paralyze")
        || lower.contains("stonega")
        || lower.contains("siren")
        || lower.contains("dark mist")
        || lower.contains("chilling")
        || lower.contains("flood")
}

fn classify_cast_damage(ab_name: &str) -> &'static str {
    let lower = ab_name.to_ascii_lowercase();
    if lower.contains("cleave")
        || lower.contains("slash")
        || lower.contains("swipe")
        || lower.contains("punch")
        || lower.contains("smash")
        || lower.contains("claw")
        || lower.contains("kick")
    {
        "PHY"
    } else if lower.contains("fire")
        || lower.contains("flare")
        || lower.contains("beam")
        || lower.contains("bolt")
        || lower.contains("nova")
        || lower.contains("blast")
        || lower.contains("holy")
        || lower.contains("dark")
        || lower.contains("aero")
        || lower.contains("quake")
    {
        "MAG"
    } else {
        "CAST"
    }
}

fn classify_mit_or_burst(eff_id: &str, eff_name: &str) -> Option<(&'static str, &'static str)> {
    match eff_id {
        // Party Mitigations
        "4A9" => Some(("mit", "Reprisal")),
        "4AB" => Some(("mit", "Feint")),
        "4B3" => Some(("mit", "Addle")),
        "72F" => Some(("mit", "Heart of Light")),
        "766" => Some(("mit", "Dark Missionary")),
        "2D7" | "552" => Some(("mit", "Divine Veil")),
        "5B1" => Some(("mit", "Shake It Off")),
        "497" => Some(("mit", "Passage of Arms")),
        "A3A" => Some(("mit", "Kerachole")),
        "BBD" | "D25" => Some(("mit", "Holos")),
        "A53" => Some(("mit", "Panhaima")),
        "751" => Some(("mit", "Temperance")),
        "12A" => Some(("mit", "Sacred Soil")),
        "A98" => Some(("mit", "Expedient")),
        "351" => Some(("mit", "Collective Unc.")),
        "78E" => Some(("mit", "Troubadour")),
        "79F" => Some(("mit", "Tactician")),
        "722" => Some(("mit", "Shield Samba")),
        "A93" => Some(("mit", "Magick Barrier")),
        "35C" => Some(("mit", "Dismantle")),
        "E67" => Some(("mit", "Tempera Grassa")),
        "F38" => Some(("mit", "Sun Sign")),
        // 2-Minute Raid Buffs
        "312" => Some(("burst", "Battle Litany")),
        "4A1" => Some(("burst", "Brotherhood")),
        "8D" => Some(("burst", "Battle Voice")),
        "A9A" => Some(("burst", "Radiant Finale")),
        "4C5" => Some(("burst", "Chain Stratagem")),
        "756" => Some(("burst", "Divination")),
        "4D7" | "511" => Some(("burst", "Embolden")),
        "A8F" => Some(("burst", "Searing Light")),
        "A27" => Some(("burst", "Arcane Circle")),
        "E65" => Some(("burst", "Starry Muse")),
        "71E" => Some(("burst", "Technical Finish")),
        "27E" | "F09" => Some(("burst", "Dokumori/Mug")),
        _ => match eff_name {
            "Reprisal" => Some(("mit", "Reprisal")),
            "Feint" => Some(("mit", "Feint")),
            "Addle" => Some(("mit", "Addle")),
            "Kerachole" => Some(("mit", "Kerachole")),
            "Temperance" => Some(("mit", "Temperance")),
            "Starry Muse" => Some(("burst", "Starry Muse")),
            "Battle Litany" => Some(("burst", "Battle Litany")),
            "Technical Finish" => Some(("burst", "Technical Finish")),
            "Divination" => Some(("burst", "Divination")),
            "Embolden" => Some(("burst", "Embolden")),
            "Arcane Circle" => Some(("burst", "Arcane Circle")),
            "Searing Light" => Some(("burst", "Searing Light")),
            "Chain Stratagem" => Some(("burst", "Chain Stratagem")),
            "Brotherhood" => Some(("burst", "Brotherhood")),
            _ => None,
        },
    }
}

fn is_cleansable_debuff(eff_id: &str, eff_name: &str) -> bool {
    matches!(
        eff_id,
        "D2" | "11" | "12" | "13" | "0E" | "0F" | "06" | "07" | "09" | "108" | "11B" | "2BA" | "38E"
    ) || matches!(
        eff_name,
        "Doom" | "Throttle" | "Paralysis" | "Poison" | "Silence" | "Pacification" | "Burns" | "Bleed" | "Frostbite" | "Electrocution" | "Dropsy"
    )
}

/// Official ACT packed hex damage decoding (`flags` bit 0x03 = damage, bit 0x4000 = huge damage).
pub fn decode_act_damage(flags: u32, raw_dmg: u32) -> Option<(u32, bool)> {
    let hit_type = flags & 0xFF;
    if hit_type != 0x03 && hit_type != 0x05 && hit_type != 0x06 {
        return None;
    }
    let is_magic = (flags & 0x50000) != 0;
    let amount = if (raw_dmg & 0x4000) != 0 {
        let a = (raw_dmg >> 24) & 0xFF;
        let b = (raw_dmg >> 16) & 0xFF;
        let d = raw_dmg & 0xFF;
        (d << 16) | (a << 8) | b
    } else {
        raw_dmg >> 16
    };
    Some((amount, is_magic))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn decodes_standard_and_large_act_damage() {
        // Standard 12,345 damage -> (12345 << 16) = 0x30390000
        assert_eq!(decode_act_damage(0x03, 0x3039_0000), Some((12345, false)));
        // Large damage (> 65535): 70,000 = 0x011170 -> d=0x01, a=0x11, b=0x70 -> 0x11704001
        assert_eq!(decode_act_damage(0x03, 0x1170_4001), Some((70000, false)));
    }

    #[test]
    fn multi_tank_stance_silent_when_cotank_stanced() {
        let mut t = CombatSuiteTracker::new();
        t.process_raw_line("02|ts|10000001|Me|h", 1.0, false);
        t.process_raw_line("03|ts|10000001|Me|15|0|0", 1.0, false); // WAR (0x15 = 21)
        t.process_raw_line("03|ts|10000002|CoTank|13|0|0", 1.0, false); // PLD (0x13 = 19)
        t.process_raw_line("260|ts|1", 2.0, false);
        // Zero tanks stanced -> warning
        let s1 = t.snapshot(2.5, true);
        assert_eq!(s1.stance_warning.as_deref(), Some("NO TANK HAS STANCE!"));
        // Co-tank pops Iron Will (0x4F) -> silent!
        t.process_raw_line("26|ts|4F|Iron Will|9999|10000002|CoTank|10000002|CoTank|00", 3.0, false);
        let s2 = t.snapshot(3.5, true);
        assert_eq!(s2.stance_warning, None);
    }

    #[test]
    fn tracks_boss_cast_mit_burst_and_death_recap() {
        let mut t = CombatSuiteTracker::new();
        t.process_raw_line("20|ts|40001111|Boss|ABCD|Dark Flare|10000001|Me|4.5", 10.0, false);
        t.process_raw_line("26|ts|4A9|Reprisal|15.0|10000001|Me|40001111|Boss|00", 11.0, false);
        t.process_raw_line("26|ts|E65|Starry Muse|20.0|10000003|Picto|10000001|Me|00", 11.5, false);
        let snap = t.snapshot(12.0, false);
        assert_eq!(snap.boss_cast.as_ref().unwrap().ability_name, "Dark Flare");
        assert_eq!(snap.boss_cast.as_ref().unwrap().damage_kind, "MAG");
        assert_eq!(snap.active_mits.len(), 1);
        assert_eq!(snap.active_bursts.len(), 1);

        t.process_raw_line("21|ts|40001111|Boss|ABCD|Dark Flare|10000001|Me|03|40000000", 14.5, false);
        t.process_raw_line("25|ts|10000001|Me|40001111|Boss", 14.6, false);
        let snap2 = t.snapshot(15.0, false);
        assert!(snap2.boss_cast.is_none());
        assert_eq!(snap2.dead_members.len(), 1);
        assert_eq!(snap2.death_recaps.len(), 1);
        assert_eq!(snap2.death_recaps[0].hits[0].amount, 16384);
    }
}
