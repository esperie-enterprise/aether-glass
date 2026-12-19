//! Pure-Rust embedded JavaScript engine (`boa_engine`) for O(1)-guarded stateful cactbot triggers.
//! Exact runtime parity with macOS `JSCTriggerRunner.swift` — zero WebView, zero C/C++ FFI.

#![cfg(feature = "js")]

use crate::engine::{HudEvent, PartyMember};
use boa_engine::{Context, Source};
use serde_json::json;
use std::sync::{mpsc, Mutex};
use std::thread;

pub enum JsEvalResult {
    None,
    Alert(HudEvent),
    Delayed { delay_secs: f64, token: u64 },
}

enum JsCmd {
    LoadZone {
        preamble: Option<String>,
        js_sources: Vec<String>,
        me: String,
        job: String,
        role: String,
        party: Vec<PartyMember>,
    },
    Reset,
    ResetFightData {
        me: String,
        job: String,
        role: String,
        party: Vec<PartyMember>,
    },
    SyncParty {
        me: String,
        job: String,
        role: String,
        party: Vec<PartyMember>,
    },
    UpdateHp {
        current: u32,
        max: u32,
    },
    SetInCombat(bool),
    UpsertCombatant(serde_json::Value),
    RemoveCombatant(String),
    SeedCombatants(serde_json::Value),
    Evaluate {
        index: usize,
        code: String,
        fields: Vec<String>,
        raw_line: String,
        now_secs: f64,
        reply: mpsc::SyncSender<JsEvalResult>,
    },
    ResumeDelayed {
        token: u64,
        now_secs: f64,
        reply: mpsc::SyncSender<Option<HudEvent>>,
    },
    Shutdown,
}

struct WorkerHandle {
    tx: Mutex<mpsc::Sender<JsCmd>>,
    join: Option<thread::JoinHandle<()>>,
}

impl Drop for WorkerHandle {
    fn drop(&mut self) {
        if let Ok(tx) = self.tx.lock() {
            let _ = tx.send(JsCmd::Shutdown);
        }
        if let Some(handle) = self.join.take() {
            let _ = handle.join();
        }
    }
}

/// Thread-safe (`Send + Sync`) wrapper around a dedicated single-threaded `boa_engine::Context` worker.
pub struct JsTriggerRunner {
    worker: Option<WorkerHandle>,
    compiled_count: usize,
    last_me: String,
    last_job: String,
    last_role: String,
    last_party: Vec<PartyMember>,
    last_current_hp: u32,
    last_max_hp: u32,
}

impl JsTriggerRunner {
    pub fn new() -> Self {
        Self {
            worker: None,
            compiled_count: 0,
            last_me: String::new(),
            last_job: "ADV".to_string(),
            last_role: "dps".to_string(),
            last_party: Vec::new(),
            last_current_hp: 0,
            last_max_hp: 0,
        }
    }

    fn ensure_worker(&mut self) -> Option<&WorkerHandle> {
        if self.worker.is_none() {
            let (tx, rx) = mpsc::channel::<JsCmd>();
            let join = thread::Builder::new()
                .name("aether-boa-js".to_string())
                .spawn(move || js_worker_loop(rx))
                .ok()?;
            self.worker = Some(WorkerHandle {
                tx: Mutex::new(tx),
                join: Some(join),
            });
        }
        self.worker.as_ref()
    }

    fn send_cmd(&self, cmd: JsCmd) {
        if let Some(ref w) = self.worker {
            if let Ok(tx) = w.tx.lock() {
                let _ = tx.send(cmd);
            }
        }
    }

    pub fn reset(&mut self) {
        self.compiled_count = 0;
        self.send_cmd(JsCmd::Reset);
    }

    pub fn load_zone(
        &mut self,
        preamble: Option<&str>,
        js_sources: &[String],
        primary_player: Option<&str>,
        job: &str,
        role: &str,
        party: &[PartyMember],
    ) {
        self.last_me = primary_player.unwrap_or("").to_string();
        self.last_job = job.to_string();
        self.last_role = role.to_string();
        self.last_party = party.to_vec();

        if js_sources.is_empty() {
            self.reset();
            return;
        }

        self.compiled_count = js_sources.len();
        let cmd = JsCmd::LoadZone {
            preamble: preamble.map(|s| s.to_string()),
            js_sources: js_sources.to_vec(),
            me: self.last_me.clone(),
            job: self.last_job.clone(),
            role: self.last_role.clone(),
            party: self.last_party.clone(),
        };
        if let Some(w) = self.ensure_worker() {
            if let Ok(tx) = w.tx.lock() {
                let _ = tx.send(cmd);
            }
        }
    }

    pub fn reset_fight_data(&mut self) {
        self.send_cmd(JsCmd::ResetFightData {
            me: self.last_me.clone(),
            job: self.last_job.clone(),
            role: self.last_role.clone(),
            party: self.last_party.clone(),
        });
    }

    pub fn update_player_and_party(
        &mut self,
        me: Option<&str>,
        job: &str,
        role: &str,
        party: &[PartyMember],
    ) {
        if let Some(m) = me {
            if !m.is_empty() {
                self.last_me = m.to_string();
            }
        }
        self.last_job = job.to_string();
        self.last_role = role.to_string();
        self.last_party = party.to_vec();
        self.send_cmd(JsCmd::SyncParty {
            me: self.last_me.clone(),
            job: self.last_job.clone(),
            role: self.last_role.clone(),
            party: self.last_party.clone(),
        });
    }

    pub fn update_player_hp(&mut self, current: u32, max: u32) {
        self.last_current_hp = current;
        self.last_max_hp = max;
        self.send_cmd(JsCmd::UpdateHp { current, max });
    }

    pub fn update_in_combat(&mut self, in_combat: bool) {
        self.send_cmd(JsCmd::SetInCombat(in_combat));
    }

    pub fn upsert_combatant(&mut self, patch: serde_json::Value) {
        self.send_cmd(JsCmd::UpsertCombatant(patch));
    }

    pub fn remove_combatant(&mut self, id_hex: &str) {
        self.send_cmd(JsCmd::RemoveCombatant(id_hex.to_string()));
    }

    pub fn seed_combatants(&mut self, list: serde_json::Value) {
        self.send_cmd(JsCmd::SeedCombatants(list));
    }

    pub fn evaluate_trigger(
        &mut self,
        index: usize,
        code: &str,
        fields: &[&str],
        raw_line: &str,
        now_secs: f64,
    ) -> JsEvalResult {
        if index >= self.compiled_count {
            return JsEvalResult::None;
        }
        let Some(w) = self.worker.as_ref() else {
            return JsEvalResult::None;
        };
        let (reply_tx, reply_rx) = mpsc::sync_channel(1);
        let cmd = JsCmd::Evaluate {
            index,
            code: code.to_string(),
            fields: fields.iter().map(|s| (*s).to_string()).collect(),
            raw_line: raw_line.to_string(),
            now_secs,
            reply: reply_tx,
        };
        if let Ok(tx) = w.tx.lock() {
            if tx.send(cmd).is_err() {
                return JsEvalResult::None;
            }
        } else {
            return JsEvalResult::None;
        }
        reply_rx.recv().unwrap_or(JsEvalResult::None)
    }

    pub fn resume_delayed_trigger(&mut self, token: u64, now_secs: f64) -> Option<HudEvent> {
        let w = self.worker.as_ref()?;
        let (reply_tx, reply_rx) = mpsc::sync_channel(1);
        let cmd = JsCmd::ResumeDelayed {
            token,
            now_secs,
            reply: reply_tx,
        };
        if let Ok(tx) = w.tx.lock() {
            tx.send(cmd).ok()?;
        } else {
            return None;
        }
        reply_rx.recv().ok().flatten()
    }
}

