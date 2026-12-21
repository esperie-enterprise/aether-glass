import Foundation

// MARK: - IR Codable Schema (v2 Per-Zone Split IR + v1 Monolithic Fallback)

struct AetherIRHeader: Decodable, Sendable {
    let version: Int
    let zones: [ZoneSummaryIR]
}

struct ZoneSummaryIR: Decodable, Sendable {
    let zoneId: Int
    let zoneName: String
    let hasComplexTriggers: Bool?
}

struct AetherIR: Decodable, Sendable {
    let version: Int
    let zones: [ZoneIR]
}

struct ZoneIR: Decodable, Sendable {
    let zoneId: Int
    let zoneName: String
    let hasComplexTriggers: Bool?
    let jsPreamble: String?
    let triggers: [TriggerIR]?
    let jsTriggers: [JSTriggerIR]?
    let timelineTriggers: [TimelineTriggerIR]?
    let timeline: [TimelineEntryIR]?
}

struct TimelineTriggerIR: Decodable, Sendable {
    let id: String
    let regex: String
    let beforeSeconds: Double?
    let suppressSeconds: Double?
    let level: String
    let text: String
    let tts: String?
    let durationSeconds: Double?
}

struct TriggerIR: Decodable, Sendable {
    let id: String
    let lineType: String
    let abilityIds: [String]?
    let effectIds: [String]?
    let headmarkerIds: [String]?
    let tetherIds: [String]?
    let regex: String?
    let nonPlayerSourceOnly: Bool?
    let targetSelfOnly: Bool?
    let suppressSeconds: Double?
    let delaySeconds: Double?
    let level: String
    let text: String
    let tts: String?
    let durationSeconds: Double?
}

struct JSTriggerIR: Decodable, Sendable {
    let id: String
    let lineType: String
    let abilityIds: [String]?
    let effectIds: [String]?
    let headmarkerIds: [String]?
    let tetherIds: [String]?
    let regex: String?
    let nonPlayerSourceOnly: Bool?
    let jsSource: String
}

struct TimelineEntryIR: Decodable, Sendable {
    let time: Double
    let label: String
    let syncLineType: String?
    let syncIds: [String]?
    let syncParam1: String?
    let syncRegex: String?
    let windowBefore: Double?
    let windowAfter: Double?
    let duration: Double?
    let jump: Double?
    let isHidden: Bool?
}

// MARK: - FFXIV Job ID -> (Abbreviation, Role) Lookup

enum FFXIVJobs {
    private static let table: [Int: (String, String)] = [
        1: ("GLA", "tank"), 2: ("PGL", "dps"), 3: ("MRD", "tank"), 4: ("LNC", "dps"),
        5: ("ARC", "dps"), 6: ("CNJ", "healer"), 7: ("THM", "dps"),
        19: ("PLD", "tank"), 20: ("MNK", "dps"), 21: ("WAR", "tank"), 22: ("DRG", "dps"),
        23: ("BRD", "dps"), 24: ("WHM", "healer"), 25: ("BLM", "dps"),
        26: ("ACN", "dps"), 27: ("SMN", "dps"), 28: ("SCH", "healer"), 29: ("ROG", "dps"),
        30: ("NIN", "dps"), 31: ("MCH", "dps"), 32: ("DRK", "tank"), 33: ("AST", "healer"),
        34: ("SAM", "dps"), 35: ("RDM", "dps"), 36: ("BLU", "dps"), 37: ("GNB", "tank"),
        38: ("DNC", "dps"), 39: ("RPR", "dps"), 40: ("SGE", "healer"),
        41: ("VPR", "dps"), 42: ("PCT", "dps"),
    ]

    static func resolve(jobId: Int) -> (job: String, role: String) {
        table[jobId] ?? ("ADV", "dps")
    }
}

// MARK: - HUD Events

enum HudAlertLevel: String, Sendable {
    case alarm
    case alert
    case info
}

struct HudTimelineBar: Sendable {
    let label: String
    let targetTime: Double
    let duration: Double
}

struct HudAlertPayload: Sendable {
    let id: String
    let level: HudAlertLevel
    let text: String
    let tts: String?
    let ttlSeconds: Double
    let delaySeconds: Double
}

enum NativeHudEvent: Sendable {
    case zone(zoneId: Int, zoneName: String, mode: String)
    case alert(HudAlertPayload)
    case timeline(active: Bool, elapsed: Double, anchorWallTime: Date, bars: [HudTimelineBar])
    case clear
}

// MARK: - Compiled Active-Zone Structures (Only 1 zone resident in RAM!)

private struct CompiledTrigger {
    let id: String
    let abilityIds: Set<String>
    let effectIds: Set<String>
    let headmarkerIds: Set<String>
    let tetherIds: Set<String>
    let regex: NSRegularExpression?
    let nonPlayerSourceOnly: Bool
    let targetSelfOnly: Bool
    let suppressSeconds: Double
    let delaySeconds: Double
    let level: HudAlertLevel
    let text: String
    let tts: String?
    let durationSeconds: Double
}

private struct CompiledJSTrigger {
    let id: String
    let jsIndex: Int
    let abilityIds: Set<String>
    let effectIds: Set<String>
    let headmarkerIds: Set<String>
    let tetherIds: Set<String>
    let regex: NSRegularExpression?
    let nonPlayerSourceOnly: Bool
}

private struct CompiledTimelineEntry {
    let time: Double
    let label: String
    let syncLineType: String?
    let syncIds: Set<String>
    let syncParam1: String?
    let syncRegex: NSRegularExpression?
    let windowBefore: Double
    let windowAfter: Double
    let duration: Double?
    let jump: Double?
    let isHidden: Bool
}

private struct CompiledTimelineTrigger {
    let id: String
    let regex: NSRegularExpression
    let beforeSeconds: Double
    let suppressSeconds: Double
    let level: HudAlertLevel
    let text: String
    let tts: String?
    let durationSeconds: Double
}

private struct CompiledZone {
    let zoneId: Int
    let zoneName: String
    let hasComplexTriggers: Bool
    let triggersByType: [String: [CompiledTrigger]]
    let jsTriggersByType: [String: [CompiledJSTrigger]]
    let timelineTriggers: [CompiledTimelineTrigger]
    let timeline: [CompiledTimelineEntry]
}

