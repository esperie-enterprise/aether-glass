//! Zone-scoped, O(1)-bucketed FFXIV Raidboss trigger & timeline engine (`aether-engine`).
//!
//! Supports v2 per-zone split IR (`index.json` + `zones/<id>.json`) and v1 monolithic IR,
//! real Job/Role/Party sync (`PartyChanged` + `02`/`03`), and optional pure-Rust `boa_engine`
//! execution (`feature = "js"`) for O(1)-guarded stateful triggers.

#[cfg(feature = "js")]
use crate::js_runner::{JsEvalResult, JsTriggerRunner};
use regex::Regex;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::{HashMap, HashSet};
use std::path::{Path, PathBuf};

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AetherIRHeader {
    #[allow(dead_code)]
    pub version: u32,
    pub zones: Vec<ZoneSummaryIR>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ZoneSummaryIR {
    pub zone_id: u32,
    pub zone_name: String,
    #[serde(default)]
    pub has_complex_triggers: bool,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AetherIR {
    #[allow(dead_code)]
    pub version: u32,
    pub zones: Vec<ZoneIR>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ZoneIR {
    pub zone_id: u32,
    pub zone_name: String,
    #[serde(default)]
    pub has_complex_triggers: bool,
    #[serde(default)]
    pub js_preamble: Option<String>,
    #[serde(default)]
    pub triggers: Vec<TriggerIR>,
    #[serde(default)]
    pub js_triggers: Vec<JsTriggerIR>,
    #[serde(default)]
    pub timeline_triggers: Vec<TimelineTriggerIR>,
    #[serde(default)]
    pub timeline: Vec<TimelineEntryIR>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TimelineTriggerIR {
    pub id: String,
    pub regex: String,
    #[serde(default = "default_duration")]
    pub before_seconds: f64,
    #[serde(default)]
    pub suppress_seconds: f64,
    pub level: String,
    pub text: String,
    #[serde(default)]
    pub tts: Option<String>,
    #[serde(default = "default_duration")]
    pub duration_seconds: f64,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TriggerIR {
    pub id: String,
    pub line_type: String,
    #[serde(default)]
    pub ability_ids: Vec<String>,
    #[serde(default)]
    pub effect_ids: Vec<String>,
    #[serde(default)]
    pub headmarker_ids: Vec<String>,
    #[serde(default)]
    pub tether_ids: Vec<String>,
    #[serde(default)]
    pub regex: Option<String>,
    #[serde(default = "default_true")]
    pub non_player_source_only: bool,
    #[serde(default)]
    pub target_self_only: bool,
    #[serde(default)]
    pub suppress_seconds: f64,
    #[serde(default)]
    pub delay_seconds: f64,
    pub level: String,
    pub text: String,
    #[serde(default)]
    pub tts: Option<String>,
    #[serde(default = "default_duration")]
    pub duration_seconds: f64,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct JsTriggerIR {
    #[allow(dead_code)]
    pub id: String,
    pub line_type: String,
    #[serde(default)]
    pub ability_ids: Vec<String>,
    #[serde(default)]
    pub effect_ids: Vec<String>,
    #[serde(default)]
    pub headmarker_ids: Vec<String>,
    #[serde(default)]
    pub tether_ids: Vec<String>,
    #[serde(default)]
    pub regex: Option<String>,
    #[serde(default = "default_true")]
    pub non_player_source_only: bool,
    pub js_source: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TimelineEntryIR {
    pub time: f64,
    pub label: String,
    #[serde(default)]
    pub sync_line_type: Option<String>,
    #[serde(default)]
    pub sync_ids: Vec<String>,
    #[serde(default)]
    pub sync_param1: Option<String>,
    #[serde(default)]
    pub sync_regex: Option<String>,
    #[serde(default = "default_window")]
    pub window_before: f64,
    #[serde(default = "default_window")]
    pub window_after: f64,
    #[serde(default)]
    pub duration: Option<f64>,
    #[serde(default)]
    pub jump: Option<f64>,
    #[serde(default)]
    pub is_hidden: bool,
}

fn default_true() -> bool {
    true
}
fn default_duration() -> f64 {
    4.0
}
fn default_window() -> f64 {
    2.5
}

#[derive(Debug, Clone)]
pub struct PartyMember {
    pub id: String,
    pub name: String,
    pub job: String,
    pub role: String,
}

pub fn resolve_job_id(job_id: u32) -> (&'static str, &'static str) {
    match job_id {
        1 => ("GLA", "tank"),
        2 => ("PGL", "dps"),
        3 => ("MRD", "tank"),
        4 => ("LNC", "dps"),
        5 => ("ARC", "dps"),
        6 => ("CNJ", "healer"),
        7 => ("THM", "dps"),
        19 => ("PLD", "tank"),
        20 => ("MNK", "dps"),
        21 => ("WAR", "tank"),
        22 => ("DRG", "dps"),
        23 => ("BRD", "dps"),
        24 => ("WHM", "healer"),
        25 => ("BLM", "dps"),
        26 => ("ACN", "dps"),
        27 => ("SMN", "dps"),
        28 => ("SCH", "healer"),
        29 => ("ROG", "dps"),
        30 => ("NIN", "dps"),
        31 => ("MCH", "dps"),
        32 => ("DRK", "tank"),
        33 => ("AST", "healer"),
        34 => ("SAM", "dps"),
        35 => ("RDM", "dps"),
        36 => ("BLU", "dps"),
        37 => ("GNB", "tank"),
        38 => ("DNC", "dps"),
        39 => ("RPR", "dps"),
        40 => ("SGE", "healer"),
        41 => ("VPR", "dps"),
        42 => ("PCT", "dps"),
        _ => ("ADV", "dps"),
    }
}

#[derive(Debug, Clone, Serialize, PartialEq)]
#[serde(tag = "op", rename_all = "camelCase")]
pub enum HudEvent {
    Zone {
        #[serde(rename = "zoneId")]
        zone_id: u32,
        #[serde(rename = "zoneName")]
        zone_name: String,
        mode: String,
    },
    Alert {
        id: String,
        level: String,
        text: String,
        tts: Option<String>,
        #[serde(rename = "ttlMs")]
        ttl_ms: u64,
        #[serde(rename = "delayMs")]
        delay_ms: u64,
    },
    Timeline {
        active: bool,
        elapsed: f64,
        bars: Vec<TimelineBar>,
    },
    Clear,
}

#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct TimelineBar {
    pub label: String,
    pub target_time: f64,
    pub remaining: f64,
    pub duration: f64,
}

struct CompiledTrigger {
    id: String,
    ability_ids: HashSet<String>,
    effect_ids: HashSet<String>,
    headmarker_ids: HashSet<String>,
    tether_ids: HashSet<String>,
    regex: Option<Regex>,
    non_player_source_only: bool,
    target_self_only: bool,
    suppress_seconds: f64,
    delay_seconds: f64,
    level: String,
    text: String,
    tts: Option<String>,
    duration_seconds: f64,
}

#[cfg(feature = "js")]
struct CompiledJsTrigger {
    js_index: usize,
    ability_ids: HashSet<String>,
    effect_ids: HashSet<String>,
    headmarker_ids: HashSet<String>,
    tether_ids: HashSet<String>,
    regex: Option<Regex>,
    non_player_source_only: bool,
}

struct CompiledTimelineEntry {
    time: f64,
    label: String,
    sync_line_type: Option<String>,
    sync_ids: HashSet<String>,
    sync_param1: Option<String>,
    sync_regex: Option<Regex>,
    window_before: f64,
    window_after: f64,
    duration: Option<f64>,
    jump: Option<f64>,
    is_hidden: bool,
}

struct CompiledTimelineTrigger {
    id: String,
    regex: Regex,
    before_seconds: f64,
    suppress_seconds: f64,
    level: String,
    text: String,
    tts: Option<String>,
    duration_seconds: f64,
}

struct CompiledZone {
    zone_name: String,
    has_complex_triggers: bool,
    triggers_by_type: HashMap<String, Vec<CompiledTrigger>>,
    #[cfg(feature = "js")]
    js_triggers_by_type: HashMap<String, Vec<CompiledJsTrigger>>,
    timeline_triggers: Vec<CompiledTimelineTrigger>,
    timeline: Vec<CompiledTimelineEntry>,
}

enum IrStorage {
    Empty,
    SplitDir(PathBuf),
    InMemory(HashMap<u32, ZoneIR>),
}

pub struct AetherEngine {
    storage: IrStorage,
    zone_index: HashMap<u32, ZoneSummaryIR>,
    active_zone_id: Option<u32>,
    active_zone: Option<CompiledZone>,
    #[cfg(feature = "js")]
    js_runner: JsTriggerRunner,
    primary_player_id: Option<String>,
    primary_player_name: Option<String>,
    primary_player_job: String,
    primary_player_role: String,
    party_members: Vec<PartyMember>,
    suppress_until: HashMap<String, f64>,
    fired_timeline_triggers: HashSet<String>,
    #[cfg(feature = "js")]
    pending_js_triggers: Vec<(f64, u64)>,
    timeline_active: bool,
    timeline_elapsed: f64,
    timeline_anchor_wall: f64,
}

#[inline]
fn is_player_id(id: &str) -> bool {
    id.len() == 8 && id.starts_with("10")
}

impl AetherEngine {
    pub fn empty() -> Self {
        Self {
            storage: IrStorage::Empty,
            zone_index: HashMap::new(),
            active_zone_id: None,
            active_zone: None,
            #[cfg(feature = "js")]
            js_runner: JsTriggerRunner::new(),
            primary_player_id: None,
            primary_player_name: None,
            primary_player_job: "ADV".to_string(),
            primary_player_role: "dps".to_string(),
            party_members: Vec::new(),
            suppress_until: HashMap::new(),
            fired_timeline_triggers: HashSet::new(),
            #[cfg(feature = "js")]
            pending_js_triggers: Vec::new(),
            timeline_active: false,
            timeline_elapsed: 0.0,
            timeline_anchor_wall: 0.0,
        }
    }

    /// Loads v2 per-zone split IR (`<dir>/index.json` + `<dir>/zones/<id>.json`) lazily.
    pub fn from_split_dir(dir: &Path) -> Result<Self, String> {
        let idx_path = dir.join("index.json");
        let text = std::fs::read_to_string(&idx_path)
            .map_err(|e| format!("failed to read {}: {e}", idx_path.display()))?;
        let header: AetherIRHeader =
            serde_json::from_str(&text).map_err(|e| format!("invalid index.json: {e}"))?;
        let mut zone_index = HashMap::with_capacity(header.zones.len());
        for z in header.zones {
            zone_index.insert(z.zone_id, z);
        }
        let mut eng = Self::empty();
        eng.storage = IrStorage::SplitDir(dir.to_path_buf());
        eng.zone_index = zone_index;
        Ok(eng)
    }

    pub fn from_json(json_str: &str) -> Result<Self, serde_json::Error> {
        let ir: AetherIR = serde_json::from_str(json_str)?;
        let mut zone_index = HashMap::with_capacity(ir.zones.len());
        let mut map = HashMap::with_capacity(ir.zones.len());
        for z in ir.zones {
            zone_index.insert(
                z.zone_id,
                ZoneSummaryIR {
                    zone_id: z.zone_id,
                    zone_name: z.zone_name.clone(),
                    has_complex_triggers: z.has_complex_triggers,
                },
            );
            map.insert(z.zone_id, z);
        }
        let mut eng = Self::empty();
        eng.storage = IrStorage::InMemory(map);
        eng.zone_index = zone_index;
        Ok(eng)
    }

    pub fn zone_count(&self) -> usize {
        self.zone_index.len()
    }

    pub fn active_zone_name(&self) -> &str {
        self.active_zone
            .as_ref()
            .map(|z| z.zone_name.as_str())
            .unwrap_or("")
    }

    pub fn primary_job(&self) -> &str {
        &self.primary_player_job
    }

    pub fn primary_role(&self) -> &str {
        &self.primary_player_role
    }

    fn compile_zone(&mut self, zone_id: u32) -> Option<CompiledZone> {
        if !self.zone_index.contains_key(&zone_id) {
            return None;
        }

        match &self.storage {
            IrStorage::Empty => None,
            IrStorage::SplitDir(dir) => {
                let p = dir.join("zones").join(format!("{zone_id}.json"));
                let z: ZoneIR = std::fs::read_to_string(p)
                    .ok()
                    .and_then(|s| serde_json::from_str(&s).ok())?;
                Some(Self::compile_zone_from_ir(
                    &z,
                    #[cfg(feature = "js")]
                    &mut self.js_runner,
                    #[cfg(feature = "js")]
                    self.primary_player_name.as_deref(),
                    #[cfg(feature = "js")]
                    &self.primary_player_job,
                    #[cfg(feature = "js")]
                    &self.primary_player_role,
                    #[cfg(feature = "js")]
                    &self.party_members,
                ))
            }
            IrStorage::InMemory(map) => map.get(&zone_id).map(|z| {
                Self::compile_zone_from_ir(
                    z,
                    #[cfg(feature = "js")]
                    &mut self.js_runner,
                    #[cfg(feature = "js")]
                    self.primary_player_name.as_deref(),
                    #[cfg(feature = "js")]
                    &self.primary_player_job,
                    #[cfg(feature = "js")]
                    &self.primary_player_role,
                    #[cfg(feature = "js")]
                    &self.party_members,
                )
            }),
        }
    }

    fn compile_zone_from_ir(
        z: &ZoneIR,
        #[cfg(feature = "js")] js_runner: &mut JsTriggerRunner,
        #[cfg(feature = "js")] primary_player_name: Option<&str>,
        #[cfg(feature = "js")] primary_player_job: &str,
        #[cfg(feature = "js")] primary_player_role: &str,
        #[cfg(feature = "js")] party_members: &[PartyMember],
    ) -> CompiledZone {
        let mut triggers_by_type: HashMap<String, Vec<CompiledTrigger>> = HashMap::new();
        for t in &z.triggers {
            let compiled = CompiledTrigger {
                id: t.id.clone(),
                ability_ids: t.ability_ids.iter().map(|s| s.to_uppercase()).collect(),
                effect_ids: t.effect_ids.iter().map(|s| s.to_uppercase()).collect(),
                headmarker_ids: t.headmarker_ids.iter().map(|s| s.to_uppercase()).collect(),
                tether_ids: t.tether_ids.iter().map(|s| s.to_uppercase()).collect(),
                regex: t.regex.as_deref().and_then(|p| Regex::new(p).ok()),
                non_player_source_only: t.non_player_source_only,
                target_self_only: t.target_self_only,
                suppress_seconds: t.suppress_seconds,
                delay_seconds: t.delay_seconds,
                level: t.level.clone(),
                text: t.text.clone(),
                tts: t.tts.clone(),
                duration_seconds: t.duration_seconds,
            };
            triggers_by_type
                .entry(t.line_type.clone())
                .or_default()
                .push(compiled);
        }

        #[cfg(feature = "js")]
        let js_triggers_by_type = {
            let mut js_buckets: HashMap<String, Vec<CompiledJsTrigger>> = HashMap::new();
            let mut js_sources = Vec::with_capacity(z.js_triggers.len());
            for (idx, jt) in z.js_triggers.iter().enumerate() {
                js_sources.push(jt.js_source.clone());
                let cjt = CompiledJsTrigger {
                    js_index: idx,
                    ability_ids: jt.ability_ids.iter().map(|s| s.to_uppercase()).collect(),
                    effect_ids: jt.effect_ids.iter().map(|s| s.to_uppercase()).collect(),
                    headmarker_ids: jt.headmarker_ids.iter().map(|s| s.to_uppercase()).collect(),
                    tether_ids: jt.tether_ids.iter().map(|s| s.to_uppercase()).collect(),
                    regex: jt.regex.as_deref().and_then(|p| Regex::new(p).ok()),
                    non_player_source_only: jt.non_player_source_only,
                };
                js_buckets
                    .entry(jt.line_type.clone())
                    .or_default()
                    .push(cjt);
            }
            js_runner.load_zone(
                z.js_preamble.as_deref(),
                &js_sources,
                primary_player_name,
                primary_player_job,
                primary_player_role,
                party_members,
            );
            js_buckets
        };

        let timeline = z
            .timeline
            .iter()
            .map(|e| CompiledTimelineEntry {
                time: e.time,
                label: e.label.clone(),
                sync_line_type: e.sync_line_type.clone(),
                sync_ids: e.sync_ids.iter().map(|s| s.to_uppercase()).collect(),
                sync_param1: e.sync_param1.as_ref().map(|s| s.to_uppercase()),
                sync_regex: e.sync_regex.as_deref().and_then(|p| Regex::new(p).ok()),
                window_before: e.window_before,
                window_after: e.window_after,
                duration: e.duration,
                jump: e.jump,
                is_hidden: e.is_hidden,
            })
            .collect();

        let timeline_triggers: Vec<CompiledTimelineTrigger> = z
            .timeline_triggers
            .iter()
            .filter_map(|tt| {
                let re = Regex::new(&tt.regex).ok()?;
                Some(CompiledTimelineTrigger {
                    id: tt.id.clone(),
                    regex: re,
                    before_seconds: tt.before_seconds,
                    suppress_seconds: tt.suppress_seconds,
                    level: tt.level.clone(),
                    text: tt.text.clone(),
                    tts: tt.tts.clone(),
                    duration_seconds: tt.duration_seconds,
                })
            })
            .collect();

        CompiledZone {
            zone_name: z.zone_name.clone(),
            has_complex_triggers: z.has_complex_triggers,
            triggers_by_type,
            #[cfg(feature = "js")]
            js_triggers_by_type,
            timeline_triggers,
            timeline,
        }
    }

    fn reset_fight(&mut self) {
        self.suppress_until.clear();
        self.fired_timeline_triggers.clear();
        #[cfg(feature = "js")]
        self.pending_js_triggers.clear();
        self.timeline_active = false;
        self.timeline_elapsed = 0.0;
        self.timeline_anchor_wall = 0.0;
        #[cfg(feature = "js")]
        {
            self.js_runner.update_in_combat(false);
            self.js_runner.reset_fight_data();
        }
    }

    /// Evaluates due `timelineTriggers` (`beforeSeconds` ahead of matching upcoming timeline bars).
    pub fn evaluate_timeline_triggers(&mut self, now_secs: f64) -> Vec<HudEvent> {
        if !self.timeline_active {
            return Vec::new();
        }
        let elapsed = self.current_elapsed(now_secs);
        let Some(ref zone) = self.active_zone else {
            return Vec::new();
        };
        if zone.timeline_triggers.is_empty() {
            return Vec::new();
        }
        let mut out = Vec::new();
        for tt in &zone.timeline_triggers {
            for entry in &zone.timeline {
                if entry.is_hidden || entry.label.is_empty() {
                    continue;
                }
                let remaining = entry.time - elapsed;
                if remaining > tt.before_seconds || remaining < -0.75 {
                    continue;
                }
                if !tt.regex.is_match(&entry.label) {
                    continue;
                }
                let fire_key = format!("{}@{}", tt.id, (entry.time * 10.0).round() as i64);
                if self.fired_timeline_triggers.contains(&fire_key) {
                    continue;
                }
                if let Some(&until) = self.suppress_until.get(&tt.id) {
                    if now_secs < until {
                        continue;
                    }
                }
                self.fired_timeline_triggers.insert(fire_key);
                if tt.suppress_seconds > 0.0 {
                    self.suppress_until
                        .insert(tt.id.clone(), now_secs + tt.suppress_seconds);
                }
                out.push(HudEvent::Alert {
                    id: tt.id.clone(),
                    level: tt.level.clone(),
                    text: tt.text.clone(),
                    tts: tt.tts.clone(),
                    ttl_ms: (tt.duration_seconds * 1000.0) as u64,
                    delay_ms: 0,
                });
            }
        }
        out
    }

    /// Flushes any due delayed JS triggers and due `timelineTriggers` by `now_secs`.
    pub fn flush_pending_triggers(&mut self, now_secs: f64) -> Vec<HudEvent> {
        #[allow(unused_mut)]
        let mut out = self.evaluate_timeline_triggers(now_secs);
        #[cfg(feature = "js")]
        {
            if !self.pending_js_triggers.is_empty() {
                let mut due = Vec::new();
                let mut remaining = Vec::new();
                for item in self.pending_js_triggers.drain(..) {
                    if item.0 <= now_secs {
                        due.push(item);
                    } else {
                        remaining.push(item);
                    }
                }
                self.pending_js_triggers = remaining;
                due.sort_by(|a, b| a.0.total_cmp(&b.0));
                for (fire_at, token) in due {
                    if let Some(ev) = self.js_runner.resume_delayed_trigger(token, fire_at) {
                        out.push(ev);
                    }
                }
            }
        }
        out
    }

    fn sync_party_to_js(&mut self) {
        #[cfg(feature = "js")]
        self.js_runner.update_player_and_party(
            self.primary_player_name.as_deref(),
            &self.primary_player_job,
            &self.primary_player_role,
            &self.party_members,
        );
    }

    fn current_elapsed(&self, now_secs: f64) -> f64 {
        if !self.timeline_active {
            0.0
        } else {
            self.timeline_elapsed + (now_secs - self.timeline_anchor_wall).max(0.0)
        }
    }

    /// Processes an OverlayPlugin JSON WebSocket message (`LogLine`, `ChangeZone`, `ChangePrimaryPlayer`, `PartyChanged`, `CombatData`).
    pub fn process_ws_message(&mut self, json_text: &str, now_secs: f64) -> Vec<HudEvent> {
        let is_combat_data = json_text.contains("\"CombatData\"");
        if !json_text.contains("\"LogLine\"")
            && !json_text.contains("\"ChangeZone\"")
            && !json_text.contains("\"ChangePrimaryPlayer\"")
            && !json_text.contains("\"PartyChanged\"")
            && !json_text.contains("\"onPlayerChangedEvent\"")
            && !json_text.contains("\"combatants\"")
            && !(is_combat_data && self.active_zone.is_none())
        {
            return Vec::new();
        }
        let Ok(val) = serde_json::from_str::<Value>(json_text) else {
            return Vec::new();
        };
        if let Some(combatants) = val.get("combatants").filter(|v| v.is_array()) {
            #[cfg(feature = "js")]
            self.js_runner.seed_combatants(combatants.clone());
            #[cfg(not(feature = "js"))]
            let _ = combatants;
            return Vec::new();
        }
        let Some(msg_type) = val.get("type").and_then(Value::as_str) else {
            return Vec::new();
        };

        match msg_type {
            "CombatData" => {
                if self.active_zone.is_none() {
                    if let Some(raw_zname) = val
                        .get("Encounter")
                        .and_then(|e| e.get("CurrentZoneName"))
                        .and_then(Value::as_str)
                    {
                        let key = normalize_zone_key(raw_zname);
                        if !key.is_empty() {
                            if let Some((&zid, _)) = self
                                .zone_index
                                .iter()
                                .find(|(_, meta)| normalize_zone_key(&meta.zone_name) == key)
                            {
                                return self.handle_zone_change(zid, raw_zname);
                            }
                        }
                    }
                }
                Vec::new()
            }
            "ChangeZone" => {
                if let Some(zid) = val.get("zoneID").and_then(Value::as_u64) {
                    let zname = val
                        .get("zoneName")
                        .and_then(Value::as_str)
                        .unwrap_or("Unknown Zone");
                    return self.handle_zone_change(zid as u32, zname);
                }
                Vec::new()
            }
            "ChangePrimaryPlayer" => {
                if let Some(pid) = val.get("charID").and_then(Value::as_u64) {
                    self.primary_player_id = Some(format!("{pid:08X}"));
                }
                if let Some(pname) = val.get("charName").and_then(Value::as_str) {
                    self.primary_player_name = Some(pname.to_string());
                    self.sync_party_to_js();
                }
                Vec::new()
            }
            "PartyChanged" => {
                if let Some(arr) = val.get("party").and_then(Value::as_array) {
                    let mut members = Vec::new();
                    for item in arr {
                        let in_party = item
                            .get("inParty")
                            .and_then(Value::as_bool)
                            .unwrap_or(true);
                        if !in_party {
                            continue;
                        }
                        let Some(name) = item.get("name").and_then(Value::as_str) else {
                            continue;
                        };
                        if name.is_empty() {
                            continue;
                        }
                        let job_id = item.get("job").and_then(Value::as_u64).unwrap_or(0) as u32;
                        let member_id = item
                            .get("id")
                            .and_then(Value::as_str)
                            .unwrap_or("")
                            .to_string();
                        let (job, role) = resolve_job_id(job_id);
                        let is_me = self.primary_player_name.as_deref() == Some(name)
                            || (!member_id.is_empty()
                                && self.primary_player_id.as_deref() == Some(member_id.as_str()));
                        members.push(PartyMember {
                            id: member_id,
                            name: name.to_string(),
                            job: job.to_string(),
                            role: role.to_string(),
                        });
                        if is_me {
                            self.primary_player_job = job.to_string();
                            self.primary_player_role = role.to_string();
                        }
                    }
                    self.party_members = members;
                    self.sync_party_to_js();
                }
                Vec::new()
            }
            "onPlayerChangedEvent" => {
                if let Some(detail) = val.get("detail") {
                    let cur = detail
                        .get("currentHP")
                        .and_then(Value::as_u64)
                        .unwrap_or(0) as u32;
                    let max = detail.get("maxHP").and_then(Value::as_u64).unwrap_or(0) as u32;
                    if cur > 0 || max > 0 {
                        #[cfg(feature = "js")]
                        self.js_runner.update_player_hp(cur, max);
                    }
                }
                Vec::new()
            }
            "LogLine" => {
                if let Some(raw) = val.get("rawLine").and_then(Value::as_str) {
                    return self.process_raw_line(raw, now_secs);
                }
                if let Some(arr) = val.get("line").and_then(Value::as_array) {
                    let parts: Vec<&str> = arr.iter().map(|v| v.as_str().unwrap_or("")).collect();
                    let joined = parts.join("|");
                    return self.process_log_fields(&parts, &joined, now_secs);
                }
                Vec::new()
            }
            _ => Vec::new(),
        }
    }

    pub fn process_raw_line(&mut self, raw_line: &str, now_secs: f64) -> Vec<HudEvent> {
        let fields: Vec<&str> = raw_line.split('|').collect();
        self.process_log_fields(&fields, raw_line, now_secs)
    }

    fn handle_zone_change(&mut self, zone_id: u32, fallback_name: &str) -> Vec<HudEvent> {
        self.active_zone_id = Some(zone_id);
        self.active_zone = None;
        #[cfg(feature = "js")]
        self.js_runner.reset();
        self.reset_fight();

        let (zone_name, mode) = if let Some(compiled) = self.compile_zone(zone_id) {
            let name = compiled.zone_name.clone();
            let mode = if compiled.has_complex_triggers {
                "hybrid".to_string()
            } else {
                "native".to_string()
            };
            self.active_zone = Some(compiled);
            (name, mode)
        } else {
            (fallback_name.to_string(), "fallback".to_string())
        };

        vec![
            HudEvent::Clear,
            HudEvent::Zone {
                zone_id,
                zone_name,
                mode,
            },
        ]
    }

    pub fn process_log_fields(
        &mut self,
        fields: &[&str],
        raw_line: &str,
        now_secs: f64,
    ) -> Vec<HudEvent> {
        let Some(&code) = fields.first() else {
            return Vec::new();
        };
        let mut out = Vec::new();

        if code == "01" {
            if let Some(hex_id) = fields.get(2) {
                if let Ok(zone_id) = u32::from_str_radix(hex_id.trim(), 16) {
                    let fallback_name = fields.get(3).copied().unwrap_or("Unknown Zone");
                    return self.handle_zone_change(zone_id, fallback_name);
                }
            }
            return out;
        }

        if code == "02" {
            if let Some(pid) = fields.get(2) {
                self.primary_player_id = Some((*pid).to_string());
            }
            if let Some(pname) = fields.get(3) {
                self.primary_player_name = Some((*pname).to_string());
                self.sync_party_to_js();
            }
            return out;
        }

        if code == "03" {
            if let (Some(&cid), Some(&cname), Some(&job_hex)) =
                (fields.get(2), fields.get(3), fields.get(4))
            {
                let is_me = self.primary_player_id.as_deref() == Some(cid)
                    || self.primary_player_name.as_deref() == Some(cname);
                if is_me {
                    if let Ok(job_id) = u32::from_str_radix(job_hex.trim(), 16) {
                        if job_id > 0 {
                            let (job, role) = resolve_job_id(job_id);
                            self.primary_player_job = job.to_string();
                            self.primary_player_role = role.to_string();
                            self.sync_party_to_js();
                        }
                    }
                }
            }
        }

        // Track real-time primary player HP/MaxHP (needed by Ridorana Construct 7 Math & HP-check mechanics)
        if code == "38" {
            if let (Some(&cid), Some(&cname), Some(&cur_s), Some(&max_s)) =
                (fields.get(2), fields.get(3), fields.get(5), fields.get(6))
            {
                let is_me = self.primary_player_id.as_deref() == Some(cid)
                    || (!cname.is_empty() && self.primary_player_name.as_deref() == Some(cname));
                if is_me {
                    if let (Ok(cur), Ok(max)) = (cur_s.parse::<u32>(), max_s.parse::<u32>()) {
                        #[cfg(feature = "js")]
                        self.js_runner.update_player_hp(cur, max);
                        #[cfg(not(feature = "js"))]
                        let _ = (cur, max);
                    }
                }
            }
            return out;
        }
        if code == "39" {
            if let (Some(&cid), Some(&cname), Some(&cur_s), Some(&max_s)) =
                (fields.get(2), fields.get(3), fields.get(4), fields.get(5))
            {
                let is_me = self.primary_player_id.as_deref() == Some(cid)
                    || (!cname.is_empty() && self.primary_player_name.as_deref() == Some(cname));
                if is_me {
                    if let (Ok(cur), Ok(max)) = (cur_s.parse::<u32>(), max_s.parse::<u32>()) {
                        #[cfg(feature = "js")]
                        self.js_runner.update_player_hp(cur, max);
                        #[cfg(not(feature = "js"))]
                        let _ = (cur, max);
                    }
                }
            }
            return out;
        }
        if matches!(code, "21" | "22") {
            if let (Some(&tid), Some(&tname), Some(&cur_s), Some(&max_s)) =
                (fields.get(6), fields.get(7), fields.get(24), fields.get(25))
            {
                let is_me = self.primary_player_id.as_deref() == Some(tid)
                    || (!tname.is_empty() && self.primary_player_name.as_deref() == Some(tname));
                if is_me {
                    if let (Ok(cur), Ok(max)) = (cur_s.parse::<u32>(), max_s.parse::<u32>()) {
                        if cur > 0 || max > 0 {
                            #[cfg(feature = "js")]
                            self.js_runner.update_player_hp(cur, max);
                        }
                    }
                }
            }
        }

        if code == "33" {
            if let Some(&cmd) = fields.get(3) {
                if matches!(cmd, "4000000F" | "40000010" | "40000005" | "40000003") {
                    self.reset_fight();
                    out.push(HudEvent::Clear);
                    return out;
                }
            }
        }
        if code == "260" {
            match fields.get(2).copied() {
                Some("0") => {
                    self.reset_fight();
                    out.push(HudEvent::Clear);
                    return out;
                }
                Some("1") => {
                    #[cfg(feature = "js")]
                    self.js_runner.update_in_combat(true);
                }
                _ => {}
            }
        }

        out.extend(self.flush_pending_triggers(now_secs));

        // Keep live combatant table synced for `callOverlayHandler({ call: 'getCombatants' })`
        #[cfg(feature = "js")]
        self.update_combatant_table(code, fields);

        let bucket_key = if code == "22" { "21" } else { code };

        // 1. Evaluate pure-native O(1) triggers
        if let Some(ref zone) = self.active_zone {
            if let Some(bucket) = zone.triggers_by_type.get(bucket_key) {
                for trig in bucket {
                    if !trigger_matches(
                        trig,
                        code,
                        fields,
                        raw_line,
                        self.primary_player_id.as_deref(),
                        self.primary_player_name.as_deref(),
                    ) {
                        continue;
                    }
                    if let Some(&until) = self.suppress_until.get(&trig.id) {
                        if now_secs < until {
                            continue;
                        }
                    }
                    if trig.suppress_seconds > 0.0 {
                        self.suppress_until
                            .insert(trig.id.clone(), now_secs + trig.suppress_seconds);
                    }
                    out.push(HudEvent::Alert {
                        id: trig.id.clone(),
                        level: trig.level.clone(),
                        text: trig.text.clone(),
                        tts: trig.tts.clone(),
                        ttl_ms: (trig.duration_seconds * 1000.0) as u64,
                        delay_ms: (trig.delay_seconds * 1000.0) as u64,
                    });
                }
            }
        }

        // 2. Evaluate O(1)-guarded pure-Rust JS triggers (`boa_engine`)
        #[cfg(feature = "js")]
        {
            let matched_js_indices: Vec<usize> = self
                .active_zone
                .as_ref()
                .and_then(|z| z.js_triggers_by_type.get(bucket_key))
                .map(|bucket| {
                    bucket
                        .iter()
                        .filter(|jt| {
                            check_common_ids(
                                code,
                                fields,
                                raw_line,
                                jt.non_player_source_only,
                                &jt.ability_ids,
                                &jt.effect_ids,
                                &jt.headmarker_ids,
                                &jt.tether_ids,
                                jt.regex.as_ref(),
                            )
                        })
                        .map(|jt| jt.js_index)
                        .collect()
                })
                .unwrap_or_default();

            for js_idx in matched_js_indices {
                match self
                    .js_runner
                    .evaluate_trigger(js_idx, code, fields, raw_line, now_secs)
                {
                    JsEvalResult::None => {}
                    JsEvalResult::Alert(ev) => out.push(ev),
                    JsEvalResult::Delayed { delay_secs, token } => {
                        self.pending_js_triggers
                            .push((now_secs + delay_secs, token));
                    }
                }
            }
        }

        // 3. Evaluate timeline syncs
        let cur_elapsed = self.current_elapsed(now_secs);
        let synced_time: Option<f64> = self.active_zone.as_ref().and_then(|zone| {
            for entry in &zone.timeline {
                if !timeline_entry_matches(entry, code, fields, raw_line) {
                    continue;
                }
                let in_window = if !self.timeline_active {
                    if entry.jump == Some(0.0) {
                        continue;
                    }
                    let normal_start =
                        entry.time - entry.window_before <= 0.0 || entry.window_before >= 500.0;
                    let mid_fight_ability_wake = matches!(code, "20" | "21" | "22")
                        && !entry.sync_ids.is_empty()
                        && entry.jump.is_none()
                        && entry.time > 0.0;
                    normal_start || mid_fight_ability_wake
                } else {
                    cur_elapsed >= (entry.time - entry.window_before)
                        && cur_elapsed <= (entry.time + entry.window_after)
                };
                if in_window {
                    return Some(entry.jump.unwrap_or(entry.time));
                }
            }
            None
        });

        if let Some(new_t) = synced_time {
            self.timeline_active = true;
            self.timeline_elapsed = new_t;
            self.timeline_anchor_wall = now_secs;
            if let Some(ref zone) = self.active_zone {
                let bars = collect_upcoming_bars(&zone.timeline, new_t);
                out.push(HudEvent::Timeline {
                    active: true,
                    elapsed: new_t,
                    bars,
                });
            }
            out.extend(self.evaluate_timeline_triggers(now_secs));
        }

        out
    }

    #[cfg(feature = "js")]
    fn update_combatant_table(&mut self, code: &str, fields: &[&str]) {
        let mut upsert = |patch: serde_json::Map<String, Value>| {
            self.js_runner.upsert_combatant(Value::Object(patch));
        };
        match code {
            "03" if fields.len() > 20 => {
                let mut m = serde_json::Map::new();
                m.insert("idHex".into(), Value::String(fields[2].to_string()));
                if !fields[3].is_empty() { m.insert("Name".into(), Value::String(fields[3].to_string())); }
                if let Ok(v) = u32::from_str_radix(fields[4].trim(), 16) { m.insert("Job".into(), v.into()); }
                if let Ok(v) = u32::from_str_radix(fields[5].trim(), 16) { m.insert("Level".into(), v.into()); }
                if !fields[6].is_empty() { m.insert("ownerHex".into(), Value::String(fields[6].to_string())); }
                if let Ok(v) = fields[9].parse::<u32>() { m.insert("BNpcNameID".into(), v.into()); }
                if let Ok(v) = fields[10].parse::<u32>() { m.insert("BNpcID".into(), v.into()); }
                if let Ok(v) = fields[11].parse::<u32>() { m.insert("CurrentHP".into(), v.into()); }
                if let Ok(v) = fields[12].parse::<u32>() { m.insert("MaxHP".into(), v.into()); }
                if let Ok(v) = fields[17].parse::<f64>() { m.insert("PosX".into(), v.into()); }
                if let Ok(v) = fields[18].parse::<f64>() { m.insert("PosY".into(), v.into()); }
                if let Ok(v) = fields[19].parse::<f64>() { m.insert("PosZ".into(), v.into()); }
                if let Ok(v) = fields[20].parse::<f64>() { m.insert("Heading".into(), v.into()); }
                upsert(m);
            }
            "04" if fields.len() > 2 => {
                self.js_runner.remove_combatant(fields[2]);
            }
            "20" if fields.len() > 12 => {
                let mut m = serde_json::Map::new();
                m.insert("idHex".into(), Value::String(fields[2].to_string()));
                if !fields[3].is_empty() { m.insert("Name".into(), Value::String(fields[3].to_string())); }
                if let Ok(v) = fields[9].parse::<f64>() { m.insert("PosX".into(), v.into()); }
                if let Ok(v) = fields[10].parse::<f64>() { m.insert("PosY".into(), v.into()); }
                if let Ok(v) = fields[11].parse::<f64>() { m.insert("PosZ".into(), v.into()); }
                if let Ok(v) = fields[12].parse::<f64>() { m.insert("Heading".into(), v.into()); }
                upsert(m);
            }
            "21" | "22" => {
                if fields.len() > 43 {
                    let mut m = serde_json::Map::new();
                    m.insert("idHex".into(), Value::String(fields[2].to_string()));
                    if !fields[3].is_empty() { m.insert("Name".into(), Value::String(fields[3].to_string())); }
                    if let Ok(v) = fields[40].parse::<f64>() { m.insert("PosX".into(), v.into()); }
                    if let Ok(v) = fields[41].parse::<f64>() { m.insert("PosY".into(), v.into()); }
                    if let Ok(v) = fields[42].parse::<f64>() { m.insert("PosZ".into(), v.into()); }
                    if let Ok(v) = fields[43].parse::<f64>() { m.insert("Heading".into(), v.into()); }
                    upsert(m);
                }
                if fields.len() > 33 && !fields[6].is_empty() && fields[6] != "E0000000" {
                    let mut m = serde_json::Map::new();
                    m.insert("idHex".into(), Value::String(fields[6].to_string()));
                    if !fields[7].is_empty() { m.insert("Name".into(), Value::String(fields[7].to_string())); }
                    if let Ok(v) = fields[30].parse::<f64>() { m.insert("PosX".into(), v.into()); }
                    if let Ok(v) = fields[31].parse::<f64>() { m.insert("PosY".into(), v.into()); }
                    if let Ok(v) = fields[32].parse::<f64>() { m.insert("PosZ".into(), v.into()); }
                    if let Ok(v) = fields[33].parse::<f64>() { m.insert("Heading".into(), v.into()); }
                    upsert(m);
                }
            }
            "263" if fields.len() > 7 => {
                let mut m = serde_json::Map::new();
                m.insert("idHex".into(), Value::String(fields[2].to_string()));
                if let Ok(v) = fields[4].parse::<f64>() { m.insert("PosX".into(), v.into()); }
                if let Ok(v) = fields[5].parse::<f64>() { m.insert("PosY".into(), v.into()); }
                if let Ok(v) = fields[6].parse::<f64>() { m.insert("PosZ".into(), v.into()); }
                if let Ok(v) = fields[7].parse::<f64>() { m.insert("Heading".into(), v.into()); }
                upsert(m);
            }
            "264" if fields.len() > 9 => {
                let mut m = serde_json::Map::new();
                m.insert("idHex".into(), Value::String(fields[2].to_string()));
                if let Ok(v) = fields[6].parse::<f64>() { m.insert("PosX".into(), v.into()); }
                if let Ok(v) = fields[7].parse::<f64>() { m.insert("PosY".into(), v.into()); }
                if let Ok(v) = fields[8].parse::<f64>() { m.insert("PosZ".into(), v.into()); }
                if let Ok(v) = fields[9].parse::<f64>() { m.insert("Heading".into(), v.into()); }
                upsert(m);
            }
            "271" if fields.len() > 8 => {
                let mut m = serde_json::Map::new();
                m.insert("idHex".into(), Value::String(fields[2].to_string()));
                if let Ok(v) = fields[6].parse::<f64>() { m.insert("PosX".into(), v.into()); }
                if let Ok(v) = fields[7].parse::<f64>() { m.insert("PosY".into(), v.into()); }
                if let Ok(v) = fields[8].parse::<f64>() { m.insert("PosZ".into(), v.into()); }
                if let Ok(v) = fields[3].parse::<f64>() { m.insert("Heading".into(), v.into()); }
                upsert(m);
            }
            "261" if fields.len() > 5 && matches!(fields[2], "Add" | "Change") => {
                let mut m = serde_json::Map::new();
                let mut any = false;
                let mut i = 4usize;
                while i + 1 < fields.len() {
                    let k = fields[i];
                    let v = fields[i + 1];
                    match k {
                        "PosX" => if let Ok(n) = v.parse::<f64>() { m.insert("PosX".into(), n.into()); any = true; },
                        "PosY" => if let Ok(n) = v.parse::<f64>() { m.insert("PosY".into(), n.into()); any = true; },
                        "PosZ" => if let Ok(n) = v.parse::<f64>() { m.insert("PosZ".into(), n.into()); any = true; },
                        "Heading" => if let Ok(n) = v.parse::<f64>() { m.insert("Heading".into(), n.into()); any = true; },
                        "BNpcID" => if let Ok(n) = v.parse::<u32>() { m.insert("BNpcID".into(), n.into()); any = true; },
                        "BNpcNameID" => if let Ok(n) = v.parse::<u32>() { m.insert("BNpcNameID".into(), n.into()); any = true; },
                        _ => {}
                    }
                    i += 2;
                }
                if any {
                    m.insert("idHex".into(), Value::String(fields[3].to_string()));
                    upsert(m);
                }
            }
            _ => {}
        }
    }
}

#[allow(clippy::too_many_arguments)]
fn check_common_ids(
    code: &str,
    fields: &[&str],
    raw_line: &str,
    non_player_source_only: bool,
    ability_ids: &HashSet<String>,
    effect_ids: &HashSet<String>,
    headmarker_ids: &HashSet<String>,
    tether_ids: &HashSet<String>,
    regex: Option<&Regex>,
) -> bool {
    if non_player_source_only {
        let src_idx = match code {
            "26" | "30" => 5,
            _ => 2,
        };
        if let Some(src) = fields.get(src_idx) {
            if is_player_id(src) {
                return false;
            }
        }
    }
    if !ability_ids.is_empty() {
        let ab_idx = if code == "263" || code == "264" { 3 } else { 4 };
        let ab = fields.get(ab_idx).map(|s| s.to_uppercase()).unwrap_or_default();
        if !ability_ids.contains(&ab) {
            return false;
        }
    }
    if !effect_ids.is_empty() {
        let eff = fields.get(2).map(|s| s.to_uppercase()).unwrap_or_default();
        if !effect_ids.contains(&eff) {
            return false;
        }
    }
    if !headmarker_ids.is_empty() {
        let hm = fields.get(6).map(|s| s.to_uppercase()).unwrap_or_default();
        if !headmarker_ids.contains(&hm) {
            return false;
        }
    }
    if !tether_ids.is_empty() {
        let te = fields.get(8).map(|s| s.to_uppercase()).unwrap_or_default();
        if !tether_ids.contains(&te) {
            return false;
        }
    }
    if let Some(re) = regex {
        if !re.is_match(raw_line) {
            return false;
        }
    }
    true
}

fn trigger_matches(
    trig: &CompiledTrigger,
    code: &str,
    fields: &[&str],
    raw_line: &str,
    primary_id: Option<&str>,
    primary_name: Option<&str>,
) -> bool {
    if !check_common_ids(
        code,
        fields,
        raw_line,
        trig.non_player_source_only,
        &trig.ability_ids,
        &trig.effect_ids,
        &trig.headmarker_ids,
        &trig.tether_ids,
        trig.regex.as_ref(),
    ) {
        return false;
    }

    if trig.target_self_only {
        let (tid_idx, tname_idx) = match code {
            "20" | "21" | "22" => (6, 7),
            "26" | "30" => (7, 8),
            "27" => (2, 3),
            "35" => (4, 5),
            _ => (6, 7),
        };
        let id_match = primary_id
            .map(|p| fields.get(tid_idx).copied() == Some(p))
            .unwrap_or(false);
        let name_match = primary_name
            .map(|p| fields.get(tname_idx).copied() == Some(p))
            .unwrap_or(false);
        if !id_match && !name_match {
            return false;
        }
    }
    true
}

fn normalize_zone_key(s: &str) -> String {
    s.chars()
        .filter(|c| c.is_alphanumeric())
        .flat_map(|c| c.to_lowercase())
        .collect()
}

fn timeline_entry_matches(
    entry: &CompiledTimelineEntry,
    code: &str,
    fields: &[&str],
    raw_line: &str,
) -> bool {
    if let Some(ref sync_type) = entry.sync_line_type {
        let code_matches = sync_type == code || (sync_type == "21" && code == "22");
        if !code_matches {
            return false;
        }
        if entry.sync_ids.is_empty() && entry.sync_param1.is_none() {
            return false;
        }
        if !entry.sync_ids.is_empty() {
            let id_idx = match sync_type.as_str() {
                "33" | "41" => 3,
                "26" => 2,
                "27" => 6,
                _ => 4,
            };
            let actual = fields
                .get(id_idx)
                .map(|s| s.to_uppercase())
                .unwrap_or_default();
            if !entry.sync_ids.contains(&actual) {
                return false;
            }
        }
        if let Some(ref p1) = entry.sync_param1 {
            let p1_idx = if sync_type == "33" { 4 } else { 5 };
            let actual = fields
                .get(p1_idx)
                .map(|s| s.to_uppercase())
                .unwrap_or_default();
            if actual.trim_start_matches('0') != p1.trim_start_matches('0') {
                return false;
            }
        }
        return true;
    }

    if let Some(ref re) = entry.sync_regex {
        return re.is_match(raw_line);
    }

    false
}

fn collect_upcoming_bars(timeline: &[CompiledTimelineEntry], elapsed: f64) -> Vec<TimelineBar> {
    let mut bars = Vec::new();
    for e in timeline {
        if e.is_hidden {
            continue;
        }
        let rem = e.time - elapsed;
        if (-0.5..=30.0).contains(&rem) {
            bars.push(TimelineBar {
                label: e.label.clone(),
                target_time: e.time,
                remaining: rem.max(0.0),
                duration: e.duration.unwrap_or(5.0),
            });
            if bars.len() >= 6 {
                break;
            }
        }
    }
    bars
}

#[cfg(test)]
mod tests {
    use super::*;

    const SAMPLE_IR: &str = r#"{
      "version": 1,
      "zones": [{
        "zoneId": 1345,
        "zoneName": "The Clyteum",
        "hasComplexTriggers": false,
        "jsPreamble": "const scorpionCenterX = -615; const scorpionCenterY = 575;",
        "triggers": [
          {
            "id": "Clyteum Eyes on Me",
            "lineType": "20",
            "abilityIds": ["BF00"],
            "nonPlayerSourceOnly": true,
            "targetSelfOnly": false,
            "suppressSeconds": 1.0,
            "delaySeconds": 0.0,
            "level": "info",
            "text": "aoe",
            "tts": "aoe",
            "durationSeconds": 4.0
          },
          {
            "id": "Clyteum Motion Tracker",
            "lineType": "26",
            "effectIds": ["1447"],
            "nonPlayerSourceOnly": true,
            "targetSelfOnly": true,
            "suppressSeconds": 0.0,
            "delaySeconds": 0.0,
            "level": "alarm",
            "text": "Stop Everything!",
            "tts": "Stop Everything!",
            "durationSeconds": 4.0
          }
        ],
        "jsTriggers": [
          {
            "id": "Clyteum Petrifying Beam",
            "lineType": "20",
            "abilityIds": ["C3FF", "C400"],
            "nonPlayerSourceOnly": true,
            "jsSource": "{ id: 'Clyteum Petrifying Beam', alertText: (_d, m, o) => { const dy = parseFloat(m.y) - scorpionCenterY; const left = m.id === 'C3FF'; return dy < 0 ? (left ? o.dirNE() : o.dirNW()) : (left ? o.dirSW() : o.dirSE()); }, outputStrings: { dirNE: Outputs.dirNE, dirNW: Outputs.dirNW, dirSE: Outputs.dirSE, dirSW: Outputs.dirSW } }"
          }
        ],
        "timeline": [
          {
            "time": 1000.0,
            "label": "--sync--",
            "syncLineType": "41",
            "syncIds": ["7DC"],
            "syncParam1": "1583",
            "windowBefore": 1000.0,
            "windowAfter": 1.0,
            "isHidden": true
          },
          {
            "time": 1009.3,
            "label": "Eyes on Me",
            "syncLineType": "21",
            "syncIds": ["BF00"],
            "windowBefore": 2.5,
            "windowAfter": 2.5,
            "isHidden": false
          },
          {
            "time": 1025.9,
            "label": "Petrifying Beam",
            "syncLineType": "21",
            "syncIds": ["C401", "C402"],
            "windowBefore": 2.5,
            "windowAfter": 2.5,
            "isHidden": false
          }
        ]
      }]
    }"#;

    #[test]
    fn replays_clyteum_zone_triggers_party_timeline_and_wipe() {
        let mut engine = AetherEngine::from_json(SAMPLE_IR).unwrap();
        assert_eq!(engine.zone_count(), 1);

        engine.process_ws_message(
            r#"{"type":"ChangePrimaryPlayer","charID":273166623,"charName":"Momo Pomomo"}"#,
            0.5,
        );
        engine.process_ws_message(
            r#"{"type":"PartyChanged","party":[{"id":"1048311F","name":"Momo Pomomo","job":21,"inParty":true}]}"#,
            0.6,
        );
        assert_eq!(engine.primary_job(), "WAR");
        assert_eq!(engine.primary_role(), "tank");

        let evs = engine.process_raw_line("01|2026-12-19T13:09:47Z|541|the Clyteum|h", 1.0);
        assert!(evs
            .iter()
            .any(|e| matches!(e, HudEvent::Zone { zone_id: 1345, mode, .. } if mode == "native")));

        let seal = engine.process_raw_line("41|2026-12-19T13:15:14Z|80030068|7DC|02|1583|0F|h", 10.0);
        assert!(seal
            .iter()
            .any(|e| matches!(e, HudEvent::Timeline { active: true, bars, .. } if bars.len() == 2 && bars[0].label == "Eyes on Me")));

        let cast1 = engine.process_raw_line("20|2026-12-19T13:15:19Z|40001438|Eye of the Scorpion|BF00|Eyes on Me|40001438|Eye of the Scorpion|4.7", 14.4);
        assert!(cast1
            .iter()
            .any(|e| matches!(e, HudEvent::Alert { id, text, .. } if id == "Clyteum Eyes on Me" && text == "aoe")));
        let cast_dup = engine.process_raw_line("20|2026-12-19T13:15:19Z|40001438|Eye of the Scorpion|BF00|Eyes on Me|40001438|Eye of the Scorpion|4.7", 14.6);
        assert!(cast_dup.is_empty());

        let other = engine.process_raw_line("26|2026-12-19T13:16:17Z|1447|Motion Tracker|4.0|E0000000||10999999|Other Guy|00", 20.0);
        assert!(other.is_empty());
        let self_debuff = engine.process_raw_line("26|2026-12-19T13:16:17Z|1447|Motion Tracker|4.0|E0000000||1048311F|Momo Pomomo|00", 20.1);
        assert!(self_debuff
            .iter()
            .any(|e| matches!(e, HudEvent::Alert { level, text, .. } if level == "alarm" && text == "Stop Everything!")));

        #[cfg(feature = "js")]
        {
            let beam_ne = engine.process_raw_line(
                "20|2026-12-19T13:15:23Z|40001438|Eye of the Scorpion|C3FF|Petrifying Beam|40001438|Eye of the Scorpion|4.0|-615.0|555.0|0.0|0.0",
                22.0,
            );
            assert!(beam_ne
                .iter()
                .any(|e| matches!(e, HudEvent::Alert { text, .. } if text == "Northeast")));
            let beam_nw = engine.process_raw_line(
                "20|2026-12-19T13:15:33Z|40001438|Eye of the Scorpion|C400|Petrifying Beam|40001438|Eye of the Scorpion|4.0|-615.0|555.0|0.0|0.0",
                25.0,
            );
            assert!(beam_nw
                .iter()
                .any(|e| matches!(e, HudEvent::Alert { text, .. } if text == "Northwest")));
        }

        let wipe = engine.process_raw_line("33|2026-12-19T13:17:00Z|80030068|4000000F|00|00|00|00", 50.0);
        assert_eq!(wipe, vec![HudEvent::Clear]);
    }

    #[cfg(feature = "js")]
    #[test]
    fn verifies_delayed_collectors_netregex_and_extended_fields() {
        let ir = r#"{
          "version": 1,
          "zones": [{
            "zoneId": 9999,
            "zoneName": "Systemic Audit Arena",
            "hasComplexTriggers": false,
            "jsPreamble": "var __aetherInitData = () => ({ marks: [], flag: '' }); __aetherResetData();",
            "triggers": [
              {
                "id": "Native Self Tether",
                "lineType": "35",
                "tetherIds": ["0054"],
                "nonPlayerSourceOnly": false,
                "targetSelfOnly": true,
                "suppressSeconds": 0,
                "delaySeconds": 0,
                "level": "alert",
                "text": "Stretch Tether",
                "durationSeconds": 4
              }
            ],
            "jsTriggers": [
              {
                "id": "Collect Mark",
                "lineType": "27",
                "nonPlayerSourceOnly": false,
                "jsSource": "{ id: 'Collect Mark', type: 'HeadMarker', netRegex: { id: '00AA' }, preRun: (data, matches) => { data.marks.push(matches.target); } }"
              },
              {
                "id": "Delayed Announce",
                "lineType": "27",
                "nonPlayerSourceOnly": false,
                "jsSource": "{ id: 'Delayed Announce', type: 'HeadMarker', netRegex: { id: '00AA' }, suppressSeconds: 5, delaySeconds: 0.5, alertText: (data) => 'Marks=' + data.marks.length + ':' + data.inCombat + ':' + data.party.nameFromId('10000001'), run: (data) => { data.marks = []; } }"
              },
              {
                "id": "MapEffect Guarded",
                "lineType": "257",
                "nonPlayerSourceOnly": false,
                "jsSource": "{ id: 'MapEffect Guarded', type: 'MapEffect', netRegex: { flags: '00020001', location: '04' }, alertText: () => 'MapEffect OK' }"
              },
              {
                "id": "AbilityExtra Coords",
                "lineType": "264",
                "nonPlayerSourceOnly": false,
                "jsSource": "{ id: 'AbilityExtra Coords', type: 'AbilityExtra', netRegex: { id: 'AAAA' }, alertText: (_d, m) => 'XY=' + m.x + ',' + m.y }"
              },
              {
                "id": "NpcYell Filter",
                "lineType": "266",
                "nonPlayerSourceOnly": false,
                "jsSource": "{ id: 'NpcYell Filter', type: 'NpcYell', netRegex: { npcNameId: '3482', npcYellId: '1234' }, alertText: (_d, m) => 'Yell=' + m.npcYellId }"
              },
              {
                "id": "BattleTalk2 Filter",
                "lineType": "267",
                "nonPlayerSourceOnly": false,
                "jsSource": "{ id: 'BattleTalk2 Filter', type: 'BattleTalk2', netRegex: { instanceContentTextId: '48AE' }, alertText: (_d, m) => 'Talk=' + m.instanceContentTextId }"
              },
              {
                "id": "CombatantMemory Pairs",
                "lineType": "261",
                "nonPlayerSourceOnly": false,
                "jsSource": "{ id: 'CombatantMemory Pairs', type: 'CombatantMemory', netRegex: { change: 'Add', pairBNpcID: '9876' }, alertText: (_d, m) => 'MemX=' + m.pairPosX }"
              },
              {
                "id": "NameToggle Filter",
                "lineType": "34",
                "nonPlayerSourceOnly": false,
                "jsSource": "{ id: 'NameToggle Filter', type: 'NameToggle', netRegex: { name: 'Looming Shadow', toggle: '01' }, alertText: () => 'Add Spawned' }"
              }
            ],
            "timeline": []
          }]
        }"#;

        let mut engine = AetherEngine::from_json(ir).unwrap();
        engine.process_ws_message(
            r#"{"type":"ChangePrimaryPlayer","charID":268435457,"charName":"Hero One"}"#,
            0.1,
        );
        engine.process_ws_message(
            r#"{"type":"PartyChanged","party":[{"id":"10000001","name":"Hero One","job":21,"inParty":true}]}"#,
            0.2,
        );
        engine.process_raw_line("01|ts|270F|Systemic Audit Arena|h", 1.0);
        engine.process_raw_line("260|ts|1|h", 1.1); // inCombat = true

        // 1. Delayed collector: 3 markers arrive over 0.3s; delayed alert must fire at t+0.5 with ALL 3!
        assert!(engine.process_raw_line("27|ts|10000001|Hero One|0|0|00AA|00", 10.0).is_empty());
        assert!(engine.process_raw_line("27|ts|10000002|Hero Two|0|0|00AA|00", 10.1).is_empty());
        assert!(engine.process_raw_line("27|ts|10000003|Hero Three|0|0|00AA|00", 10.3).is_empty());
        assert!(engine.flush_pending_triggers(10.4).is_empty());
        let delayed = engine.flush_pending_triggers(10.55);
        assert!(delayed
            .iter()
            .any(|e| matches!(e, HudEvent::Alert { text, .. } if text == "Marks=3:true:Hero One")));

        // 2. MapEffect netRegex filtering
        assert!(engine.process_raw_line("257|ts|8003|00080004|04|0|0", 11.0).is_empty());
        let me_ok = engine.process_raw_line("257|ts|8003|00020001|04|0|0", 11.1);
        assert!(me_ok.iter().any(|e| matches!(e, HudEvent::Alert { text, .. } if text == "MapEffect OK")));

        // 3. AbilityExtra 264 exact x/y indices (6, 7)
        let ae = engine.process_raw_line("264|ts|40001111|AAAA|99|1|112.5|87.5|0.0|1.57|40001111", 12.0);
        assert!(ae.iter().any(|e| matches!(e, HudEvent::Alert { text, .. } if text == "XY=112.5,87.5")));

        // 4. NpcYell 266 npcYellId filtering
        assert!(engine.process_raw_line("266|ts|40001111|3482|9999", 13.0).is_empty());
        let ny = engine.process_raw_line("266|ts|40001111|3482|1234", 13.1);
        assert!(ny.iter().any(|e| matches!(e, HudEvent::Alert { text, .. } if text == "Yell=1234")));

        // 5. BattleTalk2 267 instanceContentTextId at index 5
        assert!(engine.process_raw_line("267|ts|40001111|8003|1234|FFFF|5000", 14.0).is_empty());
        let bt = engine.process_raw_line("267|ts|40001111|8003|1234|48AE|5000", 14.1);
        assert!(bt.iter().any(|e| matches!(e, HudEvent::Alert { text, .. } if text == "Talk=48AE")));

        // 6. CombatantMemory 261 dynamic pair* fields
        let cm = engine.process_raw_line("261|ts|Add|40001234|BNpcID|9876|PosX|105.0|PosY|95.0", 15.0);
        assert!(cm.iter().any(|e| matches!(e, HudEvent::Alert { text, .. } if text == "MemX=105.0")));

        // 7. NameToggle 34 name + toggle filtering
        assert!(engine.process_raw_line("34|ts|40001111|Looming Shadow|40001111|Looming Shadow|00", 16.0).is_empty());
        let nt = engine.process_raw_line("34|ts|40001111|Looming Shadow|40001111|Looming Shadow|01", 16.1);
        assert!(nt.iter().any(|e| matches!(e, HudEvent::Alert { text, .. } if text == "Add Spawned")));

        // 8. Native Tether 35 targetSelfOnly uses indices (4, 5)
        assert!(engine.process_raw_line("35|ts|40001111|Boss|10000002|Hero Two|0|0|0054", 17.0).is_empty());
        let te = engine.process_raw_line("35|ts|40001111|Boss|10000001|Hero One|0|0|0054", 17.1);
        assert!(te.iter().any(|e| matches!(e, HudEvent::Alert { text, .. } if text == "Stretch Tether")));

        // 9. Wipe cancels pending delayed triggers cleanly
        assert!(engine.process_raw_line("27|ts|10000001|Hero One|0|0|00AA|00", 20.0).is_empty());
        engine.process_raw_line("33|ts|8003|4000000F|00|00|00|00", 20.2);
        assert!(engine.flush_pending_triggers(21.0).is_empty());
    }

    #[cfg(feature = "js")]
    #[test]
    fn executes_promise_get_combatants_response_output_strings_and_false_condition() {
        let ir = r#"{
          "version": 1,
          "zones": [{
            "zoneId": 9998,
            "zoneName": "Promise Combatants Arena",
            "hasComplexTriggers": false,
            "jsPreamble": "var __aetherInitData = () => ({ actors: [] }); __aetherResetData();",
            "triggers": [],
            "jsTriggers": [
              {
                "id": "Disabled Trigger",
                "lineType": "20",
                "abilityIds": ["92C7"],
                "nonPlayerSourceOnly": true,
                "jsSource": "{ id: 'Disabled Trigger', type: 'StartsUsing', netRegex: { id: '92C7' }, condition: false, alertText: () => 'SHOULD NEVER FIRE' }"
              },
              {
                "id": "Actor Collector Promise",
                "lineType": "20",
                "abilityIds": ["92C7"],
                "nonPlayerSourceOnly": true,
                "jsSource": "{ id: 'Actor Collector Promise', type: 'StartsUsing', netRegex: { id: '92C7' }, promise: async (data) => { data.actors = (await callOverlayHandler({ call: 'getCombatants', names: ['Wicked Replica'] })).combatants; }, response: (data, _m, output) => { output.responseOutputStrings = { dirS: { en: 'South' } }; return data.actors.length === 1 && Math.abs(data.actors[0].Heading + 1.57) < 0.05 ? { alertText: output.dirS() } : null; } }"
              }
            ],
            "timeline": []
          }]
        }"#;

        let mut engine = AetherEngine::from_json(ir).unwrap();
        engine.process_raw_line("01|ts|270E|Promise Combatants Arena|h", 1.0);
        // Spawn Wicked Replica via 03, then reposition via 271
        engine.process_raw_line(
            "03|ts|40005D7B|Wicked Replica|00|64|0000|0000||13562|16996|100|100|0|0|||105.0|100.0|0.0|0.0",
            2.0,
        );
        engine.process_raw_line("271|ts|40005D7B|-1.5708|0|0|110.0|100.0|0.0", 2.5);

        let evs = engine.process_raw_line(
            "20|ts|40005D77|Wicked Thunder|92C7|Wrath of Zeus|40005D77|Wicked Thunder|4.7|100.0|100.0|0.0|0.0",
            3.0,
        );
        assert!(evs
            .iter()
            .any(|e| matches!(e, HudEvent::Alert { id, text, .. } if id == "Actor Collector Promise" && text == "South")));
        assert!(!evs
            .iter()
            .any(|e| matches!(e, HudEvent::Alert { id, .. } if id == "Disabled Trigger")));
    }
}
