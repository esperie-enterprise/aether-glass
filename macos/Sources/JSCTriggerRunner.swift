import Foundation
import JavaScriptCore

struct PartyMemberInfo: Sendable {
    let id: String
    let name: String
    let job: String
    let role: String // "tank" | "healer" | "dps"

    init(id: String = "", name: String, job: String, role: String) {
        self.id = id
        self.name = name
        self.job = job
        self.role = role
    }
}

enum JSTriggerEvalResult {
    case none
    case alert(HudAlertPayload)
    case delayed(delaySeconds: Double, token: Int)
}

/// Executes O(1)-pre-filtered stateful cactbot triggers lazily inside Apple's native
/// `JavaScriptCore` (`JSContext`), with real FFXIV Job / Role / Party state synchronization.
@MainActor
final class JSCTriggerRunner {
    private var vm: JSVirtualMachine?
    private var context: JSContext?
    private var compiledCount: Int = 0
    private var lastMe: String = ""
    private var lastJob: String = "ADV"
    private var lastRole: String = "dps"
    private var lastParty: [PartyMemberInfo] = []
    private var lastCurrentHP: Int = 0
    private var lastMaxHP: Int = 0
    private var lastInCombat: Bool = false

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

        guard !jsSources.isEmpty,
              let newVM = JSVirtualMachine(),
              let ctx = JSContext(virtualMachine: newVM)
        else { return }
        self.vm = newVM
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
        if let ctx = context {
            JSGarbageCollect(ctx.jsGlobalContextRef)
        }
        context = nil
        vm = nil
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

    func updatePlayerHP(current: Int, max: Int) {
        self.lastCurrentHP = current
        self.lastMaxHP = max
        if let ctx = context, let fn = ctx.objectForKeyedSubscript("__aetherUpdateHP") {
            fn.call(withArguments: [current, max])
        }
    }

    func updateInCombat(_ inCombat: Bool) {
        self.lastInCombat = inCombat
        if let ctx = context, let fn = ctx.objectForKeyedSubscript("__aetherSetInCombat") {
            fn.call(withArguments: [inCombat])
        }
    }

    func upsertCombatant(
        idHex: String,
        name: String? = nil,
        bnpcId: Int? = nil,
        bnpcNameId: Int? = nil,
        ownerHex: String? = nil,
        x: Double? = nil,
        y: Double? = nil,
        z: Double? = nil,
        heading: Double? = nil,
        currentHp: Int? = nil,
        maxHp: Int? = nil,
        job: Int? = nil,
        level: Int? = nil
    ) {
        guard let ctx = context, let fn = ctx.objectForKeyedSubscript("__aetherUpsertCombatant") else { return }
        var patch: [String: Any] = ["idHex": idHex]
        if let name, !name.isEmpty { patch["Name"] = name }
        if let bnpcId { patch["BNpcID"] = bnpcId }
        if let bnpcNameId { patch["BNpcNameID"] = bnpcNameId }
        if let ownerHex, !ownerHex.isEmpty { patch["ownerHex"] = ownerHex }
        if let x { patch["PosX"] = x }
        if let y { patch["PosY"] = y }
        if let z { patch["PosZ"] = z }
        if let heading { patch["Heading"] = heading }
        if let currentHp { patch["CurrentHP"] = currentHp }
        if let maxHp { patch["MaxHP"] = maxHp }
        if let job { patch["Job"] = job }
        if let level { patch["Level"] = level }
        fn.call(withArguments: [patch])
    }

    func removeCombatant(idHex: String) {
        guard let ctx = context, let fn = ctx.objectForKeyedSubscript("__aetherRemoveCombatant") else { return }
        fn.call(withArguments: [idHex])
    }

    func seedCombatants(_ combatants: [[String: Any]]) {
        guard let ctx = context, let fn = ctx.objectForKeyedSubscript("__aetherSeedCombatants") else { return }
        fn.call(withArguments: [combatants])
    }

    private func syncStateToJS(in ctx: JSContext) {
        let payload: [[String: String]] = lastParty.map {
            ["id": $0.id, "name": $0.name, "job": $0.job, "role": $0.role]
        }
        if let fn = ctx.objectForKeyedSubscript("__aetherSyncParty") {
            fn.call(withArguments: [lastMe, lastJob, lastRole, payload])
        }
        if lastCurrentHP > 0 || lastMaxHP > 0, let hpFn = ctx.objectForKeyedSubscript("__aetherUpdateHP") {
            hpFn.call(withArguments: [lastCurrentHP, lastMaxHP])
        }
        if let icFn = ctx.objectForKeyedSubscript("__aetherSetInCombat") {
            icFn.call(withArguments: [lastInCombat])
        }
    }