/// Per-zone lazy native trigger & timeline engine with O(1)-guarded JavaScriptCore + real Party/Role sync.
/// Reads a 43 KB `index.json` at boot and loads only one ~15 KB `zones/<id>.json` on `ChangeZone`.
@MainActor
final class NativeEngine {
    private var splitIRDirURL: URL?
    private var monolithicIRFileURL: URL?
    private var inMemoryIRData: Data?
    private var zoneIndex: [Int: ZoneSummaryIR] = [:]
    private var activeZone: CompiledZone?
    private let jscRunner = JSCTriggerRunner()

    private(set) var activeZoneId: Int?
    private(set) var activeZoneName: String = ""
    private(set) var activeZoneMode: String = "fallback"
    private var inCombat: Bool = false
    private var isOpenMobZone: Bool = false
    private var engagedEnemyIds: Set<String> = []
    private(set) var primaryPlayerJob: String = "ADV"
    private(set) var primaryPlayerRole: String = "dps"
    private(set) var primaryPlayerLevel: Int = 100
    private var primaryPlayerId: String?
    private var primaryPlayerName: String?
    private var partyMembers: [PartyMemberInfo] = []
    private var suppressUntil: [String: Double] = [:]
    private var firedTimelineTriggers: Set<String> = []
    private var timelineTriggerTimer: Timer?
    private var pendingJSTriggers: [(fireAt: Double, token: Int)] = []
    private var fightGeneration: Int = 0
    private var timelineActive = false
    private var timelineElapsed = 0.0
    private var timelineAnchorWall: Double = 0.0

    var onEvent: ((NativeHudEvent) -> Void)?
    var onPrimaryPlayerChanged: ((_ id: String, _ job: String) -> Void)?
    /// Combat Suite tracker receiving every parsed ACT log line in lockstep with `NativeEngine`.
    let combatSuite = CombatSuiteTracker()
    /// Rotation Coach engine (Opener Drills, Live Fundamentals across 21 jobs, Local XIVAnalysis Lite Report Card).
    let rotationCoach = RotationCoachTracker()
    var loadedZoneCount: Int { zoneIndex.count }

    init() {
        combatSuite.classifyAbilityHint = { [weak self] aid, _ in
            guard let self, let zone = self.activeZone else { return nil }
            let key = aid.uppercased()
            if let trigs = zone.triggersByType["20"] {
                for t in trigs where t.abilityIds.contains(key) {
                    let low = t.text.lowercased()
                    if low.contains("interrupt") || low.contains("stun") { return ("INTERRUPT!", true) }
                    if low.contains("tank buster") || low.contains("tankbuster") || low.contains("tank cleave") { return ("TANKBUSTER", false) }
                    if low.contains("look away") || low.contains("gaze") { return ("GAZE", false) }
                    if low.contains("aoe") || low.contains("raidwide") { return ("RAIDWIDE", false) }
                    if low.contains("get in") || low.contains("donut") { return ("DONUT / IN", false) }
                    if low.contains("get out") || low.contains("far out") { return ("GET OUT", false) }
                    if low.contains("get behind") || low.contains("away from front") { return ("CLEAVE", false) }
                    if low.contains("knockback") { return ("KNOCKBACK", false) }
                }
            }
            return nil
        }

        rotationCoach.queryPartyBurstState = { [weak self] in
            guard let self else { return ([], nil) }
            let now = Date()
            let snap = self.combatSuite.currentSnapshot(now: now)
            let active = snap.raidBuffs.filter { $0.expiresAt > now }.map(\.spec.shortName)
            let nextReady = snap.raidBuffs.filter { $0.expiresAt <= now && $0.readyAt > now }
                .map { $0.readyAt.timeIntervalSince(now) }
                .min()
            return (active, nextReady)
        }
    }

    func loadDefaultIR() {
        let fm = FileManager.default
        // 1. Prefer v2 per-zone split IR (`index.json` + `zones/<id>.json`) -> zero peak RAM spike!
        var splitCandidates: [URL] = [
            AppConfig.configDirectory.appendingPathComponent("ir", isDirectory: true),
            Bundle.main.bundleURL.appendingPathComponent("Contents/Resources/ir", isDirectory: true),
        ]
        if let repo = ProcessInfo.processInfo.environment["AETHER_GLASS_REPO"], !repo.isEmpty {
            splitCandidates.append(
                URL(fileURLWithPath: repo).appendingPathComponent("resources/ir", isDirectory: true)
            )
        }
        for dir in splitCandidates {
            let idxURL = dir.appendingPathComponent("index.json")
            if fm.fileExists(atPath: idxURL.path), indexSplitIRDir(at: dir) {
                NSLog("AetherGlass: loaded split IR index (%d zones, 0-spike) from %@", zoneIndex.count, dir.path)
                return
            }
        }

        // 2. Monolithic fallback (`aether-ir.json`)
        var monoCandidates: [URL] = [
            AppConfig.configDirectory.appendingPathComponent("aether-ir.json"),
            Bundle.main.bundleURL.appendingPathComponent("Contents/Resources/aether-ir.json"),
        ]
        if let repo = ProcessInfo.processInfo.environment["AETHER_GLASS_REPO"], !repo.isEmpty {
            monoCandidates.append(
                URL(fileURLWithPath: repo).appendingPathComponent("resources/aether-ir.json")
            )
        }
        for url in monoCandidates where fm.fileExists(atPath: url.path) {
            if indexIRFile(at: url) {
                NSLog("AetherGlass: indexed monolithic IR (%d zones) from %@", zoneIndex.count, url.path)
                return
            }
        }
        NSLog("AetherGlass: no IR found; NativeEngine running with 0 zones")
    }

    @discardableResult
    func indexSplitIRDir(at dirURL: URL) -> Bool {
        let idxURL = dirURL.appendingPathComponent("index.json")
        guard let data = try? Data(contentsOf: idxURL),
              let header = try? JSONDecoder().decode(AetherIRHeader.self, from: data)
        else {
            return false
        }
        self.splitIRDirURL = dirURL
        self.monolithicIRFileURL = nil
        self.inMemoryIRData = nil
        var idx: [Int: ZoneSummaryIR] = [:]
        idx.reserveCapacity(header.zones.count)
        for z in header.zones { idx[z.zoneId] = z }
        self.zoneIndex = idx
        // Reload active zone if already in one
        if let zid = activeZoneId {
            activeZone = loadAndCompileZone(zid)
        }
        return true
    }