fn js_worker_loop(rx: mpsc::Receiver<JsCmd>) {
    let mut ctx: Option<Context> = None;

    while let Ok(cmd) = rx.recv() {
        match cmd {
            JsCmd::Shutdown => break,
            JsCmd::Reset => {
                ctx = None;
            }
            JsCmd::LoadZone {
                preamble,
                js_sources,
                me,
                job,
                role,
                party,
            } => {
                let mut new_ctx = Context::default();
                let _ = new_ctx.eval(Source::from_bytes(RUNTIME_SHIM_JS));
                if let Some(ref pre) = preamble {
                    if !pre.is_empty() {
                        let _ = new_ctx.eval(Source::from_bytes(pre));
                    }
                }
                let _ = new_ctx.eval(Source::from_bytes("var __aetherTrigs = [];"));
                for (idx, src) in js_sources.iter().enumerate() {
                    let script = format!(
                        "try {{ __aetherTrigs[{idx}] = ({src}); }} catch (_e) {{ __aetherTrigs[{idx}] = null; }}"
                    );
                    let _ = new_ctx.eval(Source::from_bytes(&script));
                }
                sync_party_in_ctx(&mut new_ctx, &me, &job, &role, &party);
                ctx = Some(new_ctx);
            }
            JsCmd::ResetFightData {
                me,
                job,
                role,
                party,
            } => {
                if let Some(ref mut c) = ctx {
                    let _ = c.eval(Source::from_bytes("__aetherResetData();"));
                    sync_party_in_ctx(c, &me, &job, &role, &party);
                }
            }
            JsCmd::SyncParty {
                me,
                job,
                role,
                party,
            } => {
                if let Some(ref mut c) = ctx {
                    sync_party_in_ctx(c, &me, &job, &role, &party);
                }
            }
            JsCmd::UpdateHp { current, max } => {
                if let Some(ref mut c) = ctx {
                    let script = format!("__aetherUpdateHP({current}, {max});");
                    let _ = c.eval(Source::from_bytes(&script));
                }
            }
            JsCmd::SetInCombat(in_combat) => {
                if let Some(ref mut c) = ctx {
                    let script = format!(
                        "__aetherSetInCombat({});",
                        if in_combat { "true" } else { "false" }
                    );
                    let _ = c.eval(Source::from_bytes(&script));
                }
            }
            JsCmd::UpsertCombatant(patch) => {
                if let Some(ref mut c) = ctx {
                    let script = format!("__aetherUpsertCombatant({patch});");
                    let _ = c.eval(Source::from_bytes(&script));
                }
            }
            JsCmd::RemoveCombatant(id_hex) => {
                if let Some(ref mut c) = ctx {
                    let id_json = json!(id_hex);
                    let script = format!("__aetherRemoveCombatant({id_json});");
                    let _ = c.eval(Source::from_bytes(&script));
                }
            }
            JsCmd::SeedCombatants(list) => {
                if let Some(ref mut c) = ctx {
                    let script = format!("__aetherSeedCombatants({list});");
                    let _ = c.eval(Source::from_bytes(&script));
                }
            }
            JsCmd::Evaluate {
                index,
                code,
                fields,
                raw_line,
                now_secs,
                reply,
            } => {
                let field_refs: Vec<&str> = fields.iter().map(|s| s.as_str()).collect();
                let ev = ctx
                    .as_mut()
                    .map(|c| eval_trigger_in_ctx(c, index, &code, &field_refs, &raw_line, now_secs))
                    .unwrap_or(JsEvalResult::None);
                let _ = reply.send(ev);
            }
            JsCmd::ResumeDelayed {
                token,
                now_secs,
                reply,
            } => {
                let ev = ctx
                    .as_mut()
                    .and_then(|c| resume_delayed_in_ctx(c, token, now_secs));
                let _ = reply.send(ev);
            }
        }
    }
}

fn sync_party_in_ctx(
    ctx: &mut Context,
    me: &str,
    job: &str,
    role: &str,
    party: &[PartyMember],
) {
    let members: Vec<_> = party
        .iter()
        .map(|m| json!({"id": m.id, "name": m.name, "job": m.job, "role": m.role}))
        .collect();
    let payload = json!({
        "me": me,
        "job": job,
        "role": role,
        "members": members,
    });
    let script = format!(
        "var __p = {payload}; __aetherSyncParty(__p.me, __p.job, __p.role, __p.members);"
    );
    let _ = ctx.eval(Source::from_bytes(&script));
}

fn parse_alert_json(obj: &serde_json::Value, fallback_id: &str) -> Option<HudEvent> {
    let text = obj.get("text")?.as_str()?.to_string();
    if text.is_empty() {
        return None;
    }
    let id = obj
        .get("id")
        .and_then(|v| v.as_str())
        .unwrap_or(fallback_id)
        .to_string();
    let level = obj
        .get("level")
        .and_then(|v| v.as_str())
        .unwrap_or("alert")
        .to_string();
    let tts = obj
        .get("tts")
        .and_then(|v| v.as_str())
        .map(|s| s.to_string())
        .or_else(|| Some(text.clone()));
    let dur_ms = (obj.get("duration").and_then(|v| v.as_f64()).unwrap_or(4.0) * 1000.0) as u64;
    let delay_ms = (obj.get("delay").and_then(|v| v.as_f64()).unwrap_or(0.0) * 1000.0) as u64;

    Some(HudEvent::Alert {
        id,
        level,
        text,
        tts,
        ttl_ms: dur_ms,
        delay_ms,
    })
}

fn eval_trigger_in_ctx(
    ctx: &mut Context,
    index: usize,
    code: &str,
    fields: &[&str],
    raw_line: &str,
    now_secs: f64,
) -> JsEvalResult {
    let matches = build_matches_json(code, fields, raw_line);
    let now_ms = now_secs * 1000.0;
    let start_script = format!("var __aetherStartRes = __aetherRunTrigger({index}, {matches}, {now_ms});");
    if ctx.eval(Source::from_bytes(&start_script)).is_err() {
        return JsEvalResult::None;
    }
    let _ = ctx.run_jobs();
    let read_script = "JSON.stringify((__aetherStartRes && __aetherStartRes.delayed) ? __aetherStartRes : (__aetherLastResult || __aetherStartRes || null))";
    let Ok(val) = ctx.eval(Source::from_bytes(read_script)) else {
        return JsEvalResult::None;
    };
    let Some(json_str) = val.as_string().and_then(|s| s.to_std_string().ok()) else {
        return JsEvalResult::None;
    };
    if json_str == "null" || json_str.is_empty() {
        return JsEvalResult::None;
    }

    let Ok(obj) = serde_json::from_str::<serde_json::Value>(&json_str) else {
        return JsEvalResult::None;
    };
    if obj.get("delayed").and_then(|v| v.as_bool()) == Some(true) {
        if let (Some(delay), Some(token)) = (
            obj.get("delay").and_then(|v| v.as_f64()),
            obj.get("token").and_then(|v| v.as_u64()),
        ) {
            return JsEvalResult::Delayed {
                delay_secs: delay,
                token,
            };
        }
    }
    match parse_alert_json(&obj, "jsc") {
        Some(ev) => JsEvalResult::Alert(ev),
        None => JsEvalResult::None,
    }
}

fn resume_delayed_in_ctx(ctx: &mut Context, token: u64, now_secs: f64) -> Option<HudEvent> {
    let now_ms = now_secs * 1000.0;
    let start_script = format!("var __aetherResumeRes = __aetherResumeTrigger({token}, {now_ms});");
    ctx.eval(Source::from_bytes(&start_script)).ok()?;
    let _ = ctx.run_jobs();
    let val = ctx
        .eval(Source::from_bytes(
            "JSON.stringify(__aetherLastResult || __aetherResumeRes || null)",
        ))
        .ok()?;
    let json_str = val.as_string()?.to_std_string().ok()?;
    if json_str == "null" || json_str.is_empty() {
        return None;
    }
    let obj: serde_json::Value = serde_json::from_str(&json_str).ok()?;
    parse_alert_json(&obj, "jsc-delayed")
}

