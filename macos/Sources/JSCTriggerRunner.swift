import Foundation
import JavaScriptCore

struct PartyMemberInfo: Sendable {
    let name: String
    let job: String
    let role: String // "tank" | "healer" | "dps"
}

/// Executes O(1)-pre-filtered stateful cactbot triggers lazily inside Apple's native
/// `JavaScriptCore` (`JSContext`), with real FFXIV Job / Role / Party state synchronization.
@MainActor
final class JSCTriggerRunner {
    private var context: JSContext?
    private var compiledCount: Int = 0
    private var lastMe: String = ""
    private var lastJob: String = "ADV"
    private var lastRole: String = "dps"
    private var lastParty: [PartyMemberInfo] = []

    func loadZone(
        preamble: String?,
        jsSources: [String],
        primaryPlayer: String?,
        job: String,
        role: String,
        party: [PartyMemberInfo]
    ) {
        reset()
        self.lastMe = primaryPlayer ?? ""
        self.lastJob = job
        self.lastRole = role
        self.lastParty = party

        guard !jsSources.isEmpty, let ctx = JSContext() else { return }
        ctx.exceptionHandler = { _, exception in
            if let ex = exception {
                NSLog("AetherGlass JSC warning: %@", ex.toString() ?? "unknown")
            }
        }

        ctx.evaluateScript(Self.runtimeShimJS)
        if let pre = preamble, !pre.isEmpty {
            ctx.evaluateScript(pre)
        }
        syncStateToJS(in: ctx)

        ctx.evaluateScript("var __aetherTrigs = [];")
        for (idx, src) in jsSources.enumerated() {
            let script = """
            try {
              __aetherTrigs[\(idx)] = (\(src));
            } catch (_e) {
              __aetherTrigs[\(idx)] = null;
            }
            """
            ctx.evaluateScript(script)
        }

        self.context = ctx
        self.compiledCount = jsSources.count
    }

    func reset() {
        context = nil
        compiledCount = 0
    }

    func resetFightData() {
        guard let ctx = context else { return }
        ctx.evaluateScript("__aetherResetData();")
        syncStateToJS(in: ctx)
    }

    func updatePlayerAndParty(me: String?, job: String, role: String, party: [PartyMemberInfo]) {
        if let me, !me.isEmpty { self.lastMe = me }
        self.lastJob = job
        self.lastRole = role
        self.lastParty = party
        if let ctx = context {
            syncStateToJS(in: ctx)
        }
    }

    private func syncStateToJS(in ctx: JSContext) {
        let payload: [[String: String]] = lastParty.map {
            ["name": $0.name, "job": $0.job, "role": $0.role]
        }
        if let fn = ctx.objectForKeyedSubscript("__aetherSyncParty") {
            fn.call(withArguments: [lastMe, lastJob, lastRole, payload])
        }
    }

    func evaluateTrigger(
        index: Int,
        code: String,
        fields: [String],
        rawLine: String
    ) -> HudAlertPayload? {
        guard let ctx = context, index >= 0, index < compiledCount else { return nil }

        let matches = Self.buildMatchesDict(code: code, fields: fields, rawLine: rawLine)
        guard let evalFn = ctx.objectForKeyedSubscript("__aetherRunTrigger"),
              let result = evalFn.call(withArguments: [index, matches]),
              !result.isNull, !result.isUndefined,
              let dict = result.toDictionary() as? [String: Any],
              let text = dict["text"] as? String,
              !text.isEmpty
        else {
            return nil
        }

        let id = (dict["id"] as? String) ?? "jsc-\(index)"
        let lvlStr = (dict["level"] as? String) ?? "alert"
        let level = HudAlertLevel(rawValue: lvlStr) ?? .alert
        let ttl = (dict["duration"] as? Double) ?? 4.0
        let delay = (dict["delay"] as? Double) ?? 0.0
        let tts = (dict["tts"] as? String) ?? text

        return HudAlertPayload(
            id: id,
            level: level,
            text: text,
            tts: tts,
            ttlSeconds: ttl,
            delaySeconds: delay
        )
    }