    @discardableResult
    func indexIRFile(at url: URL) -> Bool {
        guard let data = try? Data(contentsOf: url),
              let header = try? JSONDecoder().decode(AetherIRHeader.self, from: data)
        else {
            return false
        }
        self.splitIRDirURL = nil
        self.monolithicIRFileURL = url
        self.inMemoryIRData = nil
        var idx: [Int: ZoneSummaryIR] = [:]
        idx.reserveCapacity(header.zones.count)
        for z in header.zones { idx[z.zoneId] = z }
        self.zoneIndex = idx
        return true
    }

    @discardableResult
    func loadIR(data: Data) -> Bool {
        guard let header = try? JSONDecoder().decode(AetherIRHeader.self, from: data) else {
            return false
        }
        self.splitIRDirURL = nil
        self.monolithicIRFileURL = nil
        self.inMemoryIRData = data
        var idx: [Int: ZoneSummaryIR] = [:]
        idx.reserveCapacity(header.zones.count)
        for z in header.zones { idx[z.zoneId] = z }
        self.zoneIndex = idx
        return true
    }

    private func loadAndCompileZone(_ zoneId: Int) -> CompiledZone? {
        guard zoneIndex[zoneId] != nil else { return nil }

        let zoneIR: ZoneIR?
        if let splitDir = splitIRDirURL {
            let zoneFile = splitDir.appendingPathComponent("zones/\(zoneId).json")
            if let data = try? Data(contentsOf: zoneFile) {
                zoneIR = try? JSONDecoder().decode(ZoneIR.self, from: data)
            } else {
                zoneIR = nil
            }
        } else {
            let rawData = monolithicIRFileURL.flatMap { try? Data(contentsOf: $0) } ?? inMemoryIRData
            if let data = rawData,
               let fullIR = try? JSONDecoder().decode(AetherIR.self, from: data) {
                zoneIR = fullIR.zones.first(where: { $0.zoneId == zoneId })
            } else {
                zoneIR = nil
            }
        }

        guard let z = zoneIR else { return nil }

        var buckets: [String: [CompiledTrigger]] = [:]
        for t in (z.triggers ?? []) {
            let re = t.regex.flatMap { try? NSRegularExpression(pattern: $0) }
            let ct = CompiledTrigger(
                id: t.id,
                abilityIds: Set((t.abilityIds ?? []).map { $0.uppercased() }),
                effectIds: Set((t.effectIds ?? []).map { $0.uppercased() }),
                headmarkerIds: Set((t.headmarkerIds ?? []).map { $0.uppercased() }),
                tetherIds: Set((t.tetherIds ?? []).map { $0.uppercased() }),
                regex: re,
                nonPlayerSourceOnly: t.nonPlayerSourceOnly ?? true,
                targetSelfOnly: t.targetSelfOnly ?? false,
                suppressSeconds: t.suppressSeconds ?? 0.0,
                delaySeconds: t.delaySeconds ?? 0.0,
                level: HudAlertLevel(rawValue: t.level) ?? .info,
                text: t.text,
                tts: t.tts,
                durationSeconds: t.durationSeconds ?? 4.0
            )
            buckets[t.lineType, default: []].append(ct)
        }

        var jsBuckets: [String: [CompiledJSTrigger]] = [:]
        var jsSources: [String] = []
        for (idx, jt) in (z.jsTriggers ?? []).enumerated() {
            jsSources.append(jt.jsSource)
            let re = jt.regex.flatMap { try? NSRegularExpression(pattern: $0) }
            let cjt = CompiledJSTrigger(
                id: jt.id,
                jsIndex: idx,
                abilityIds: Set((jt.abilityIds ?? []).map { $0.uppercased() }),
                effectIds: Set((jt.effectIds ?? []).map { $0.uppercased() }),
                headmarkerIds: Set((jt.headmarkerIds ?? []).map { $0.uppercased() }),
                tetherIds: Set((jt.tetherIds ?? []).map { $0.uppercased() }),
                regex: re,
                nonPlayerSourceOnly: jt.nonPlayerSourceOnly ?? true
            )
            jsBuckets[jt.lineType, default: []].append(cjt)
        }
        jscRunner.loadZone(
            preamble: z.jsPreamble,
            jsSources: jsSources,
            primaryPlayer: primaryPlayerName,
            job: primaryPlayerJob,
            role: primaryPlayerRole,
            party: partyMembers
        )

        let tl: [CompiledTimelineEntry] = (z.timeline ?? []).map { e in
            CompiledTimelineEntry(
                time: e.time,
                label: e.label,
                syncLineType: e.syncLineType,
                syncIds: Set((e.syncIds ?? []).map { $0.uppercased() }),
                syncParam1: e.syncParam1?.uppercased(),
                syncRegex: e.syncRegex.flatMap { try? NSRegularExpression(pattern: $0) },
                windowBefore: e.windowBefore ?? 2.5,
                windowAfter: e.windowAfter ?? 2.5,
                duration: e.duration,
                jump: e.jump,
                isHidden: e.isHidden ?? false
            )
        }

        let tlTrigs: [CompiledTimelineTrigger] = (z.timelineTriggers ?? []).compactMap { tt in
            guard let re = try? NSRegularExpression(pattern: tt.regex) else { return nil }
            return CompiledTimelineTrigger(
                id: tt.id,
                regex: re,
                beforeSeconds: tt.beforeSeconds ?? 4.0,
                suppressSeconds: tt.suppressSeconds ?? 0.0,
                level: HudAlertLevel(rawValue: tt.level) ?? .info,
                text: tt.text,
                tts: tt.tts,
                durationSeconds: tt.durationSeconds ?? 4.0
            )
        }

        return CompiledZone(
            zoneId: z.zoneId,
            zoneName: z.zoneName,
            hasComplexTriggers: z.hasComplexTriggers ?? false,
            triggersByType: buckets,
            jsTriggersByType: jsBuckets,
            timelineTriggers: tlTrigs,
            timeline: tl
        )
    }