fn build_matches_json(code: &str, fields: &[&str], raw_line: &str) -> serde_json::Value {
    let f = |i: usize| -> &str { fields.get(i).copied().unwrap_or("") };
    let mut map = serde_json::Map::new();
    map.insert("type".into(), json!(code));
    map.insert("timestamp".into(), json!(f(1)));
    map.insert("line".into(), json!(raw_line));

    match code {
        "03" | "04" => {
            map.insert("id".into(), json!(f(2)));
            map.insert("name".into(), json!(f(3)));
            map.insert("job".into(), json!(f(4)));
            map.insert("level".into(), json!(f(5)));
            map.insert("ownerId".into(), json!(f(6)));
            map.insert("worldId".into(), json!(f(7)));
            map.insert("world".into(), json!(f(8)));
            map.insert("npcNameId".into(), json!(f(9)));
            map.insert("npcBaseId".into(), json!(f(10)));
            map.insert("currentHp".into(), json!(f(11)));
            map.insert("hp".into(), json!(f(12)));
            map.insert("currentMp".into(), json!(f(13)));
            map.insert("mp".into(), json!(f(14)));
            map.insert("x".into(), json!(f(17)));
            map.insert("y".into(), json!(f(18)));
            map.insert("z".into(), json!(f(19)));
            map.insert("heading".into(), json!(f(20)));
        }
        "20" => {
            map.insert("sourceId".into(), json!(f(2)));
            map.insert("source".into(), json!(f(3)));
            map.insert("id".into(), json!(f(4)));
            map.insert("ability".into(), json!(f(5)));
            map.insert("targetId".into(), json!(f(6)));
            map.insert("target".into(), json!(f(7)));
            map.insert("castTime".into(), json!(f(8)));
            map.insert("x".into(), json!(f(9)));
            map.insert("y".into(), json!(f(10)));
            map.insert("z".into(), json!(f(11)));
            map.insert("heading".into(), json!(f(12)));
        }
        "21" | "22" => {
            map.insert("sourceId".into(), json!(f(2)));
            map.insert("source".into(), json!(f(3)));
            map.insert("id".into(), json!(f(4)));
            map.insert("ability".into(), json!(f(5)));
            map.insert("targetId".into(), json!(f(6)));
            map.insert("target".into(), json!(f(7)));
            map.insert("flags".into(), json!(f(8)));
            map.insert("damage".into(), json!(f(9)));
            map.insert("targetCurrentHp".into(), json!(f(24)));
            map.insert("targetMaxHp".into(), json!(f(25)));
            map.insert("targetX".into(), json!(f(30)));
            map.insert("targetY".into(), json!(f(31)));
            map.insert("targetZ".into(), json!(f(32)));
            map.insert("targetHeading".into(), json!(f(33)));
            map.insert("currentHp".into(), json!(f(34)));
            map.insert("maxHp".into(), json!(f(35)));
            map.insert("x".into(), json!(f(40)));
            map.insert("y".into(), json!(f(41)));
            map.insert("z".into(), json!(f(42)));
            map.insert("heading".into(), json!(f(43)));
            map.insert("sequence".into(), json!(f(44)));
            map.insert("targetIndex".into(), json!(f(45)));
            map.insert("targetCount".into(), json!(f(46)));
        }
        "25" => {
            map.insert("targetId".into(), json!(f(2)));
            map.insert("target".into(), json!(f(3)));
            map.insert("sourceId".into(), json!(f(4)));
            map.insert("source".into(), json!(f(5)));
        }
        "26" | "30" => {
            map.insert("effectId".into(), json!(f(2)));
            map.insert("effect".into(), json!(f(3)));
            map.insert("duration".into(), json!(f(4)));
            map.insert("sourceId".into(), json!(f(5)));
            map.insert("source".into(), json!(f(6)));
            map.insert("targetId".into(), json!(f(7)));
            map.insert("target".into(), json!(f(8)));
            map.insert("count".into(), json!(f(9)));
            map.insert("targetMaxHp".into(), json!(f(10)));
            map.insert("sourceMaxHp".into(), json!(f(11)));
        }
        "27" => {
            map.insert("targetId".into(), json!(f(2)));
            map.insert("target".into(), json!(f(3)));
            map.insert("id".into(), json!(f(6)));
            map.insert("data0".into(), json!(f(7)));
        }
        "33" => {
            map.insert("instance".into(), json!(f(2)));
            map.insert("command".into(), json!(f(3)));
            map.insert("data0".into(), json!(f(4)));
            map.insert("data1".into(), json!(f(5)));
            map.insert("data2".into(), json!(f(6)));
            map.insert("data3".into(), json!(f(7)));
        }
        "34" => {
            map.insert("id".into(), json!(f(2)));
            map.insert("name".into(), json!(f(3)));
            map.insert("targetId".into(), json!(f(4)));
            map.insert("targetName".into(), json!(f(5)));
            map.insert("toggle".into(), json!(f(6)));
        }
        "35" => {
            map.insert("sourceId".into(), json!(f(2)));
            map.insert("source".into(), json!(f(3)));
            map.insert("targetId".into(), json!(f(4)));
            map.insert("target".into(), json!(f(5)));
            map.insert("id".into(), json!(f(8)));
        }
        "41" => {
            map.insert("instance".into(), json!(f(2)));
            map.insert("id".into(), json!(f(3)));
            map.insert("param0".into(), json!(f(4)));
            map.insert("param1".into(), json!(f(5)));
            map.insert("param2".into(), json!(f(6)));
        }
        "257" => {
            map.insert("instance".into(), json!(f(2)));
            map.insert("flags".into(), json!(f(3)));
            map.insert("location".into(), json!(f(4)));
            map.insert("data0".into(), json!(f(5)));
            map.insert("data1".into(), json!(f(6)));
        }
        "261" => {
            map.insert("change".into(), json!(f(2)));
            map.insert("id".into(), json!(f(3)));
            let mut i = 4usize;
            while i + 1 < fields.len() {
                let k = fields[i];
                if !k.is_empty() {
                    let v = fields[i + 1];
                    map.insert(format!("pair{k}"), json!(v));
                    match k {
                        "PosX" => { map.insert("x".into(), json!(v)); }
                        "PosY" => { map.insert("y".into(), json!(v)); }
                        "PosZ" => { map.insert("z".into(), json!(v)); }
                        "Heading" => { map.insert("heading".into(), json!(v)); }
                        _ => {}
                    }
                }
                i += 2;
            }
        }
        "263" => {
            map.insert("sourceId".into(), json!(f(2)));
            map.insert("id".into(), json!(f(3)));
            map.insert("x".into(), json!(f(4)));
            map.insert("y".into(), json!(f(5)));
            map.insert("z".into(), json!(f(6)));
            map.insert("heading".into(), json!(f(7)));
        }
        "264" => {
            map.insert("sourceId".into(), json!(f(2)));
            map.insert("id".into(), json!(f(3)));
            map.insert("globalEffectCounter".into(), json!(f(4)));
            map.insert("dataFlag".into(), json!(f(5)));
            map.insert("x".into(), json!(f(6)));
            map.insert("y".into(), json!(f(7)));
            map.insert("z".into(), json!(f(8)));
            map.insert("heading".into(), json!(f(9)));
            map.insert("animationTargetId".into(), json!(f(10)));
        }
        "266" => {
            map.insert("npcId".into(), json!(f(2)));
            map.insert("npcNameId".into(), json!(f(3)));
            map.insert("npcYellId".into(), json!(f(4)));
            map.insert("yellId".into(), json!(f(4)));
        }
        "267" => {
            map.insert("npcId".into(), json!(f(2)));
            map.insert("instance".into(), json!(f(3)));
            map.insert("npcNameId".into(), json!(f(4)));
            map.insert("instanceContentTextId".into(), json!(f(5)));
            map.insert("displayMs".into(), json!(f(6)));
        }
        "270" => {
            map.insert("id".into(), json!(f(2)));
            map.insert("heading".into(), json!(f(3)));
            map.insert("moveType".into(), json!(f(5)));
            map.insert("x".into(), json!(f(6)));
            map.insert("y".into(), json!(f(7)));
            map.insert("z".into(), json!(f(8)));
        }
        "271" => {
            map.insert("id".into(), json!(f(2)));
            map.insert("heading".into(), json!(f(3)));
            map.insert("x".into(), json!(f(6)));
            map.insert("y".into(), json!(f(7)));
            map.insert("z".into(), json!(f(8)));
        }
        "272" => {
            map.insert("id".into(), json!(f(2)));
            map.insert("parentId".into(), json!(f(3)));
            map.insert("tetherId".into(), json!(f(4)));
            map.insert("animationState".into(), json!(f(5)));
        }
        "273" => {
            map.insert("id".into(), json!(f(2)));
            map.insert("category".into(), json!(f(3)));
            map.insert("param1".into(), json!(f(4)));
            map.insert("param2".into(), json!(f(5)));
            map.insert("param3".into(), json!(f(6)));
            map.insert("param4".into(), json!(f(7)));
        }
        "274" => {
            map.insert("id".into(), json!(f(2)));
            map.insert("category".into(), json!(f(3)));
            map.insert("param1".into(), json!(f(4)));
            map.insert("param2".into(), json!(f(5)));
            map.insert("param3".into(), json!(f(6)));
            map.insert("param4".into(), json!(f(7)));
            map.insert("param5".into(), json!(f(8)));
            map.insert("param6".into(), json!(f(9)));
        }
        "00" => {
            map.insert("code".into(), json!(f(2)));
            map.insert("name".into(), json!(f(3)));
            map.insert("line".into(), json!(f(4)));
        }
        _ => {}
    }
    serde_json::Value::Object(map)
}