    func evaluateTrigger(
        index: Int,
        code: String,
        fields: [String],
        rawLine: String,
        nowSecs: Double = Date().timeIntervalSince1970
    ) -> JSTriggerEvalResult {
        guard let ctx = context, index >= 0, index < compiledCount else { return .none }

        let matches = Self.buildMatchesDict(code: code, fields: fields, rawLine: rawLine)
        let nowMs = nowSecs * 1000.0
        guard let evalFn = ctx.objectForKeyedSubscript("__aetherRunTrigger") else { return .none }
        let directRes = evalFn.call(withArguments: [index, matches, nowMs])
        // Promise microtasks drain synchronously before JSValue.call returns; check directRes first (for delayed), then __aetherLastResult.
        if let directRes, !directRes.isNull, !directRes.isUndefined,
           let dict = directRes.toDictionary() as? [String: Any]
        {
            if let isDelayed = dict["delayed"] as? Bool, isDelayed,
               let delay = dict["delay"] as? Double,
               let token = dict["token"] as? Int
            {
                return .delayed(delaySeconds: delay, token: token)
            }
            if let payload = Self.parseAlertDict(dict, fallbackId: "jsc-\(index)") {
                return .alert(payload)
            }
        }
        if let asyncRes = ctx.objectForKeyedSubscript("__aetherLastResult"),
           !asyncRes.isNull, !asyncRes.isUndefined,
           let dict = asyncRes.toDictionary() as? [String: Any],
           let payload = Self.parseAlertDict(dict, fallbackId: "jsc-\(index)")
        {
            return .alert(payload)
        }
        return .none
    }

    func resumeDelayedTrigger(token: Int, nowSecs: Double = Date().timeIntervalSince1970) -> HudAlertPayload? {
        guard let ctx = context,
              let resumeFn = ctx.objectForKeyedSubscript("__aetherResumeTrigger")
        else {
            return nil
        }
        let directRes = resumeFn.call(withArguments: [token, nowSecs * 1000.0])
        if let directRes, !directRes.isNull, !directRes.isUndefined,
           let dict = directRes.toDictionary() as? [String: Any],
           let payload = Self.parseAlertDict(dict, fallbackId: "jsc-delayed-\(token)")
        {
            return payload
        }
        if let asyncRes = ctx.objectForKeyedSubscript("__aetherLastResult"),
           !asyncRes.isNull, !asyncRes.isUndefined,
           let dict = asyncRes.toDictionary() as? [String: Any]
        {
            return Self.parseAlertDict(dict, fallbackId: "jsc-delayed-\(token)")
        }
        return nil
    }