    func resetFight() {
        fightGeneration &+= 1
        pendingJSTriggers.removeAll()
        suppressUntil.removeAll()
        firedTimelineTriggers.removeAll()
        timelineTriggerTimer?.invalidate()
        timelineTriggerTimer = nil
        timelineActive = false
        timelineElapsed = 0.0
        timelineAnchorWall = 0.0
        jscRunner.updateInCombat(false)
        jscRunner.resetFightData()
        combatSuite.resetForWipe()
    }

    func evaluateTimelineTriggers(nowSecs: Double = Date().timeIntervalSince1970) {
        guard timelineActive, let zone = activeZone, !zone.timelineTriggers.isEmpty else {
            timelineTriggerTimer?.invalidate()
            timelineTriggerTimer = nil
            return
        }
        let elapsed = currentElapsed(nowSecs: nowSecs)
        if let lastTime = zone.timeline.last?.time, elapsed > lastTime + 5.0 {
            // Timeline finished — sleep timer to keep idle CPU at 0.0%
            timelineTriggerTimer?.invalidate()
            timelineTriggerTimer = nil
            return
        }
        for tt in zone.timelineTriggers {
            for entry in zone.timeline {
                let remaining = entry.time - elapsed
                if remaining > tt.beforeSeconds { break }
                if remaining < -0.75 || entry.isHidden || entry.label.isEmpty { continue }
                let range = NSRange(entry.label.startIndex..., in: entry.label)
                guard tt.regex.firstMatch(in: entry.label, range: range) != nil else { continue }
                let fireKey = "\(tt.id)@\(Int((entry.time * 10.0).rounded()))"
                if firedTimelineTriggers.contains(fireKey) { continue }
                if let until = suppressUntil[tt.id], nowSecs < until { continue }
                firedTimelineTriggers.insert(fireKey)
                if tt.suppressSeconds > 0 {
                    suppressUntil[tt.id] = nowSecs + tt.suppressSeconds
                }
                let payload = HudAlertPayload(
                    id: tt.id,
                    level: tt.level,
                    text: tt.text,
                    tts: tt.tts,
                    ttlSeconds: tt.durationSeconds,
                    delaySeconds: 0.0
                )
                onEvent?(.alert(payload))
            }
        }
    }

    private func ensureTimelineTriggerTimer() {
        guard timelineActive, timelineTriggerTimer == nil, let zone = activeZone, !zone.timelineTriggers.isEmpty else { return }
        let timer = Timer.scheduledTimer(withTimeInterval: 0.25, repeats: true) { [weak self] _ in
            Task { @MainActor [weak self] in
                self?.evaluateTimelineTriggers()
            }
        }
        timer.tolerance = 0.05
        timelineTriggerTimer = timer
    }

    func flushPendingJSTriggers(nowSecs: Double = Date().timeIntervalSince1970) {
        guard !pendingJSTriggers.isEmpty else { return }
        var due: [(fireAt: Double, token: Int)] = []
        var remaining: [(fireAt: Double, token: Int)] = []
        for item in pendingJSTriggers {
            if item.fireAt <= nowSecs {
                due.append(item)
            } else {
                remaining.append(item)
            }
        }
        guard !due.isEmpty else { return }
        pendingJSTriggers = remaining
        due.sort { $0.fireAt < $1.fireAt }
        for item in due {
            if let payload = jscRunner.resumeDelayedTrigger(token: item.token, nowSecs: item.fireAt) {
                onEvent?(.alert(payload))
            }
        }
    }

    private func currentElapsed(nowSecs: Double) -> Double {
        guard timelineActive else { return 0.0 }
        return timelineElapsed + max(0.0, nowSecs - timelineAnchorWall)
    }

    private static func normalizeZoneKey(_ s: String) -> String {
        String(s.lowercased().unicodeScalars.filter { CharacterSet.alphanumerics.contains($0) })
    }

    /// Zero-JSONSerialization O(n) UTF-8 extractor for `"rawLine":"..."` on hot LogLine frames.
    /// Avoids Foundation NSDictionary/NSArray bridging on 99%+ of combat messages.
    private static func extractFastRawLine(_ jsonText: String) -> String? {
        guard let keyRange = jsonText.range(of: "\"rawLine\"") else { return nil }
        let utf8 = jsonText.utf8
        var idx = keyRange.upperBound
        while idx < utf8.endIndex && (utf8[idx] == 0x20 || utf8[idx] == 0x09 || utf8[idx] == 0x3A) {
            idx = utf8.index(after: idx)
        }
        guard idx < utf8.endIndex, utf8[idx] == 0x22 else { return nil } // opening '"'
        let valueStart = utf8.index(after: idx)
        idx = valueStart
        var hasEscape = false
        while idx < utf8.endIndex {
            let b = utf8[idx]
            if b == 0x5C { // '\\'
                hasEscape = true
                idx = utf8.index(after: idx)
                if idx < utf8.endIndex {
                    idx = utf8.index(after: idx)
                }
                continue
            }
            if b == 0x22 { // closing '"'
                if !hasEscape {
                    return String(jsonText[valueStart..<idx])
                }
                let quoted = "\"" + jsonText[valueStart..<idx] + "\""
                if let d = quoted.data(using: .utf8),
                   let s = try? JSONDecoder().decode(String.self, from: d)
                {
                    return s
                }
                return nil
            }
            idx = utf8.index(after: idx)
        }
        return nil
    }