const RUNTIME_SHIM_JS: &str = r#"
var __BASE_OUTPUTS = {
  dirN: { en: 'North' }, dirNE: { en: 'Northeast' }, dirE: { en: 'East' }, dirSE: { en: 'Southeast' },
  dirS: { en: 'South' }, dirSW: { en: 'Southwest' }, dirW: { en: 'West' }, dirNW: { en: 'Northwest' },
  dirNNE: { en: 'NNE' }, dirENE: { en: 'ENE' }, dirESE: { en: 'ESE' }, dirSSE: { en: 'SSE' },
  dirSSW: { en: 'SSW' }, dirWSW: { en: 'WSW' }, dirWNW: { en: 'WNW' }, dirNNW: { en: 'NNW' },
  north: { en: 'North' }, south: { en: 'South' }, east: { en: 'East' }, west: { en: 'West' },
  northeast: { en: 'Northeast' }, northwest: { en: 'Northwest' }, southeast: { en: 'Southeast' }, southwest: { en: 'Southwest' },
  left: { en: 'Left' }, right: { en: 'Right' }, front: { en: 'Front' }, back: { en: 'Back' },
  in: { en: 'In' }, out: { en: 'Out' }, middle: { en: 'Middle' }, sides: { en: 'Sides' },
  backThenFront: { en: 'Back Then Front' }, frontThenBack: { en: 'Front Then Back' },
  sidesThenFrontBack: { en: 'Sides => Front/Back' }, frontBackThenSides: { en: 'Front/Back => Sides' },
  leftWest: { en: 'Left (West)' }, rightEast: { en: 'Right (East)' },
  tank: { en: 'Tank' }, healer: { en: 'Healer' }, dps: { en: 'DPS' },
  lookTowardsBoss: { en: 'Look Towards Boss' }, lookAwayFromPlayer: { en: 'Look Away from ${player}' },
  sharedTankbuster: { en: 'Shared Tank Buster' },
  sharedTankbusterOnYou: { en: 'Shared Tank Buster on YOU' },
  sharedTankbusterOnPlayer: { en: 'Shared Tank Buster on ${player}' },
  tankBusterCleavesOnYou: { en: 'Tank Cleaves on YOU' },
  avoidTetherBusters: { en: 'Avoid Tether Busters' },
  farTethersWithPlayer: { en: 'Far Tether with ${player}' },
  closeTethersWithPlayer: { en: 'Close Tether with ${player}' },
  goIntoMiddle: { en: 'Go Into Middle' }, goFront: { en: 'Go Front' },
  getLeftAndWest: { en: 'Left / West' }, getRightAndEast: { en: 'Right / East' },
  leftThenRight: { en: 'Left => Right' }, rightThenLeft: { en: 'Right => Left' },
  inThenOut: { en: 'In => Out' }, outThenIn: { en: 'Out => In' },
  clockwise: { en: 'Clockwise' }, counterclockwise: { en: 'Counterclockwise' },
  cardinals: { en: 'Cardinals' }, intercards: { en: 'Intercards' },
  spread: { en: 'Spread' }, stacks: { en: 'Stacks' }, stackMarker: { en: 'Stack' },
  stackOnYou: { en: 'Stack on YOU' }, stackOnPlayer: { en: 'Stack on ${player}' },
  stackPartner: { en: 'Partner Stack' }, stackMiddle: { en: 'Stack Middle' },
  healerGroups: { en: 'Healer Groups' }, rolePositions: { en: 'Role Positions' },
  protean: { en: 'Protean' }, spreadThenStack: { en: 'Spread => Stack' }, stackThenSpread: { en: 'Stack => Spread' },
  tankBuster: { en: 'Tank Buster' }, tankBusters: { en: 'Tank Busters' },
  tankBusterOnYou: { en: 'Tank Buster on YOU' }, tankBusterOnPlayer: { en: 'Tank Buster on ${player}' },
  tankBusterCleaves: { en: 'Tank Buster Cleaves' }, tankCleave: { en: 'Tank Cleave' },
  tankCleaveOnYou: { en: 'Tank Cleave on YOU' }, avoidTankCleave: { en: 'Avoid Tank Cleave' },
  avoidTankCleaves: { en: 'Avoid Tank Cleaves' }, tankSwap: { en: 'Tank Swap!' }, tetherBusters: { en: 'Tether Busters' },
  aoe: { en: 'aoe' }, bigAoe: { en: 'big aoe' }, knockback: { en: 'Knockback' }, knockbackOnYou: { en: 'Knockback on YOU' },
  lookAway: { en: 'Look Away' }, getBehind: { en: 'Get Behind' }, getUnder: { en: 'Get Under' },
  awayFromFront: { en: 'Away From Front' }, awayFromGroup: { en: 'Away From Group' },
  outOfMelee: { en: 'Out of Melee' }, outOfHitbox: { en: 'Out of Hitbox' },
  moveAway: { en: 'Move Away' }, moveAround: { en: 'Keep Moving!' }, drawIn: { en: 'Draw In' },
  stopMoving: { en: 'Stop Moving!' }, stopEverything: { en: 'Stop Everything!' },
  killAdds: { en: 'Kill Adds' }, getTowers: { en: 'Get Towers' }, baitPuddles: { en: 'Bait Puddles' },
  breakChains: { en: 'Break Chains' }, getTogether: { en: 'Stack Together' },
  defamationOnYou: { en: 'Defamation on YOU' }, earthshakerOnYou: { en: 'Earthshaker on YOU' },
  stunTarget: { en: 'Stun ${name}' }, next: { en: ' => ' }, or: { en: ' / ' },
  num1: { en: '1' }, num2: { en: '2' }, num3: { en: '3' }, num4: { en: '4' },
  num5: { en: '5' }, num6: { en: '6' }, num7: { en: '7' }, num8: { en: '8' },
  unknown: { en: '???' }
};
var Outputs = new Proxy(__BASE_OUTPUTS, {
  get: function(target, prop) {
    if (prop in target) return target[prop];
    if (typeof prop === 'symbol') return undefined;
    return { en: String(prop).replace(/([A-Z])/g, ' $1').trim() };
  }
});

var __TANK_JOBS = { PLD:1, WAR:1, DRK:1, GNB:1, GLA:1, MRD:1 };
var __HEAL_JOBS = { WHM:1, SCH:1, AST:1, SGE:1, CNJ:1 };
var __MELEE_JOBS = { MNK:1, DRG:1, NIN:1, SAM:1, RPR:1, VPR:1, PGL:1, LNC:1, ROG:1 };
var __RANGED_JOBS = { BRD:1, MCH:1, DNC:1, ARC:1 };
var __CASTER_JOBS = { BLM:1, SMN:1, RDM:1, PCT:1, BLU:1, THM:1, ACN:1 };