    private static func parseAlertDict(_ dict: [String: Any], fallbackId: String) -> HudAlertPayload? {
        guard let text = dict["text"] as? String, !text.isEmpty else { return nil }
        let id = (dict["id"] as? String) ?? fallbackId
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
        case "03", "04": // AddedCombatant / RemovedCombatant
            m["id"] = f(2); m["name"] = f(3); m["job"] = f(4); m["level"] = f(5)
            m["ownerId"] = f(6); m["worldId"] = f(7); m["world"] = f(8)
            m["npcNameId"] = f(9); m["npcBaseId"] = f(10)
            m["currentHp"] = f(11); m["hp"] = f(12); m["currentMp"] = f(13); m["mp"] = f(14)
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
            m["flags"] = f(8); m["damage"] = f(9)
            m["targetCurrentHp"] = f(24); m["targetMaxHp"] = f(25)
            m["targetX"] = f(30); m["targetY"] = f(31); m["targetZ"] = f(32); m["targetHeading"] = f(33)
            m["currentHp"] = f(34); m["maxHp"] = f(35)
            m["x"] = f(40); m["y"] = f(41); m["z"] = f(42); m["heading"] = f(43)
            m["sequence"] = f(44); m["targetIndex"] = f(45); m["targetCount"] = f(46)
        case "25": // WasDefeated
            m["targetId"] = f(2); m["target"] = f(3); m["sourceId"] = f(4); m["source"] = f(5)
        case "26", "30": // GainsEffect / LosesEffect
            m["effectId"] = f(2); m["effect"] = f(3)
            m["duration"] = f(4)
            m["sourceId"] = f(5); m["source"] = f(6)
            m["targetId"] = f(7); m["target"] = f(8)
            m["count"] = f(9); m["targetMaxHp"] = f(10); m["sourceMaxHp"] = f(11)
        case "27": // HeadMarker
            m["targetId"] = f(2); m["target"] = f(3); m["id"] = f(6); m["data0"] = f(7)
        case "33": // ActorControl
            m["instance"] = f(2); m["command"] = f(3)
            m["data0"] = f(4); m["data1"] = f(5); m["data2"] = f(6); m["data3"] = f(7)
        case "34": // NameToggle
            m["id"] = f(2); m["name"] = f(3); m["targetId"] = f(4); m["targetName"] = f(5); m["toggle"] = f(6)
        case "35": // Tether
            m["sourceId"] = f(2); m["source"] = f(3)
            m["targetId"] = f(4); m["target"] = f(5)
            m["id"] = f(8)
        case "41": // SystemLogMessage
            m["instance"] = f(2); m["id"] = f(3)
            m["param0"] = f(4); m["param1"] = f(5); m["param2"] = f(6)
        case "257": // MapEffect
            m["instance"] = f(2); m["flags"] = f(3); m["location"] = f(4)
            m["data0"] = f(5); m["data1"] = f(6)
        case "261": // CombatantMemory (dynamic key-value pairs starting at fields[4])
            m["change"] = f(2); m["id"] = f(3)
            var i = 4
            while i + 1 < fields.count {
                let k = fields[i]
                if !k.isEmpty {
                    let v = fields[i + 1]
                    m["pair" + k] = v
                    if k == "PosX" { m["x"] = v }
                    else if k == "PosY" { m["y"] = v }
                    else if k == "PosZ" { m["z"] = v }
                    else if k == "Heading" { m["heading"] = v }
                }
                i += 2
            }
        case "263": // StartsUsingExtra
            m["sourceId"] = f(2); m["id"] = f(3)
            m["x"] = f(4); m["y"] = f(5); m["z"] = f(6); m["heading"] = f(7)
        case "264": // AbilityExtra
            m["sourceId"] = f(2); m["id"] = f(3)
            m["globalEffectCounter"] = f(4); m["dataFlag"] = f(5)
            m["x"] = f(6); m["y"] = f(7); m["z"] = f(8); m["heading"] = f(9)
            m["animationTargetId"] = f(10)
        case "266": // NpcYell
            m["npcId"] = f(2); m["npcNameId"] = f(3); m["npcYellId"] = f(4); m["yellId"] = f(4)
        case "267": // BattleTalk2
            m["npcId"] = f(2); m["instance"] = f(3); m["npcNameId"] = f(4)
            m["instanceContentTextId"] = f(5); m["displayMs"] = f(6)
        case "270": // ActorMove
            m["id"] = f(2); m["heading"] = f(3); m["moveType"] = f(5)
            m["x"] = f(6); m["y"] = f(7); m["z"] = f(8)
        case "271": // ActorSetPos
            m["id"] = f(2); m["heading"] = f(3); m["x"] = f(6); m["y"] = f(7); m["z"] = f(8)
        case "272": // SpawnNpcExtra
            m["id"] = f(2); m["parentId"] = f(3); m["tetherId"] = f(4); m["animationState"] = f(5)
        case "273": // ActorControlExtra
            m["id"] = f(2); m["category"] = f(3)
            m["param1"] = f(4); m["param2"] = f(5); m["param3"] = f(6); m["param4"] = f(7)
        case "274": // ActorControlSelfExtra
            m["id"] = f(2); m["category"] = f(3)
            m["param1"] = f(4); m["param2"] = f(5); m["param3"] = f(6)
            m["param4"] = f(7); m["param5"] = f(8); m["param6"] = f(9)
        case "00": // GameLog
            m["code"] = f(2); m["name"] = f(3); m["line"] = f(4)
        default:
            break
        }
        return m
    }

    private static let runtimeShimJS = #"""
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
      var partyNames = [];
      var tankNames = [];
      var healerNames = [];
      var dpsNames = [];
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
        partyNames: partyNames,
        tankNames: tankNames,
        healerNames: healerNames,
        dpsNames: dpsNames,
        details: details,
        nameToRole_: nameToRole,
        inParty: function(name) { return !!byName[name]; },
        isTank: function(name) { return !!(byName[name] && byName[name].role === 'tank'); },
        isHealer: function(name) { return !!(byName[name] && byName[name].role === 'healer'); },
        isDPS: function(name) { return !!(byName[name] && byName[name].role === 'dps'); },
        jobName: function(name) { return (byName[name] && byName[name].job) || 'ADV'; },
        nameFromId: function(id) { return byId[String(id || '').toUpperCase()]; },
        member: function(name) { return byName[name] || { id: '', name: name || '', job: 'ADV', role: 'dps' }; },
        shortName: function(name) { return (name || '').split(' ')[0]; }
      };
    }

    function __aetherResetData() {
      __aetherSuppressUntil = {};
      __aetherLastEmit = {};
      __aetherPending = {};
      var initObj = (typeof __aetherInitData === 'function') ? (__aetherInitData() || {}) : {};
      __aetherData = Object.assign({}, initObj, {
        me: __partyState.me,
        job: __partyState.job,
        role: __partyState.role,
        currentHP: __partyState.currentHP,
        maxHP: __partyState.maxHP,
        inCombat: __partyState.inCombat,
        lang: 'en',
        parserLang: 'en',
        displayLang: 'en',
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
      if (expected instanceof RegExp) {
        return expected.test(actual);
      }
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
      if (netRegex instanceof RegExp) {
        return netRegex.test(String((matches && matches.line) || ''));
      }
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
    """#
}