    func processWSMessage(_ jsonText: String) {
        // Ultra-fast zero-JSONSerialization path for 99%+ combat LogLine messages
        if jsonText.contains("\"LogLine\"") {
            if let raw = Self.extractFastRawLine(jsonText) {
                processRawLine(raw, nowSecs: Date().timeIntervalSince1970)
                return
            }
        }

        let isCombatData = jsonText.contains("\"CombatData\"")
        guard jsonText.contains("\"LogLine\"")
            || jsonText.contains("\"ChangeZone\"")
            || jsonText.contains("\"ChangePrimaryPlayer\"")
            || jsonText.contains("\"PartyChanged\"")
            || jsonText.contains("\"onPlayerChangedEvent\"")
            || jsonText.contains("\"combatants\"")
            || (isCombatData && activeZone == nil)
        else {
            return
        }
        guard let data = jsonText.data(using: .utf8),
              let obj = try? JSONSerialization.jsonObject(with: data) as? [String: Any]
        else {
            return
        }
        if let combatants = obj["combatants"] as? [[String: Any]], !combatants.isEmpty {
            jscRunner.seedCombatants(combatants)
            return
        }
        guard let type = obj["type"] as? String else {
            return
        }

        let now = Date().timeIntervalSince1970
        switch type {
        case "CombatData":
            // Auto-recover active zone when AetherGlass launches or restarts mid-duty!
            if activeZone == nil,
               let enc = obj["Encounter"] as? [String: Any],
               let rawZoneName = enc["CurrentZoneName"] as? String,
               !rawZoneName.isEmpty
            {
                let key = Self.normalizeZoneKey(rawZoneName)
                if let match = zoneIndex.values.first(where: { Self.normalizeZoneKey($0.zoneName) == key }) {
                    handleZoneChange(zoneId: match.zoneId, fallbackName: rawZoneName)
                }
            }
        case "ChangeZone":
            if let zid = obj["zoneID"] as? Int {
                let zname = (obj["zoneName"] as? String) ?? "Zone \(zid)"
                handleZoneChange(zoneId: zid, fallbackName: zname)
            }
        case "ChangePrimaryPlayer":
            if let pid = obj["charID"] as? Int {
                primaryPlayerId = String(format: "%08X", pid)
            }
            if let pname = obj["charName"] as? String {
                primaryPlayerName = pname
                syncPartyToJSC()
            }
        case "PartyChanged":
            if let arr = obj["party"] as? [[String: Any]] {
                var members: [PartyMemberInfo] = []
                for item in arr {
                    let inParty = (item["inParty"] as? Bool) ?? true
                    guard inParty, let name = item["name"] as? String, !name.isEmpty else { continue }
                    let jobId = (item["job"] as? Int) ?? 0
                    let memberId = (item["id"] as? String) ?? ""
                    let resolved = FFXIVJobs.resolve(jobId: jobId)
                    members.append(PartyMemberInfo(id: memberId, name: name, job: resolved.job, role: resolved.role))
                    if name == primaryPlayerName || memberId == primaryPlayerId {
                        primaryPlayerJob = resolved.job
                        primaryPlayerRole = resolved.role
                        if let lvl = item["level"] as? Int, lvl >= 1, lvl <= 100 {
                            primaryPlayerLevel = lvl
                        }
                    }
                }
                partyMembers = members
                syncPartyToJSC()
            }
        case "onPlayerChangedEvent":
            if let detail = obj["detail"] as? [String: Any] {
                let cur = (detail["currentHP"] as? Int) ?? Int((detail["currentHP"] as? Double) ?? 0)
                let max = (detail["maxHP"] as? Int) ?? Int((detail["maxHP"] as? Double) ?? 0)
                if cur > 0 || max > 0 {
                    jscRunner.updatePlayerHP(current: cur, max: max)
                }
                if let lvl = detail["level"] as? Int, lvl >= 1, lvl <= 100, lvl != primaryPlayerLevel {
                    primaryPlayerLevel = lvl
                    rotationCoach.updatePrimaryPlayerLevel(lvl)
                }
            }
        case "LogLine":
            if let arr = obj["line"] as? [Any] {
                let fields = arr.map { ($0 as? String) ?? "" }
                let raw = (obj["rawLine"] as? String) ?? fields.joined(separator: "|")
                processLogFields(fields, rawLine: raw, nowSecs: now)
            } else if let raw = obj["rawLine"] as? String {
                processRawLine(raw, nowSecs: now)
            }
        default:
            break
        }
    }

    private func syncPartyToJSC() {
        jscRunner.updatePlayerAndParty(
            me: primaryPlayerName,
            job: primaryPlayerJob,
            role: primaryPlayerRole,
            party: partyMembers
        )
        combatSuite.updatePrimaryPlayer(
            id: primaryPlayerId ?? "",
            name: primaryPlayerName ?? "",
            job: primaryPlayerJob,
            role: primaryPlayerRole
        )
        combatSuite.updateParty(partyMembers)
        rotationCoach.updatePrimaryPlayer(
            id: primaryPlayerId ?? "",
            name: primaryPlayerName ?? "",
            job: primaryPlayerJob,
            level: primaryPlayerLevel
        )
        if let pid = primaryPlayerId, !pid.isEmpty {
            onPrimaryPlayerChanged?(pid, primaryPlayerJob)
        }
    }

    func processRawLine(_ rawLine: String, nowSecs: Double = Date().timeIntervalSince1970) {
        let fields = rawLine.split(separator: "|", omittingEmptySubsequences: false).map(String.init)
        processLogFields(fields, rawLine: rawLine, nowSecs: nowSecs)
    }

    private func handleZoneChange(zoneId: Int, fallbackName: String) {
        activeZoneId = zoneId
        activeZone = nil
        jscRunner.reset()
        resetFight()
        engagedEnemyIds.removeAll()
        inCombat = false
        combatSuite.resetForZoneChange()
        rotationCoach.resetForZoneChange()

        if let compiled = loadAndCompileZone(zoneId) {
            activeZone = compiled
            activeZoneName = compiled.zoneName
            activeZoneMode = compiled.hasComplexTriggers ? "hybrid" : "native"
        } else {
            activeZoneName = fallbackName
            activeZoneMode = "fallback"
        }
        isOpenMobZone = Self.detectOpenMobZone(zoneId: zoneId, zoneName: activeZoneName)
        combatSuite.updateZone(isOpenMobZone: isOpenMobZone)
        rotationCoach.updateZoneName(activeZoneName)
        onEvent?(.clear)
        onEvent?(.zone(zoneId: zoneId, zoneName: activeZoneName, mode: activeZoneMode))
    }