var Util = {
  isTankJob: function(j) { return !!__TANK_JOBS[String(j || '').toUpperCase()]; },
  isHealerJob: function(j) { return !!__HEAL_JOBS[String(j || '').toUpperCase()]; },
  isMeleeDpsJob: function(j) { return !!__MELEE_JOBS[String(j || '').toUpperCase()]; },
  isRangedDpsJob: function(j) { return !!__RANGED_JOBS[String(j || '').toUpperCase()]; },
  isCasterDpsJob: function(j) { return !!__CASTER_JOBS[String(j || '').toUpperCase()]; },
  isDpsJob: function(j) { return !Util.isTankJob(j) && !Util.isHealerJob(j); },
  isCombatJob: function() { return true; },
  canCleanse: function(j) { return Util.isHealerJob(j) || String(j || '').toUpperCase() === 'BRD'; },
  canStun: function(j) { return Util.isTankJob(j) || Util.isMeleeDpsJob(j); },
  canSilence: function(j) { return Util.isTankJob(j) || Util.isRangedDpsJob(j); },
  canFeint: function(j) { return Util.isMeleeDpsJob(j); },
  canAddle: function(j) { return Util.isCasterDpsJob(j); },
  jobToJobEnum: function() { return 0; },
  watchCombatant: function() { return Promise.resolve({ combatants: [] }); },
  gameLogCodes: { echo: '0038', system: '0039', npc: '0044', seal: '0839' },
  actorControlType: { fadeOut: '4000000F', barrierUp: '40000010', victory: '40000003' }
};

var __DIR8 = ['dirN', 'dirNE', 'dirE', 'dirSE', 'dirS', 'dirSW', 'dirW', 'dirNW'];
var __DIR4 = ['dirN', 'dirE', 'dirS', 'dirW'];
var __DIR4I = ['dirNE', 'dirSE', 'dirSW', 'dirNW'];
var __DIR16 = ['dirN','dirNNE','dirNE','dirENE','dirE','dirESE','dirSE','dirSSE','dirS','dirSSW','dirSW','dirWSW','dirW','dirWNW','dirNW','dirNNW'];
function __xyAngleDir(x, y, cx, cy, count, offset) {
  var dx = x - cx, dy = y - cy;
  var rad = Math.atan2(dx, -dy);
  var idx = Math.round(((rad / (2 * Math.PI)) * count) - (offset || 0));
  return ((idx % count) + count) % count;
}
var Directions = {
  output8Dir: __DIR8,
  outputCardinalDir: __DIR4,
  outputIntercardDir: __DIR4I,
  output16Dir: __DIR16,
  outputStrings8Dir: { dirN: Outputs.dirN, dirNE: Outputs.dirNE, dirE: Outputs.dirE, dirSE: Outputs.dirSE, dirS: Outputs.dirS, dirSW: Outputs.dirSW, dirW: Outputs.dirW, dirNW: Outputs.dirNW, unknown: Outputs.unknown },
  outputStringsCardinalDir: { dirN: Outputs.dirN, dirE: Outputs.dirE, dirS: Outputs.dirS, dirW: Outputs.dirW, unknown: Outputs.unknown },
  outputStringsIntercardDir: { dirNE: Outputs.dirNE, dirSE: Outputs.dirSE, dirSW: Outputs.dirSW, dirNW: Outputs.dirNW, unknown: Outputs.unknown },
  outputStrings16Dir: { dirN: Outputs.dirN, dirNNE: Outputs.dirNNE, dirNE: Outputs.dirNE, dirENE: Outputs.dirENE, dirE: Outputs.dirE, dirESE: Outputs.dirESE, dirSE: Outputs.dirSE, dirSSE: Outputs.dirSSE, dirS: Outputs.dirS, dirSSW: Outputs.dirSSW, dirSW: Outputs.dirSW, dirWSW: Outputs.dirWSW, dirW: Outputs.dirW, dirWNW: Outputs.dirWNW, dirNW: Outputs.dirNW, dirNNW: Outputs.dirNNW, unknown: Outputs.unknown },
  outputFrom8DirNum: function(n) { return __DIR8[((n % 8) + 8) % 8] || 'unknown'; },
  outputFromCardinalNum: function(n) { return __DIR4[((n % 4) + 4) % 4] || 'unknown'; },
  outputFromIntercardNum: function(n) { return __DIR4I[((n % 4) + 4) % 4] || 'unknown'; },
  outputFrom16DirNum: function(n) { return __DIR16[((n % 16) + 16) % 16] || 'unknown'; },
  xyTo8DirNum: function(x, y, cx, cy) { return __xyAngleDir(x, y, cx, cy, 8, 0); },
  xyTo4DirNum: function(x, y, cx, cy) { return __xyAngleDir(x, y, cx, cy, 4, 0); },
  xyTo4DirIntercardNum: function(x, y, cx, cy) { return __xyAngleDir(x, y, cx, cy, 4, 0.5); },
  xyTo16DirNum: function(x, y, cx, cy) { return __xyAngleDir(x, y, cx, cy, 16, 0); },
  xyTo8DirOutput: function(x, y, cx, cy) { return Directions.outputFrom8DirNum(Directions.xyTo8DirNum(x, y, cx, cy)); },
  xyToCardinalDirOutput: function(x, y, cx, cy) { return Directions.outputFromCardinalNum(Directions.xyTo4DirNum(x, y, cx, cy)); },
  xyToIntercardDirOutput: function(x, y, cx, cy) { return Directions.outputFromIntercardNum(Directions.xyTo4DirIntercardNum(x, y, cx, cy)); },
  hdgTo8DirNum: function(h) { return (Math.round(4 - (4 * h / Math.PI)) % 8 + 8) % 8; },
  hdgTo4DirNum: function(h) { return (Math.round(2 - (2 * h / Math.PI)) % 4 + 4) % 4; },
  hdgTo16DirNum: function(h) { return (Math.round(8 - (8 * h / Math.PI)) % 16 + 16) % 16; },
  addedCombatantPosTo8Dir: function(m, cx, cy) { return Directions.xyTo8DirNum(parseFloat(m.x), parseFloat(m.y), cx, cy); },
  addedCombatantPosTo8DirOutput: function(m, cx, cy) { return Directions.xyTo8DirOutput(parseFloat(m.x), parseFloat(m.y), cx, cy); },
  combatantStatePosTo8Dir: function(c, cx, cy) { return Directions.xyTo8DirNum(c.PosX, c.PosY, cx, cy); },
  combatantStatePosTo8DirOutput: function(c, cx, cy) { return Directions.xyTo8DirOutput(c.PosX, c.PosY, cx, cy); },
  combatantStateHdgTo8Dir: function(c) { return Directions.hdgTo8DirNum(c.Heading); },
  compareDirectionOutput: function(a, b) { return __DIR8.indexOf(a) - __DIR8.indexOf(b); }
};

var Conditions = {
  targetIsYou: function() { return function(data, matches) { return !!(data && data.me && matches && matches.target === data.me); }; },
  targetIsNotYou: function() { return function(data, matches) { return !(data && data.me && matches && matches.target === data.me); }; },
  caresAboutAOE: function() { return function() { return true; }; },
  caresAboutPhysical: function() { return function() { return true; }; },
  caresAboutMagical: function() { return function() { return true; }; },
  caresAboutTankBuster: function() { return function(data, matches) { return data.role === 'tank' || data.role === 'healer' || (matches && matches.target === data.me); }; },
  not: function(fn) { return function(d, m) { return !fn(d, m); }; }
};