    private static func buildMatchesDict(code: String, fields: [String], rawLine: String) -> [String: String] {
        func f(_ i: Int) -> String { i < fields.count ? fields[i] : "" }
        var m: [String: String] = ["type": code, "timestamp": f(1), "line": rawLine]
        switch code {
        case "03": // AddedCombatant
            m["id"] = f(2); m["name"] = f(3); m["job"] = f(4); m["npcNameId"] = f(9); m["npcBaseId"] = f(10)
            m["x"] = f(17); m["y"] = f(18); m["z"] = f(19); m["heading"] = f(20)
        case "20": // StartsUsing
            m["sourceId"] = f(2); m["source"] = f(3)
            m["id"] = f(4); m["ability"] = f(5)
            m["targetId"] = f(6); m["target"] = f(7)
            m["castTime"] = f(8)
            m["x"] = f(9); m["y"] = f(10); m["z"] = f(11); m["heading"] = f(12)
        case "21", "22": // Ability / AOEAbility
            m["sourceId"] = f(2); m["source"] = f(3)
            m["id"] = f(4); m["ability"] = f(5)
            m["targetId"] = f(6); m["target"] = f(7)
            m["x"] = f(40); m["y"] = f(41); m["z"] = f(42); m["heading"] = f(43)
        case "26", "30": // GainsEffect / LosesEffect
            m["effectId"] = f(2); m["effect"] = f(3)
            m["duration"] = f(4)
            m["sourceId"] = f(5); m["source"] = f(6)
            m["targetId"] = f(7); m["target"] = f(8)
            m["count"] = f(9)
        case "27": // HeadMarker
            m["targetId"] = f(2); m["target"] = f(3); m["id"] = f(6)
        case "35": // Tether
            m["sourceId"] = f(2); m["source"] = f(3)
            m["targetId"] = f(4); m["target"] = f(5)
            m["id"] = f(8)
        case "257": // MapEffect
            m["flags"] = f(3); m["location"] = f(4)
        case "263", "264": // StartsUsingExtra / AbilityExtra
            m["sourceId"] = f(2); m["id"] = f(3)
            m["x"] = f(4); m["y"] = f(5); m["z"] = f(6); m["heading"] = f(7)
        case "271": // ActorSetPos
            m["id"] = f(2); m["heading"] = f(3); m["x"] = f(6); m["y"] = f(7); m["z"] = f(8)
        case "273": // ActorControlExtra
            m["id"] = f(2); m["category"] = f(3); m["param1"] = f(4); m["param2"] = f(5)
        case "00": // GameLog
            m["code"] = f(2); m["name"] = f(3); m["line"] = f(4)
        default:
            break
        }
        return m
    }

    private static let runtimeShimJS = """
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
      var partyNames = [];
      var tankNames = [];
      var healerNames = [];
      var dpsNames = [];
      (members || []).forEach(function(m) {
        if (!m || !m.name) return;
        byName[m.name] = m;
        partyNames.push(m.name);
        if (m.role === 'tank') tankNames.push(m.name);
        else if (m.role === 'healer') healerNames.push(m.name);
        else dpsNames.push(m.name);
      });
      return {
        partyNames: partyNames,
        tankNames: tankNames,
        healerNames: healerNames,
        dpsNames: dpsNames,
        inParty: function(name) { return !!byName[name]; },
        isTank: function(name) { return !!(byName[name] && byName[name].role === 'tank'); },
        isHealer: function(name) { return !!(byName[name] && byName[name].role === 'healer'); },
        isDPS: function(name) { return !!(byName[name] && byName[name].role === 'dps'); },
        jobName: function(name) { return (byName[name] && byName[name].job) || 'ADV'; },
        member: function(name) { return byName[name] || { name: name || '', job: 'ADV', role: 'dps' }; },
        shortName: function(name) { return (name || '').split(' ')[0]; }
      };
    }

    function __aetherResetData() {
      __aetherData = {
        me: __partyState.me,
        job: __partyState.job,
        role: __partyState.role,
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
      var level = null;
      var text = null;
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
    """
}