    private func processLogFields(_ fields: [String], rawLine: String, nowSecs: Double) {
        guard let code = fields.first else { return }

        let ts = Date(timeIntervalSince1970: nowSecs)
        // Feed Combat Suite (Boss Castbar, Mits/2m Buffs, Death Recap, Oopsy, Stance Watchdog, Esuna/Rez)
        combatSuite.processLogFields(fields, now: ts)
        // Feed Rotation Coach (Opener Drills, Live Fundamentals, Local XIVAnalysis Lite Report Card)
        rotationCoach.processLogFields(fields, now: ts)

        if code == "01" {
            if fields.count > 2, let zid = Int(fields[2].trimmingCharacters(in: .whitespaces), radix: 16) {
                let name = fields.count > 3 ? fields[3] : "Zone \(zid)"
                handleZoneChange(zoneId: zid, fallbackName: name)
            }
            return
        }

        if code == "02" {
            if fields.count > 2 { primaryPlayerId = fields[2] }
            if fields.count > 3 {
                primaryPlayerName = fields[3]
                syncPartyToJSC()
            }
            return
        }

        // 03 AddCombatant: capture primary player's real job/role even outside PartyChanged
        if code == "03", fields.count > 4 {
            let cid = fields[2]
            let cname = fields[3]
            if cid == primaryPlayerId || cname == primaryPlayerName {
                if let jobInt = Int(fields[4].trimmingCharacters(in: .whitespaces), radix: 16), jobInt > 0 {
                    let resolved = FFXIVJobs.resolve(jobId: jobInt)
                    primaryPlayerJob = resolved.job
                    primaryPlayerRole = resolved.role
                    syncPartyToJSC()
                }
            }
        }

        // Track real-time primary player HP/MaxHP (needed by Ridorana Construct 7 Math & HP-check mechanics)
        if code == "38", fields.count > 6,
           (fields[2] == primaryPlayerId || (!fields[3].isEmpty && fields[3] == primaryPlayerName)),
           let cur = Int(fields[5]), let max = Int(fields[6])
        {
            jscRunner.updatePlayerHP(current: cur, max: max)
            return
        }
        if code == "39", fields.count > 5,
           (fields[2] == primaryPlayerId || (!fields[3].isEmpty && fields[3] == primaryPlayerName)),
           let cur = Int(fields[4]), let max = Int(fields[5])
        {
            jscRunner.updatePlayerHP(current: cur, max: max)
            return
        }
        if (code == "21" || code == "22"), fields.count > 25,
           (fields[6] == primaryPlayerId || (!fields[7].isEmpty && fields[7] == primaryPlayerName)),
           let cur = Int(fields[24]), let max = Int(fields[25]), cur > 0 || max > 0
        {
            jscRunner.updatePlayerHP(current: cur, max: max)
        }

        if code == "33", fields.count > 3 {
            let cmd = fields[3]
            if cmd == "4000000F" || cmd == "40000010" || cmd == "40000005" || cmd == "40000003" {
                engagedEnemyIds.removeAll()
                inCombat = false
                resetFight()
                onEvent?(.clear)
                return
            }
        }
        if code == "260", fields.count > 2 {
            if fields[2] == "0" {
                engagedEnemyIds.removeAll()
                inCombat = false
                resetFight()
                onEvent?(.clear)
                return
            } else if fields[2] == "1" {
                inCombat = true
                jscRunner.updateInCombat(true)
            }
        }

        // Track per-enemy combat engagement so unengaged roaming mobs (e.g. Deep Dungeon Smoldering Scales) never fire alerts
        updateEnemyEngagement(code: code, fields: fields)

        flushPendingJSTriggers(nowSecs: nowSecs)

        // Keep live combatant table synced for `callOverlayHandler({ call: 'getCombatants' })`
        updateCombatantTable(code: code, fields: fields)

        guard let zone = activeZone else { return }

        // In Deep Dungeons & Field Operations, suppress self-targeted / ambient mob casts from enemies we are NOT fighting!
        if isOpenMobZone && shouldSuppressUnengagedMobLine(code: code, fields: fields) {
            return
        }

        let bucketKey = (code == "22") ? "21" : code

        // 1. Evaluate pure-native O(1) triggers
        if let bucket = zone.triggersByType[bucketKey] {
            for trig in bucket {
                guard triggerMatches(trig, code: code, fields: fields, rawLine: rawLine) else { continue }
                if let until = suppressUntil[trig.id], nowSecs < until { continue }
                if trig.suppressSeconds > 0 {
                    suppressUntil[trig.id] = nowSecs + trig.suppressSeconds
                }
                let payload = HudAlertPayload(
                    id: trig.id,
                    level: trig.level,
                    text: trig.text,
                    tts: trig.tts,
                    ttlSeconds: trig.durationSeconds,
                    delaySeconds: trig.delaySeconds
                )
                onEvent?(.alert(payload))
            }
        }

        // 2. Evaluate O(1)-guarded JavaScriptCore triggers
        if let jsBucket = zone.jsTriggersByType[bucketKey] {
            for jtrig in jsBucket {
                guard jsTriggerPreFilterMatches(jtrig, code: code, fields: fields, rawLine: rawLine) else { continue }
                switch jscRunner.evaluateTrigger(
                    index: jtrig.jsIndex,
                    code: code,
                    fields: fields,
                    rawLine: rawLine,
                    nowSecs: nowSecs
                ) {
                case .none:
                    break
                case .alert(let payload):
                    onEvent?(.alert(payload))
                case .delayed(let delaySec, let token):
                    let fireAt = nowSecs + delaySec
                    pendingJSTriggers.append((fireAt: fireAt, token: token))
                    let gen = fightGeneration
                    DispatchQueue.main.asyncAfter(deadline: .now() + delaySec) { [weak self] in
                        guard let self, self.fightGeneration == gen else { return }
                        self.flushPendingJSTriggers(nowSecs: max(Date().timeIntervalSince1970, fireAt))
                    }
                }
            }
        }

        // 3. Evaluate timeline syncs
        let curElapsed = currentElapsed(nowSecs: nowSecs)
        var syncedTime: Double?
        for entry in zone.timeline {
            guard timelineEntryMatches(entry, code: code, fields: fields, rawLine: rawLine) else { continue }
            let inWindow: Bool
            if !timelineActive {
                if entry.jump == 0.0 { continue }
                let normalStart = (entry.time - entry.windowBefore <= 0.0) || (entry.windowBefore >= 500.0)
                let midFightAbilityWake = (code == "20" || code == "21" || code == "22")
                    && !entry.syncIds.isEmpty
                    && entry.jump == nil
                    && entry.time > 0.0
                inWindow = normalStart || midFightAbilityWake
            } else {
                inWindow = curElapsed >= (entry.time - entry.windowBefore)
                    && curElapsed <= (entry.time + entry.windowAfter)
            }
            if inWindow {
                syncedTime = entry.jump ?? entry.time
                break
            }
        }

        if let newT = syncedTime {
            timelineActive = true
            timelineElapsed = newT
            timelineAnchorWall = nowSecs
            let bars = collectUpcomingBars(zone.timeline, elapsed: newT)
            onEvent?(.timeline(active: true, elapsed: newT, anchorWallTime: Date(timeIntervalSince1970: nowSecs), bars: bars))
            ensureTimelineTriggerTimer()
        }
        if timelineActive {
            evaluateTimelineTriggers(nowSecs: nowSecs)
        }
    }

