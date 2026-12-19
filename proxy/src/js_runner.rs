//! Pure-Rust embedded JavaScript engine (`boa_engine`) for O(1)-guarded stateful cactbot triggers.
//! Exact runtime parity with macOS `JSCTriggerRunner.swift` — zero WebView, zero C/C++ FFI.

#![cfg(feature = "js")]

use crate::engine::{HudEvent, PartyMember};
use boa_engine::{Context, Source};
use serde_json::json;
use std::sync::{mpsc, Mutex};
use std::thread;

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
    Evaluate {
        index: usize,
        code: String,
        fields: Vec<String>,
        raw_line: String,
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

    pub fn evaluate_trigger(
        &mut self,
        index: usize,
        code: &str,
        fields: &[&str],
        raw_line: &str,
    ) -> Option<HudEvent> {
        if index >= self.compiled_count {
            return None;
        }
        let w = self.worker.as_ref()?;
        let (reply_tx, reply_rx) = mpsc::sync_channel(1);
        let cmd = JsCmd::Evaluate {
            index,
            code: code.to_string(),
            fields: fields.iter().map(|s| (*s).to_string()).collect(),
            raw_line: raw_line.to_string(),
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
            JsCmd::Evaluate {
                index,
                code,
                fields,
                raw_line,
                reply,
            } => {
                let field_refs: Vec<&str> = fields.iter().map(|s| s.as_str()).collect();
                let ev = ctx
                    .as_mut()
                    .and_then(|c| eval_trigger_in_ctx(c, index, &code, &field_refs, &raw_line));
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
        .map(|m| json!({"name": m.name, "job": m.job, "role": m.role}))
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

fn eval_trigger_in_ctx(
    ctx: &mut Context,
    index: usize,
    code: &str,
    fields: &[&str],
    raw_line: &str,
) -> Option<HudEvent> {
    let matches = build_matches_json(code, fields, raw_line);
    let script = format!("JSON.stringify(__aetherRunTrigger({index}, {matches}) || null)");
    let val = ctx.eval(Source::from_bytes(&script)).ok()?;
    let json_str = val.as_string()?.to_std_string().ok()?;
    if json_str == "null" || json_str.is_empty() {
        return None;
    }

    let obj: serde_json::Value = serde_json::from_str(&json_str).ok()?;
    let text = obj.get("text")?.as_str()?.to_string();
    if text.is_empty() {
        return None;
    }
    let id = obj
        .get("id")
        .and_then(|v| v.as_str())
        .unwrap_or("jsc")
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

fn build_matches_json(code: &str, fields: &[&str], raw_line: &str) -> serde_json::Value {
    let f = |i: usize| -> &str { fields.get(i).copied().unwrap_or("") };
    let mut map = serde_json::Map::new();
    map.insert("type".into(), json!(code));
    map.insert("timestamp".into(), json!(f(1)));
    map.insert("line".into(), json!(raw_line));

    match code {
        "03" => {
            map.insert("id".into(), json!(f(2)));
            map.insert("name".into(), json!(f(3)));
            map.insert("job".into(), json!(f(4)));
            map.insert("npcNameId".into(), json!(f(9)));
            map.insert("npcBaseId".into(), json!(f(10)));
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
            map.insert("x".into(), json!(f(40)));
            map.insert("y".into(), json!(f(41)));
            map.insert("z".into(), json!(f(42)));
            map.insert("heading".into(), json!(f(43)));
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
        }
        "27" => {
            map.insert("targetId".into(), json!(f(2)));
            map.insert("target".into(), json!(f(3)));
            map.insert("id".into(), json!(f(6)));
        }
        "35" => {
            map.insert("sourceId".into(), json!(f(2)));
            map.insert("source".into(), json!(f(3)));
            map.insert("targetId".into(), json!(f(4)));
            map.insert("target".into(), json!(f(5)));
            map.insert("id".into(), json!(f(8)));
        }
        "257" => {
            map.insert("flags".into(), json!(f(3)));
            map.insert("location".into(), json!(f(4)));
        }
        "263" | "264" => {
            map.insert("sourceId".into(), json!(f(2)));
            map.insert("id".into(), json!(f(3)));
            map.insert("x".into(), json!(f(4)));
            map.insert("y".into(), json!(f(5)));
            map.insert("z".into(), json!(f(6)));
            map.insert("heading".into(), json!(f(7)));
        }
        "271" => {
            map.insert("id".into(), json!(f(2)));
            map.insert("heading".into(), json!(f(3)));
            map.insert("x".into(), json!(f(6)));
            map.insert("y".into(), json!(f(7)));
            map.insert("z".into(), json!(f(8)));
        }
        "273" => {
            map.insert("id".into(), json!(f(2)));
            map.insert("category".into(), json!(f(3)));
            map.insert("param1".into(), json!(f(4)));
            map.insert("param2".into(), json!(f(5)));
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
var Outputs = {
  dirN: { en: 'North' }, dirNE: { en: 'Northeast' }, dirE: { en: 'East' }, dirSE: { en: 'Southeast' },
  dirS: { en: 'South' }, dirSW: { en: 'Southwest' }, dirW: { en: 'West' }, dirNW: { en: 'Northwest' },
  north: { en: 'North' }, south: { en: 'South' }, east: { en: 'East' }, west: { en: 'West' },
  left: { en: 'Left' }, right: { en: 'Right' }, front: { en: 'Front' }, back: { en: 'Back' },
  in: { en: 'In' }, out: { en: 'Out' }, middle: { en: 'Middle' }, sides: { en: 'Sides' },
  spread: { en: 'Spread' }, stackOnYou: { en: 'Stack on YOU' },
  stackOnPlayer: { en: 'Stack on ${player}' },
  tankBusterOnYou: { en: 'Tank Buster on YOU' },
  tankBusterOnPlayer: { en: 'Tank Buster on ${player}' },
  aoe: { en: 'aoe' }, knockback: { en: 'Knockback' }, lookAway: { en: 'Look Away' },
  getBehind: { en: 'Get Behind' }, awayFromFront: { en: 'Away From Front' },
  stopMoving: { en: 'Stop Moving!' }, stopEverything: { en: 'Stop Everything!' },
  unknown: { en: '???' }
};

var __TANK_JOBS = { PLD:1, WAR:1, DRK:1, GNB:1, GLA:1, MRD:1 };
var __HEAL_JOBS = { WHM:1, SCH:1, AST:1, SGE:1, CNJ:1 };

var Util = {
  isTankJob: function(job) { return !!__TANK_JOBS[String(job || '').toUpperCase()]; },
  isHealerJob: function(job) { return !!__HEAL_JOBS[String(job || '').toUpperCase()]; },
  isDpsJob: function(job) { return !Util.isTankJob(job) && !Util.isHealerJob(job); }
};

var Conditions = {
  targetIsYou: function() { return function(data, matches) { return !!(data && data.me && matches && matches.target === data.me); }; },
  caresAboutAOE: function() { return function() { return true; }; },
  caresAboutPhysical: function() { return function() { return true; }; },
  caresAboutMagical: function() { return function() { return true; }; },
  caresAboutTankBuster: function() { return function(data, matches) { return data.role === 'tank' || data.role === 'healer' || (matches && matches.target === data.me); }; }
};

var Responses = {
  aoe: function(sev) { return function() { var k = (sev || 'info') + 'Text'; var o = {}; o[k] = 'aoe'; return o; }; },
  bigAoe: function(sev) { return function() { var k = (sev || 'alert') + 'Text'; var o = {}; o[k] = 'big aoe'; return o; }; },
  tankBuster: function(sev) { return function(d, m) { var k = (sev || 'alert') + 'Text'; var o = {}; o[k] = (m && m.target === d.me) ? 'Tank Buster on YOU' : ('Tank Buster on ' + ((m && m.target) || 'Tank')); return o; }; },
  tankBusterSwap: function(sev) { return function(d, m) { var k = (sev || 'alert') + 'Text'; var o = {}; if (d.role === 'tank') { o[k] = (m && m.target === d.me) ? 'Tank Swap (You)' : 'Provoke / Tank Swap!'; } else { o[k] = 'Tank Buster'; } return o; }; },
  stackMarkerOn: function(sev) { return function(d, m) { var k = (sev || 'info') + 'Text'; var o = {}; o[k] = (m && m.target === d.me) ? 'Stack on YOU' : ('Stack on ' + ((m && m.target) || '')); return o; }; },
  spread: function(sev) { return function() { var k = (sev || 'info') + 'Text'; var o = {}; o[k] = 'Spread'; return o; }; },
  lookAway: function(sev) { return function() { var k = (sev || 'alarm') + 'Text'; var o = {}; o[k] = 'Look Away'; return o; }; },
  knockback: function(sev) { return function() { var k = (sev || 'alert') + 'Text'; var o = {}; o[k] = 'Knockback'; return o; }; },
  awayFromFront: function(sev) { return function() { var k = (sev || 'alert') + 'Text'; var o = {}; o[k] = 'Away From Front'; return o; }; },
  getBehind: function(sev) { return function() { var k = (sev || 'alert') + 'Text'; var o = {}; o[k] = 'Get Behind'; return o; }; },
  getIn: function(sev) { return function() { var k = (sev || 'alert') + 'Text'; var o = {}; o[k] = 'Get In'; return o; }; },
  getOut: function(sev) { return function() { var k = (sev || 'alert') + 'Text'; var o = {}; o[k] = 'Get Out'; return o; }; },
  stopEverything: function(sev) { return function() { var k = (sev || 'alarm') + 'Text'; var o = {}; o[k] = 'Stop Everything!'; return o; }; },
  stopMoving: function(sev) { return function() { var k = (sev || 'alarm') + 'Text'; var o = {}; o[k] = 'Stop Moving!'; return o; }; },
  killAdds: function(sev) { return function() { var k = (sev || 'info') + 'Text'; var o = {}; o[k] = 'Kill Adds'; return o; }; },
  interruptIfPossible: function(sev) { return function() { var k = (sev || 'alert') + 'Text'; var o = {}; o[k] = 'Interrupt'; return o; }; }
};

var __aetherData = {};
var __partyState = { me: '', job: 'ADV', role: 'dps', members: [] };

function __aetherMakePartyObj(members) {
  var byName = {};
  var partyNames = [], tankNames = [], healerNames = [], dpsNames = [];
  (members || []).forEach(function(m) {
    if (!m || !m.name) return;
    byName[m.name] = m;
    partyNames.push(m.name);
    if (m.role === 'tank') tankNames.push(m.name);
    else if (m.role === 'healer') healerNames.push(m.name);
    else dpsNames.push(m.name);
  });
  return {
    partyNames: partyNames, tankNames: tankNames, healerNames: healerNames, dpsNames: dpsNames,
    inParty: function(n) { return !!byName[n]; },
    isTank: function(n) { return !!(byName[n] && byName[n].role === 'tank'); },
    isHealer: function(n) { return !!(byName[n] && byName[n].role === 'healer'); },
    isDPS: function(n) { return !!(byName[n] && byName[n].role === 'dps'); },
    jobName: function(n) { return (byName[n] && byName[n].job) || 'ADV'; },
    member: function(n) { return byName[n] || { name: n || '', job: 'ADV', role: 'dps' }; },
    shortName: function(n) { return (n || '').split(' ')[0]; }
  };
}

function __aetherResetData() {
  __aetherData = {
    me: __partyState.me, job: __partyState.job, role: __partyState.role,
    party: __aetherMakePartyObj(__partyState.members)
  };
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
__aetherResetData();

function __aetherBuildOutput(outputStrings) {
  var out = {};
  if (!outputStrings) return out;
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
  return out;
}

function __aetherRunTrigger(idx, matches) {
  var trig = __aetherTrigs[idx];
  if (!trig) return null;
  var output = __aetherBuildOutput(trig.outputStrings);
  if (typeof trig.condition === 'function') {
    if (!trig.condition(__aetherData, matches)) return null;
  }
  if (typeof trig.preRun === 'function') {
    trig.preRun(__aetherData, matches, output);
  }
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
  var dur = (typeof trig.durationSeconds === 'function') ? trig.durationSeconds(__aetherData, matches) : (trig.durationSeconds || 4.0);
  var delay = (typeof trig.delaySeconds === 'function') ? trig.delaySeconds(__aetherData, matches) : (trig.delaySeconds || 0.0);
  return {
    id: trig.id || ('jsc-' + idx),
    level: level || 'alert',
    text: String(text),
    tts: String(text),
    duration: Number(dur) || 4.0,
    delay: Number(delay) || 0.0
  };
}
"#;