function __mkResp(defaultSev, txt) {
  return function(sev) { return function() { var k = (sev || defaultSev) + 'Text'; var o = {}; o[k] = txt; return o; }; };
}
var __BASE_RESPONSES = {
  aoe: __mkResp('info', 'aoe'),
  bigAoe: __mkResp('alert', 'big aoe'),
  bleedAoe: __mkResp('info', 'aoe + bleed'),
  hpTo1Aoe: __mkResp('alert', 'HP to 1 aoe — Heal!'),
  tankBuster: function(sev) { return function(d, m) { var k = (sev || 'alert') + 'Text'; var o = {}; o[k] = (m && m.target === d.me) ? 'Tank Buster on YOU' : ('Tank Buster on ' + ((m && m.target) || 'Tank')); return o; }; },
  miniBuster: function(sev) { return function(d, m) { var k = (sev || 'info') + 'Text'; var o = {}; o[k] = (m && m.target === d.me) ? 'Mini Buster on YOU' : 'Mini Buster'; return o; }; },
  sharedTankBuster: function(sev) { return function(d, m) { var k = (sev || 'alert') + 'Text'; var o = {}; o[k] = (m && m.target === d.me) ? 'Shared Tank Buster on YOU' : (d.role === 'tank' ? 'Stack with Tank!' : 'Shared Tank Buster — Move Away'); return o; }; },
  tankBusterSwap: function(sev) { return function(d, m) { var k = (sev || 'alert') + 'Text'; var o = {}; o[k] = (d.role === 'tank') ? ((m && m.target === d.me) ? 'Tank Swap (You)' : 'Provoke / Tank Swap!') : 'Tank Buster'; return o; }; },
  tankCleave: function(sev) { return function(d, m) { var k = (sev || 'alert') + 'Text'; var o = {}; o[k] = (m && m.target === d.me) ? 'Tank Cleave on YOU' : 'Avoid Tank Cleave'; return o; }; },
  stackMarker: __mkResp('info', 'Stack'),
  stackMarkerOn: function(sev) { return function(d, m) { var k = (sev || 'info') + 'Text'; var o = {}; o[k] = (m && m.target === d.me) ? 'Stack on YOU' : ('Stack on ' + ((m && m.target) || 'Party')); return o; }; },
  doritoStack: __mkResp('alert', 'Stack Together!'),
  stackMiddle: __mkResp('info', 'Stack Middle'),
  stackPartner: __mkResp('info', 'Partner Stack'),
  stackInTower: __mkResp('alert', 'Stack in Tower'),
  healerGroups: __mkResp('info', 'Healer Groups'),
  rolePositions: __mkResp('info', 'Role Positions'),
  protean: __mkResp('info', 'Protean'),
  spread: __mkResp('info', 'Spread'),
  spreadThenStack: __mkResp('alert', 'Spread => Stack'),
  stackThenSpread: __mkResp('alert', 'Stack => Spread'),
  earthshaker: function(sev) { return function(d, m) { var k = (sev || 'alert') + 'Text'; var o = {}; o[k] = (m && m.target === d.me) ? 'Earthshaker on YOU' : 'Avoid Earthshaker'; return o; }; },
  meteorOnYou: __mkResp('alarm', 'Meteor on YOU'),
  preyOn: function(sev) { return function(d, m) { var k = (sev || 'info') + 'Text'; var o = {}; o[k] = (m && m.target === d.me) ? 'Prey on YOU' : ('Prey on ' + ((m && m.target) || '')); return o; }; },
  lookAway: __mkResp('alarm', 'Look Away!'),
  lookAwayFromSource: __mkResp('alarm', 'Look Away!'),
  lookAwayFromTarget: __mkResp('alarm', 'Look Away!'),
  lookTowards: __mkResp('alarm', 'Look Towards Boss!'),
  knockback: __mkResp('alert', 'Knockback'),
  knockbackOn: function(sev) { return function(d, m) { var k = (sev || 'alert') + 'Text'; var o = {}; o[k] = (m && m.target === d.me) ? 'Knockback on YOU' : 'Knockback'; return o; }; },
  drawIn: __mkResp('alert', 'Draw In'),
  awayFromFront: __mkResp('alert', 'Away From Front'),
  awayFrom: __mkResp('alert', 'Move Away'),
  getBehind: __mkResp('alert', 'Get Behind'),
  getUnder: __mkResp('info', 'Get Under'),
  getIn: __mkResp('alert', 'Get In'),
  getOut: __mkResp('alert', 'Get Out'),
  outOfMelee: __mkResp('alert', 'Out of Melee'),
  getInThenOut: __mkResp('alert', 'In => Out'),
  getOutThenIn: __mkResp('alert', 'Out => In'),
  getBackThenFront: __mkResp('alert', 'Back => Front'),
  getFrontThenBack: __mkResp('alert', 'Front => Back'),
  getSidesThenFrontBack: __mkResp('alert', 'Sides => Front/Back'),
  getFrontBackThenSides: __mkResp('alert', 'Front/Back => Sides'),
  getMiddle: __mkResp('info', 'Go Middle'),
  goMiddle: __mkResp('info', 'Go Middle'),
  goLeft: __mkResp('alert', 'Go Left'),
  goRight: __mkResp('alert', 'Go Right'),
  goRightThenLeft: __mkResp('alert', 'Go Right => Left'),
  goLeftThenRight: __mkResp('alert', 'Go Left => Right'),
  goFront: __mkResp('alert', 'Go Front'),
  goBack: __mkResp('alert', 'Go Back'),
  goFrontBack: __mkResp('alert', 'Go Front / Back'),
  goSides: __mkResp('alert', 'Go Sides'),
  goFrontOrSides: __mkResp('alert', 'Go Front or Sides'),
  goWest: __mkResp('alert', 'Go West'),
  goEast: __mkResp('alert', 'Go East'),
  getIntercards: __mkResp('info', 'Intercards'),
  getTowers: __mkResp('alert', 'Get Towers!'),
  moveAway: __mkResp('info', 'Move Away'),
  moveAround: __mkResp('alarm', 'Keep Moving!'),
  stopEverything: __mkResp('alarm', 'Stop Everything!'),
  stopMoving: __mkResp('alarm', 'Stop Moving!'),
  breakChains: __mkResp('alert', 'Break Chains!'),
  getTogether: __mkResp('info', 'Stack Together'),
  killAdds: __mkResp('info', 'Kill Adds'),
  killExtraAdd: __mkResp('info', 'Kill Add'),
  interrupt: __mkResp('alert', 'Interrupt!'),
  interruptIfPossible: __mkResp('alert', 'Interrupt!'),
  stun: __mkResp('alert', 'Stun!'),
  stunIfPossible: __mkResp('alert', 'Stun!'),
  stunOrInterruptIfPossible: __mkResp('alert', 'Stun / Interrupt!'),
  sleep: __mkResp('info', 'Sleep Add'),
  wakeUp: __mkResp('alarm', 'Wake Up!'),
  effectOn: __mkResp('info', 'Effect'),
  abilityOn: __mkResp('info', 'Ability')
};
var Responses = new Proxy(__BASE_RESPONSES, {
  get: function(target, prop) {
    if (prop in target) return target[prop];
    if (typeof prop === 'symbol') return undefined;
    var label = String(prop).replace(/([A-Z])/g, ' $1').trim();
    return __mkResp('info', label);
  }
});

function UnreachableCode() { return new Error('Unreachable code'); }

var __PHANTOM_JOBS = {
  knight: '1106', ranger: '1109', oracle: '1110', bard: '110B', geomancer: '110C',
  timeMage: '110D', mysticKnight: '12C3', gladiator: '12C4', dancer: '12C5',
  whiteMage: '14D1', summoner: '14D4', blueMage: '14D5', necromancer: '14D7'
};
var PhantomJobUtils = {
  canDispel: function(j, lv) { return (j === __PHANTOM_JOBS.timeMage && lv >= 4) || (j === __PHANTOM_JOBS.necromancer && lv >= 5); },
  canSlow: function(j, lv) { return j === __PHANTOM_JOBS.timeMage && lv >= 1; },
  canCleanse: function(j, lv) { return j === __PHANTOM_JOBS.oracle && lv >= 2; },
  canFreeze: function(j, lv) { return (j === __PHANTOM_JOBS.bard && lv >= 2) || (j === __PHANTOM_JOBS.dancer && lv >= 1) || (j === __PHANTOM_JOBS.necromancer && lv >= 2); },
  canSuspend: function(j, lv) { return j === __PHANTOM_JOBS.geomancer && lv >= 4; },
  caresAboutTankbuster: function(j, lv) { return (j === __PHANTOM_JOBS.knight && lv >= 4) || (j === __PHANTOM_JOBS.oracle && lv >= 6) || (j === __PHANTOM_JOBS.dancer && lv >= 3) || (j === __PHANTOM_JOBS.mysticKnight && lv >= 2) || (j === __PHANTOM_JOBS.gladiator && lv >= 2) || (j === __PHANTOM_JOBS.blueMage && lv >= 2); },
  canBlockPhysical: function(j, lv) { return (j === __PHANTOM_JOBS.knight && lv >= 4) || (j === __PHANTOM_JOBS.gladiator && lv >= 2); },
  canBlockMagical: function(j, lv) { return (j === __PHANTOM_JOBS.mysticKnight && lv >= 2) || (j === __PHANTOM_JOBS.knight && lv >= 4); },
  caresAboutAOE: function(j, lv) { return (j === __PHANTOM_JOBS.bard && lv >= 3) || (j === __PHANTOM_JOBS.ranger && lv >= 6) || (j === __PHANTOM_JOBS.dancer && lv >= 4) || (j === __PHANTOM_JOBS.whiteMage && lv >= 2) || (j === __PHANTOM_JOBS.summoner && lv >= 3) || (j === __PHANTOM_JOBS.blueMage && lv >= 2); }
};