    private func checkCommonIDs(
        code: String,
        fields: [String],
        rawLine: String,
        nonPlayerSourceOnly: Bool,
        abilityIds: Set<String>,
        effectIds: Set<String>,
        headmarkerIds: Set<String>,
        tetherIds: Set<String>,
        regex: NSRegularExpression?
    ) -> Bool {
        if nonPlayerSourceOnly {
            let srcIdx = (code == "26" || code == "30") ? 5 : 2
            if fields.count > srcIdx {
                let src = fields[srcIdx]
                if src.count == 8 && src.hasPrefix("10") { return false }
            }
        }
        if !abilityIds.isEmpty {
            let abIdx = (code == "263" || code == "264") ? 3 : 4
            guard fields.count > abIdx, abilityIds.contains(fields[abIdx].uppercased()) else { return false }
        }
        if !effectIds.isEmpty {
            guard fields.count > 2, effectIds.contains(fields[2].uppercased()) else { return false }
        }
        if !headmarkerIds.isEmpty {
            guard fields.count > 6, headmarkerIds.contains(fields[6].uppercased()) else { return false }
        }
        if !tetherIds.isEmpty {
            guard fields.count > 8, tetherIds.contains(fields[8].uppercased()) else { return false }
        }
        if let re = regex {
            let range = NSRange(rawLine.startIndex..., in: rawLine)
            if re.firstMatch(in: rawLine, range: range) == nil { return false }
        }
        return true
    }

    private func updateCombatantTable(code: String, fields: [String]) {
        switch code {
        case "03": // AddedCombatant
            guard fields.count > 20 else { return }
            jscRunner.upsertCombatant(
                idHex: fields[2],
                name: fields[3],
                bnpcId: Int(fields[10]),
                bnpcNameId: Int(fields[9]),
                ownerHex: fields[6],
                x: Double(fields[17]),
                y: Double(fields[18]),
                z: Double(fields[19]),
                heading: Double(fields[20]),
                currentHp: Int(fields[11]),
                maxHp: Int(fields[12]),
                job: Int(fields[4].trimmingCharacters(in: .whitespaces), radix: 16),
                level: Int(fields[5].trimmingCharacters(in: .whitespaces), radix: 16)
            )
        case "04": // RemovedCombatant
            if fields.count > 2 { jscRunner.removeCombatant(idHex: fields[2]) }
        case "20": // StartsUsing
            if fields.count > 12 {
                jscRunner.upsertCombatant(
                    idHex: fields[2],
                    name: fields[3],
                    x: Double(fields[9]),
                    y: Double(fields[10]),
                    z: Double(fields[11]),
                    heading: Double(fields[12])
                )
            }
        case "21", "22": // Ability / AOEAbility
            if fields.count > 43 {
                jscRunner.upsertCombatant(
                    idHex: fields[2],
                    name: fields[3],
                    x: Double(fields[40]),
                    y: Double(fields[41]),
                    z: Double(fields[42]),
                    heading: Double(fields[43])
                )
            }
            if fields.count > 33, !fields[6].isEmpty, fields[6] != "E0000000" {
                jscRunner.upsertCombatant(
                    idHex: fields[6],
                    name: fields[7],
                    x: Double(fields[30]),
                    y: Double(fields[31]),
                    z: Double(fields[32]),
                    heading: Double(fields[33])
                )
            }
        case "263": // StartsUsingExtra
            if fields.count > 7 {
                jscRunner.upsertCombatant(
                    idHex: fields[2],
                    x: Double(fields[4]),
                    y: Double(fields[5]),
                    z: Double(fields[6]),
                    heading: Double(fields[7])
                )
            }
        case "264": // AbilityExtra
            if fields.count > 9 {
                jscRunner.upsertCombatant(
                    idHex: fields[2],
                    x: Double(fields[6]),
                    y: Double(fields[7]),
                    z: Double(fields[8]),
                    heading: Double(fields[9])
                )
            }
        case "271": // ActorSetPos
            if fields.count > 8 {
                jscRunner.upsertCombatant(
                    idHex: fields[2],
                    x: Double(fields[6]),
                    y: Double(fields[7]),
                    z: Double(fields[8]),
                    heading: Double(fields[3])
                )
            }
        case "261": // CombatantMemory
            if fields.count > 5, (fields[2] == "Add" || fields[2] == "Change") {
                var x: Double?; var y: Double?; var z: Double?; var h: Double?
                var bnpcId: Int?; var bnpcNameId: Int?
                var i = 4
                while i + 1 < fields.count {
                    let k = fields[i]; let v = fields[i + 1]
                    if k == "PosX" { x = Double(v) }
                    else if k == "PosY" { y = Double(v) }
                    else if k == "PosZ" { z = Double(v) }
                    else if k == "Heading" { h = Double(v) }
                    else if k == "BNpcID" { bnpcId = Int(v) }
                    else if k == "BNpcNameID" { bnpcNameId = Int(v) }
                    i += 2
                }
                if x != nil || y != nil || h != nil || bnpcId != nil || bnpcNameId != nil {
                    jscRunner.upsertCombatant(
                        idHex: fields[3],
                        bnpcId: bnpcId,
                        bnpcNameId: bnpcNameId,
                        x: x, y: y, z: z, heading: h
                    )
                }
            }
        default:
            break
        }
    }

    private func triggerMatches(_ trig: CompiledTrigger, code: String, fields: [String], rawLine: String) -> Bool {
        guard checkCommonIDs(
            code: code, fields: fields, rawLine: rawLine,
            nonPlayerSourceOnly: trig.nonPlayerSourceOnly,
            abilityIds: trig.abilityIds, effectIds: trig.effectIds,
            headmarkerIds: trig.headmarkerIds, tetherIds: trig.tetherIds,
            regex: trig.regex
        ) else { return false }

        if trig.targetSelfOnly {
            let (tidIdx, tnameIdx): (Int, Int)
            switch code {
            case "20", "21", "22": (tidIdx, tnameIdx) = (6, 7)
            case "26", "30": (tidIdx, tnameIdx) = (7, 8)
            case "27": (tidIdx, tnameIdx) = (2, 3)
            case "35": (tidIdx, tnameIdx) = (4, 5)
            default: (tidIdx, tnameIdx) = (6, 7)
            }
            let idMatch = primaryPlayerId != nil && fields.count > tidIdx && fields[tidIdx] == primaryPlayerId
            let nameMatch = primaryPlayerName != nil && fields.count > tnameIdx && fields[tnameIdx] == primaryPlayerName
            if !idMatch && !nameMatch { return false }
        }
        return true
    }

    private func jsTriggerPreFilterMatches(_ trig: CompiledJSTrigger, code: String, fields: [String], rawLine: String) -> Bool {
        checkCommonIDs(
            code: code, fields: fields, rawLine: rawLine,
            nonPlayerSourceOnly: trig.nonPlayerSourceOnly,
            abilityIds: trig.abilityIds, effectIds: trig.effectIds,
            headmarkerIds: trig.headmarkerIds, tetherIds: trig.tetherIds,
            regex: trig.regex
        )
    }

    private func timelineEntryMatches(_ entry: CompiledTimelineEntry, code: String, fields: [String], rawLine: String) -> Bool {
        if let syncType = entry.syncLineType {
            guard syncType == code || (syncType == "21" && code == "22") else { return false }
            // Never allow an unconstrained syncLineType to match every line of that code
            if entry.syncIds.isEmpty && entry.syncParam1 == nil {
                return false
            }
            if !entry.syncIds.isEmpty {
                let idIdx: Int
                switch syncType {
                case "33", "41": idIdx = 3
                case "26": idIdx = 2
                case "27": idIdx = 6
                default: idIdx = 4
                }
                guard fields.count > idIdx, entry.syncIds.contains(fields[idIdx].uppercased()) else { return false }
            }
            if let p1 = entry.syncParam1 {
                let p1Idx = (syncType == "33") ? 4 : 5
                guard fields.count > p1Idx else { return false }
                let actual = fields[p1Idx].uppercased().drop(while: { $0 == "0" })
                let expected = p1.drop(while: { $0 == "0" })
                guard actual == expected else { return false }
            }
            return true
        }
        if let re = entry.syncRegex {
            let range = NSRange(rawLine.startIndex..., in: rawLine)
            return re.firstMatch(in: rawLine, range: range) != nil
        }
        return false
    }

    private func collectUpcomingBars(_ timeline: [CompiledTimelineEntry], elapsed: Double) -> [HudTimelineBar] {
        var bars: [HudTimelineBar] = []
        bars.reserveCapacity(6)
        for e in timeline {
            if e.isHidden { continue }
            let rem = e.time - elapsed
            if rem >= -0.5 && rem <= 35.0 {
                bars.append(HudTimelineBar(label: e.label, targetTime: e.time, duration: e.duration ?? 6.0))
                if bars.count >= 6 { break }
            }
        }
        return bars
    }

    // MARK: - Deep Dungeon / Field Ops Unengaged Mob Alert Guard

    private static func isPlayerActorId(_ id: String) -> Bool {
        id.count == 8 && id.hasPrefix("10")
    }

    private static func isNpcActorId(_ id: String) -> Bool {
        id.count == 8 && id.hasPrefix("40")
    }

    static func detectOpenMobZone(zoneId: Int, zoneName: String) -> Bool {
        let ddRanges = [(561...570), (593...602), (770...775), (782...785), (1099...1108), (1281...1290)]
        if ddRanges.contains(where: { $0.contains(zoneId) }) { return true }
        let fieldOps: Set<Int> = [732, 763, 795, 827, 920, 975, 1252, 1278]
        if fieldOps.contains(zoneId) { return true }
        let low = zoneName.lowercased()
        return low.contains("palace of the dead")
            || low.contains("heaven-on-high")
            || low.contains("eureka orthos")
            || low.contains("pilgrim's traverse")
            || low.contains("eureka ")
            || low.contains("bozjan")
            || low.contains("zadnor")
            || low.contains("occult crescent")
            || low.contains("south horn")
            || low.contains("north horn")
    }

    private func updateEnemyEngagement(code: String, fields: [String]) {
        switch code {
        case "20", "21", "22":
            guard fields.count > 6 else { return }
            let src = fields[2]
            let tgt = fields[6]
            if Self.isPlayerActorId(src) && Self.isNpcActorId(tgt) {
                engagedEnemyIds.insert(tgt)
            } else if Self.isNpcActorId(src) && Self.isPlayerActorId(tgt) {
                engagedEnemyIds.insert(src)
            }
        case "26":
            guard fields.count > 7 else { return }
            let src = fields[5]
            let tgt = fields[7]
            if Self.isPlayerActorId(src) && Self.isNpcActorId(tgt) {
                engagedEnemyIds.insert(tgt)
            } else if Self.isNpcActorId(src) && Self.isPlayerActorId(tgt) {
                engagedEnemyIds.insert(src)
            }
        case "35":
            guard fields.count > 4 else { return }
            let src = fields[2]
            let tgt = fields[4]
            if Self.isPlayerActorId(src) && Self.isNpcActorId(tgt) {
                engagedEnemyIds.insert(tgt)
            } else if Self.isNpcActorId(src) && Self.isPlayerActorId(tgt) {
                engagedEnemyIds.insert(src)
            }
        case "04", "25":
            if fields.count > 2 {
                engagedEnemyIds.remove(fields[2])
            }
        default:
            break
        }
    }

    private func shouldSuppressUnengagedMobLine(code: String, fields: [String]) -> Bool {
        switch code {
        case "20", "21", "22":
            guard fields.count > 6 else { return false }
            let src = fields[2]
            let tgt = fields[6]
            guard Self.isNpcActorId(src) else { return false }
            if Self.isPlayerActorId(tgt) { return false }
            return !engagedEnemyIds.contains(src)
        case "26":
            guard fields.count > 7 else { return false }
            let src = fields[5]
            let tgt = fields[7]
            guard Self.isNpcActorId(src) else { return false }
            if Self.isPlayerActorId(tgt) { return false }
            return !engagedEnemyIds.contains(src)
        default:
            return false
        }
    }
}