var NetRegexes = new Proxy({}, { get: function() { return function(o) { return o || {}; }; } });
var __aetherCombatants = {};

function __aetherUpsertCombatant(p) {
  if (!p || !p.idHex) return;
  var id = parseInt(String(p.idHex), 16);
  if (!id || isNaN(id)) return;
  var c = __aetherCombatants[id];
  if (!c) {
    c = {
      ID: id, Name: '', Job: 0, Level: 0, OwnerID: 0,
      WorldID: 0, WorldName: '', BNpcNameID: 0, BNpcID: 0,
      CurrentHP: 0, MaxHP: 0, CurrentMP: 0, MaxMP: 0,
      PosX: 0, PosY: 0, PosZ: 0, Heading: 0
    };
    __aetherCombatants[id] = c;
  }
  if (p.Name) c.Name = String(p.Name);
  if (p.Job !== undefined) c.Job = Number(p.Job) || 0;
  if (p.Level !== undefined) c.Level = Number(p.Level) || 0;
  if (p.ownerHex) {
    var oid = parseInt(String(p.ownerHex), 16);
    if (!isNaN(oid)) c.OwnerID = oid;
  }
  if (p.BNpcID !== undefined) c.BNpcID = Number(p.BNpcID) || 0;
  if (p.BNpcNameID !== undefined) c.BNpcNameID = Number(p.BNpcNameID) || 0;
  if (p.CurrentHP !== undefined) c.CurrentHP = Number(p.CurrentHP) || 0;
  if (p.MaxHP !== undefined) c.MaxHP = Number(p.MaxHP) || 0;
  if (p.PosX !== undefined && !isNaN(Number(p.PosX))) c.PosX = Number(p.PosX);
  if (p.PosY !== undefined && !isNaN(Number(p.PosY))) c.PosY = Number(p.PosY);
  if (p.PosZ !== undefined && !isNaN(Number(p.PosZ))) c.PosZ = Number(p.PosZ);
  if (p.Heading !== undefined && !isNaN(Number(p.Heading))) c.Heading = Number(p.Heading);
}

function __aetherRemoveCombatant(idHex) {
  var id = parseInt(String(idHex || ''), 16);
  if (id && !isNaN(id)) delete __aetherCombatants[id];
}

function __aetherSeedCombatants(list) {
  if (!Array.isArray(list)) return;
  for (var i = 0; i < list.length; i++) {
    var item = list[i];
    if (!item || !item.ID) continue;
    var id = Number(item.ID);
    if (!id || isNaN(id)) continue;
    __aetherCombatants[id] = Object.assign({
      ID: id, Name: '', Job: 0, Level: 0, OwnerID: 0,
      WorldID: 0, WorldName: '', BNpcNameID: 0, BNpcID: 0,
      CurrentHP: 0, MaxHP: 0, CurrentMP: 0, MaxMP: 0,
      PosX: 0, PosY: 0, PosZ: 0, Heading: 0
    }, item);
  }
}

function callOverlayHandler(req) {
  if (req && req.call === 'getCombatants') {
    var ids = Array.isArray(req.ids) ? req.ids : null;
    var names = Array.isArray(req.names) ? req.names.map(function(n) { return String(n).toLowerCase(); }) : null;
    var out = [];
    var keys = Object.keys(__aetherCombatants);
    for (var i = 0; i < keys.length; i++) {
      var c = __aetherCombatants[keys[i]];
      if (!c) continue;
      if (ids && ids.indexOf(c.ID) === -1) continue;
      if (names && names.indexOf(String(c.Name || '').toLowerCase()) === -1) continue;
      out.push(Object.assign({}, c));
    }
    return Promise.resolve({ combatants: out });
  }
  return Promise.resolve({ combatants: [] });
}

var __aetherData = {};
var __partyState = { me: '', job: 'ADV', role: 'dps', members: [], currentHP: 0, maxHP: 0, inCombat: false };
var __aetherInitData = null;
var __aetherSuppressUntil = {};
var __aetherLastEmit = {};
var __aetherPending = {};
var __aetherNextToken = 1;

function __aetherMakePartyObj(members) {
  var byName = {};
  var byId = {};
  var nameToRole = {};
  var details = [];
  var partyNames = [], tankNames = [], healerNames = [], dpsNames = [];
  (members || []).forEach(function(m) {
    if (!m || !m.name) return;
    byName[m.name] = m;
    if (m.id) byId[String(m.id).toUpperCase()] = m.name;
    nameToRole[m.name] = m.role || 'dps';
    details.push({ id: m.id || '', name: m.name, job: m.job || 'ADV', role: m.role || 'dps', inParty: true });
    partyNames.push(m.name);
    if (m.role === 'tank') tankNames.push(m.name);
    else if (m.role === 'healer') healerNames.push(m.name);
    else dpsNames.push(m.name);
  });
  return {
    partyNames: partyNames, tankNames: tankNames, healerNames: healerNames, dpsNames: dpsNames,
    details: details, nameToRole_: nameToRole,
    inParty: function(n) { return !!byName[n]; },
    isTank: function(n) { return !!(byName[n] && byName[n].role === 'tank'); },
    isHealer: function(n) { return !!(byName[n] && byName[n].role === 'healer'); },
    isDPS: function(n) { return !!(byName[n] && byName[n].role === 'dps'); },
    jobName: function(n) { return (byName[n] && byName[n].job) || 'ADV'; },
    nameFromId: function(id) { return byId[String(id || '').toUpperCase()]; },
    member: function(n) { return byName[n] || { id: '', name: n || '', job: 'ADV', role: 'dps' }; },
    shortName: function(n) { return (n || '').split(' ')[0]; }
  };
}

function __aetherResetData() {
  __aetherSuppressUntil = {};
  __aetherLastEmit = {};
  __aetherPending = {};
  var initObj = (typeof __aetherInitData === 'function') ? (__aetherInitData() || {}) : {};
  __aetherData = Object.assign({}, initObj, {
    me: __partyState.me, job: __partyState.job, role: __partyState.role,
    currentHP: __partyState.currentHP, maxHP: __partyState.maxHP,
    inCombat: __partyState.inCombat,
    lang: 'en', parserLang: 'en', displayLang: 'en',
    options: { Debug: false, DisplayLanguage: 'en', AlertsLanguage: 'en', TimelineLanguage: 'en', ParserLanguage: 'en' },
    triggerSetConfig: {},
    party: __aetherMakePartyObj(__partyState.members),
    ShortName: function(name) { return (name || '').split(' ')[0]; },
    CanCleanse: function() { return __aetherData.role === 'healer' || __aetherData.job === 'BRD'; },
    CanStun: function() { return __aetherData.role === 'tank' || __aetherData.role === 'dps'; },
    CanSilence: function() { return __aetherData.role === 'tank' || ['BRD','MCH','DNC'].indexOf(__aetherData.job) !== -1; },
    CanSleep: function() { return ['BLM','WHM','BLU'].indexOf(__aetherData.job) !== -1; },
    CanFeint: function() { return ['MNK','DRG','NIN','SAM','RPR','VPR'].indexOf(__aetherData.job) !== -1; },
    CanAddle: function() { return ['BLM','SMN','RDM','PCT','BLU'].indexOf(__aetherData.job) !== -1; },
    StopCombat: function() {}
  });
}

function __aetherSyncParty(me, job, role, members) {
  __partyState.me = me || __partyState.me;
  __partyState.job = job || 'ADV';
  __partyState.role = role || 'dps';
  __partyState.members = members || [];
  __aetherData.me = __partyState.me;
  __aetherData.job = __partyState.job;
  __aetherData.role = __partyState.role;
  __aetherData.party = __aetherMakePartyObj(__partyState.members);
}
function __aetherUpdateHP(cur, max) {
  __partyState.currentHP = Number(cur) || 0;
  __partyState.maxHP = Number(max) || 0;
  __aetherData.currentHP = __partyState.currentHP;
  __aetherData.maxHP = __partyState.maxHP;
}
function __aetherSetInCombat(inCombat) {
  __partyState.inCombat = !!inCombat;
  __aetherData.inCombat = __partyState.inCombat;
}
__aetherResetData();

var __HEX_ID_KEYS = {
  id: 1, effectId: 1, command: 1, data0: 1, data1: 1, data2: 1, data3: 1,
  param0: 1, param1: 1, param2: 1, param3: 1, param4: 1, param5: 1, param6: 1,
  category: 1, flags: 1, location: 1, toggle: 1, count: 1, tetherId: 1,
  npcYellId: 1, yellId: 1, instanceContentTextId: 1, code: 1
};

function __aetherMatchFieldValue(key, expected, actual) {
  if (expected === undefined || expected === null) return true;
  if (Array.isArray(expected)) {
    for (var i = 0; i < expected.length; i++) {
      if (__aetherMatchFieldValue(key, expected[i], actual)) return true;
    }
    return false;
  }
  if (expected instanceof RegExp) return expected.test(actual);
  var s = String(expected);
  if (s === '') return true;
  if (key === 'line') {
    try { return new RegExp(s, 'i').test(actual); } catch (_e) { return actual.indexOf(s) !== -1; }
  }
  var sLow = s.toLowerCase();
  var aLow = actual.toLowerCase();
  if (sLow === aLow) return true;
  if (__HEX_ID_KEYS[key] && aLow !== '') {
    if (sLow.replace(/^0+/, '') === aLow.replace(/^0+/, '')) return true;
  }
  if (/[|()[\].*+?^$\\]/.test(s)) {
    try { return new RegExp('^(?:' + s + ')$', 'i').test(actual); } catch (_e) {}
  }
  return false;
}

function __aetherMatchesNetRegex(netRegex, matches) {
  if (!netRegex) return true;
  if (netRegex instanceof RegExp) return netRegex.test(String((matches && matches.line) || ''));
  if (typeof netRegex !== 'object') return true;
  var keys = Object.keys(netRegex);
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    if (k === 'capture' || k === 'type') continue;
    var exp = netRegex[k];
    if (exp === undefined || exp === null) continue;
    var actual = String((matches && matches[k] !== undefined) ? matches[k] : '');
    if (!__aetherMatchFieldValue(k, exp, actual)) return false;
  }
  return true;
}

function __aetherAttachOutputs(out, outputStrings) {
  if (!outputStrings || typeof outputStrings !== 'object') return;
  Object.keys(outputStrings).forEach(function(k) {
    var entry = outputStrings[k];
    out[k] = function(params) {
      var tmpl = (typeof entry === 'string') ? entry : (entry && (entry.en || entry.text)) || k;
      if (params && typeof params === 'object') {
        Object.keys(params).forEach(function(pk) {
          tmpl = tmpl.split('${' + pk + '}').join(String(params[pk]));
        });
      }
      return tmpl;
    };
  });
}

function __aetherBuildOutput(outputStrings) {
  var out = {};
  Object.defineProperty(out, 'responseOutputStrings', {
    enumerable: false,
    configurable: true,
    set: function(s) { __aetherAttachOutputs(out, s); }
  });
  __aetherAttachOutputs(out, outputStrings);
  return new Proxy(out, {
    get: function(target, prop) {
      if (prop in target) return target[prop];
      if (typeof prop === 'symbol') return undefined;
      return function() { return '???'; };
    }
  });
}

var __aetherLastResult = null;

function __aetherEvalResponseAndRun(idx, trig, matches, output, nowMs) {
  var level = null, text = null;
  if (typeof trig.response === 'function') {
    var r = trig.response(__aetherData, matches, output);
    if (r) {
      if (r.alarmText) { level = 'alarm'; text = r.alarmText; }
      else if (r.alertText) { level = 'alert'; text = r.alertText; }
      else if (r.infoText) { level = 'info'; text = r.infoText; }
    }
  }
  if (!text && trig.alarmText) {
    text = (typeof trig.alarmText === 'function') ? trig.alarmText(__aetherData, matches, output) : trig.alarmText;
    if (text) level = 'alarm';
  }
  if (!text && trig.alertText) {
    text = (typeof trig.alertText === 'function') ? trig.alertText(__aetherData, matches, output) : trig.alertText;
    if (text) level = 'alert';
  }
  if (!text && trig.infoText) {
    text = (typeof trig.infoText === 'function') ? trig.infoText(__aetherData, matches, output) : trig.infoText;
    if (text) level = 'info';
  }
  if (typeof trig.run === 'function') {
    trig.run(__aetherData, matches, output);
  }
  if (!text) return null;
  var emitKey = (trig.id || ('jsc-' + idx)) + '|' + String(text);
  if (__aetherLastEmit[emitKey] && (nowMs - __aetherLastEmit[emitKey]) < 350) {
    return null;
  }
  __aetherLastEmit[emitKey] = nowMs;
  var dur = (typeof trig.durationSeconds === 'function') ? trig.durationSeconds(__aetherData, matches) : (trig.durationSeconds || 4.0);
  return {
    id: trig.id || ('jsc-' + idx),
    level: level || 'alert',
    text: String(text),
    tts: String(text),
    duration: Number(dur) || 4.0,
    delay: 0.0
  };
}

function __aetherFinishTrigger(idx, trig, matches, output, nowMs) {
  __aetherLastResult = null;
  if (typeof trig.promise === 'function') {
    var p = trig.promise(__aetherData, matches, output);
    if (p && typeof p.then === 'function') {
      p.then(function() {
        __aetherLastResult = __aetherEvalResponseAndRun(idx, trig, matches, output, nowMs);
      });
      return null;
    }
  }
  __aetherLastResult = __aetherEvalResponseAndRun(idx, trig, matches, output, nowMs);
  return __aetherLastResult;
}

function __aetherRunTrigger(idx, matches, nowMsArg) {
  __aetherLastResult = null;
  var trig = __aetherTrigs[idx];
  if (!trig) return null;
  if (!__aetherMatchesNetRegex(trig.netRegex, matches)) {
    return null;
  }
  var nowMs = (typeof nowMsArg === 'number' && !isNaN(nowMsArg) && nowMsArg > 0) ? nowMsArg : Date.now();
  var supSec = (typeof trig.suppressSeconds === 'function') ? Number(trig.suppressSeconds(__aetherData, matches) || 0) : Number(trig.suppressSeconds || 0);
  if (supSec > 0 && __aetherSuppressUntil[idx] && nowMs < __aetherSuppressUntil[idx]) {
    return null;
  }
  var output = __aetherBuildOutput(trig.outputStrings);
  if (trig.condition === false) return null;
  if (typeof trig.condition === 'function') {
    if (!trig.condition(__aetherData, matches)) return null;
  }
  if (supSec > 0) {
    __aetherSuppressUntil[idx] = nowMs + supSec * 1000;
  }
  if (typeof trig.preRun === 'function') {
    trig.preRun(__aetherData, matches, output);
  }
  var delay = (typeof trig.delaySeconds === 'function') ? Number(trig.delaySeconds(__aetherData, matches) || 0) : Number(trig.delaySeconds || 0);
  if (delay > 0) {
    var tok = __aetherNextToken++;
    __aetherPending[tok] = { idx: idx, matches: matches };
    return { delayed: true, delay: delay, token: tok };
  }
  return __aetherFinishTrigger(idx, trig, matches, output, nowMs);
}

function __aetherResumeTrigger(token, nowMsArg) {
  __aetherLastResult = null;
  var p = __aetherPending[token];
  if (!p) return null;
  delete __aetherPending[token];
  var trig = __aetherTrigs[p.idx];
  if (!trig) return null;
  var nowMs = (typeof nowMsArg === 'number' && !isNaN(nowMsArg) && nowMsArg > 0) ? nowMsArg : Date.now();
  var output = __aetherBuildOutput(trig.outputStrings);
  return __aetherFinishTrigger(p.idx, trig, p.matches, output, nowMs);
}
"#;
