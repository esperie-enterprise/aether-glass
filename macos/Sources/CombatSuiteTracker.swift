import Foundation

// MARK: - Priority 1: Boss Castbar Model

struct ActiveBossCast: Sendable {
    let sourceId: String
    let sourceName: String
    let abilityId: String
    let abilityName: String
    let startedAt: Date
    let duration: Double
    let badgeText: String       // e.g. "INTERRUPT!", "TANKBUSTER", "RAIDWIDE", "GAZE", "CLEAVE", ""
    let isInterruptible: Bool

    var expiresAt: Date { startedAt.addingTimeInterval(duration) }
}

// MARK: - Priority 2: Party Mitigation & 2-Min Raid Buff Sync Models

enum TrackedSkillCategory: String, Sendable {
    case raidBuff
    case partyMit
}

enum MitDamageKind: String, Sendable {
    case all
    case magic
    case physical
}

struct TrackedSkillSpec: Sendable {
    let abilityId: String
    let shortName: String
    let job: String
    let category: TrackedSkillCategory
    let duration: Double
    let cooldown: Double
    let reductionPct: Int
    let mitKind: MitDamageKind
}

struct ActiveCooldownEntry: Sendable, Identifiable {
    let id: String          // "\(casterName):\(spec.abilityId)"
    let casterName: String
    let spec: TrackedSkillSpec
    let usedAt: Date
    let expiresAt: Date
    let readyAt: Date
}

// MARK: - Priority 3: Death Recap ("What-If Mitigation") & Oopsy Lite Models

enum IncomingDamageType: String, Sendable {
    case physical = "Phys"
    case magic = "Magic"
    case darkness = "Dark"
    case unknown = "Dmg"
}

struct IncomingHitRecord: Sendable {
    let timestamp: Date
    let sourceName: String
    let abilityName: String
    let damage: Int
    let damageType: IncomingDamageType
    let hpBefore: Int
    let maxHP: Int
    let activeMits: [String]
}

struct DeathRecapEntry: Sendable, Identifiable {
    let id: UUID
    let timestamp: Date
    let victimName: String
    let fatalSource: String
    let fatalAbility: String
    let fatalDamage: Int
    let damageType: IncomingDamageType
    let hpBefore: Int
    let maxHP: Int
    let overkill: Int
    let activeMits: [String]
    let missingRoleMits: [String]
    let whatIfVerdict: String
    let recentHits: [IncomingHitRecord]
}

struct PlayerOopsyStats: Sendable {
    let playerName: String
    var vulnUps: Int = 0
    var damageDowns: Int = 0
    var deaths: Int = 0
    var interrupts: Int = 0
}

// MARK: - Priority 4: Esuna & Rez Triage Models

struct ActiveRaiseEntry: Sendable {
    let casterName: String
    let targetName: String
    let startedAt: Date
    let duration: Double
    var expiresAt: Date { startedAt.addingTimeInterval(duration) }
}

struct ActiveEsunaEntry: Sendable {
    let key: String
    let targetId: String
    let targetName: String
    let debuffName: String
    let effectId: String
    let expiresAt: Date
}

struct RaidSuiteSnapshot: Sendable {
    let raidBuffs: [ActiveCooldownEntry]
    let partyMits: [ActiveCooldownEntry]
    let deadPlayers: [String]
    let activeRaises: [ActiveRaiseEntry]
    let esunaDebuffs: [ActiveEsunaEntry]
}

// MARK: - Combat Suite Engine

/// Unified zero-hook combat intelligence engine powering:
/// - Priority 1: Boss Castbar + Interrupt / Damage-Type Badge
/// - Priority 2: Party Mitigation & 2-Minute Raid Buff Sync
/// - Priority 3: Death Recap ("What-If Mitigation") + Oopsy Lite Mistake Tracker
/// - Priority 4: Role/Stance Watchdog + Esuna & Rez Triage
@MainActor
final class CombatSuiteTracker {
    // MARK: Callbacks
    var onBossCastChanged: ((ActiveBossCast?) -> Void)?
    var onRaidSuiteUpdated: ((RaidSuiteSnapshot) -> Void)?
    var onWatchdogAlert: ((HudAlertPayload) -> Void)?
    var onDeathRecorded: ((DeathRecapEntry) -> Void)?
    var onRecapOrOopsyChanged: (() -> Void)?

    /// Optional hook supplied by `NativeEngine` to inspect active zone IR hints for a boss cast.
    var classifyAbilityHint: ((_ abilityId: String, _ abilityName: String) -> (badge: String, interruptible: Bool)?)?

    // MARK: Configuration Toggles
    var bossCastbarEnabled: Bool = true
    var raidSuiteEnabled: Bool = true
    var stanceWatchdogEnabled: Bool = true
    var esunaTTSHintEnabled: Bool = true

    // MARK: Primary Player Context
    private var primaryPlayerId: String = ""
    private var primaryPlayerName: String = ""
    private var primaryPlayerJob: String = "ADV"
    private var primaryPlayerRole: String = "dps"
    private var inCombat: Bool = false
    private var isOpenMobZone: Bool = false
    private var engagedEnemyIds: Set<String> = []

    // MARK: State
    private(set) var activeBossCast: ActiveBossCast?
    private var activeCooldowns: [String: ActiveCooldownEntry] = [:]
    private var recentSkillDedup: [String: Date] = [:]

    // Active mitigations for Death Recap What-If math
    // Key = statusId, value = (label, reductionPct, mitKind, expiresAt)
    private var activeEnemyDebuffs: [String: (label: String, pct: Int, kind: MitDamageKind, expiresAt: Date)] = [:]
    private var activePartyMitBuffs: [String: (label: String, pct: Int, kind: MitDamageKind, expiresAt: Date)] = [:]

    // 15-second incoming hit ring buffer per playerId
    private var hitBuffers: [String: [IncomingHitRecord]] = [:]
    private(set) var deathRecaps: [DeathRecapEntry] = []
    private(set) var oopsyByPlayer: [String: PlayerOopsyStats] = [:]

    // Stance / Partner Watchdog
    private var hasTankStance: Bool = false
    private var hasKardia: Bool = false
    private var hasClosedPosition: Bool = false
    private var warnedMissingStanceThisPull: Bool = false
    private var partyTankIds: Set<String> = []
    private var partyNonTankIds: Set<String> = []
    private var tanksWithStance: Set<String> = []

    // Esuna & Rez Triage
    private var deadPlayers: [String: String] = [:]       // playerId -> name
    private var activeRaises: [String: ActiveRaiseEntry] = [:] // casterId -> raise
    private var activeEsuna: [String: ActiveEsunaEntry] = [:]  // "\(targetId):\(effectId)" -> entry
    private var esunaTTSCooldown: [String: Date] = [:]

    // MARK: Verified Dawntrail 7.x Static Tables

    private static let trackedSkills: [String: TrackedSkillSpec] = {
        let list: [TrackedSkillSpec] = [
            // 2-Minute Raid Buffs
            TrackedSkillSpec(abilityId: "DE5",  shortName: "Litany",     job: "DRG", category: .raidBuff, duration: 20, cooldown: 120, reductionPct: 0, mitKind: .all),
            TrackedSkillSpec(abilityId: "1CE4", shortName: "Brotherhood",job: "MNK", category: .raidBuff, duration: 20, cooldown: 120, reductionPct: 0, mitKind: .all),
            TrackedSkillSpec(abilityId: "905D", shortName: "Dokumori",   job: "NIN", category: .raidBuff, duration: 20, cooldown: 120, reductionPct: 0, mitKind: .all),
            TrackedSkillSpec(abilityId: "8C8",  shortName: "Mug",        job: "NIN", category: .raidBuff, duration: 20, cooldown: 120, reductionPct: 0, mitKind: .all),
            TrackedSkillSpec(abilityId: "5F55", shortName: "Arcane",     job: "RPR", category: .raidBuff, duration: 20, cooldown: 120, reductionPct: 0, mitKind: .all),
            TrackedSkillSpec(abilityId: "76",   shortName: "B.Voice",    job: "BRD", category: .raidBuff, duration: 20, cooldown: 120, reductionPct: 0, mitKind: .all),
            TrackedSkillSpec(abilityId: "64B9", shortName: "Radiant",    job: "BRD", category: .raidBuff, duration: 20, cooldown: 110, reductionPct: 0, mitKind: .all),
            TrackedSkillSpec(abilityId: "3E84", shortName: "TechStep",   job: "DNC", category: .raidBuff, duration: 20, cooldown: 120, reductionPct: 0, mitKind: .all),
            TrackedSkillSpec(abilityId: "3F44", shortName: "TechStep",   job: "DNC", category: .raidBuff, duration: 20, cooldown: 120, reductionPct: 0, mitKind: .all),
            TrackedSkillSpec(abilityId: "64C9", shortName: "Searing",    job: "SMN", category: .raidBuff, duration: 20, cooldown: 120, reductionPct: 0, mitKind: .all),
            TrackedSkillSpec(abilityId: "1D60", shortName: "Embolden",   job: "RDM", category: .raidBuff, duration: 20, cooldown: 120, reductionPct: 0, mitKind: .all),
            TrackedSkillSpec(abilityId: "8773", shortName: "StarryMuse", job: "PCT", category: .raidBuff, duration: 20, cooldown: 120, reductionPct: 0, mitKind: .all),
            TrackedSkillSpec(abilityId: "40A8", shortName: "Divination", job: "AST", category: .raidBuff, duration: 20, cooldown: 120, reductionPct: 0, mitKind: .all),
            TrackedSkillSpec(abilityId: "1D0C", shortName: "Chain",      job: "SCH", category: .raidBuff, duration: 20, cooldown: 120, reductionPct: 0, mitKind: .all),

            // Role & Party Mitigations
            TrackedSkillSpec(abilityId: "1D6F", shortName: "Reprisal",   job: "TNK", category: .partyMit, duration: 15, cooldown: 60,  reductionPct: 10, mitKind: .all),
            TrackedSkillSpec(abilityId: "1D7D", shortName: "Feint",      job: "MEL", category: .partyMit, duration: 15, cooldown: 90,  reductionPct: 10, mitKind: .physical),
            TrackedSkillSpec(abilityId: "1D88", shortName: "Addle",      job: "CST", category: .partyMit, duration: 15, cooldown: 90,  reductionPct: 10, mitKind: .magic),
            TrackedSkillSpec(abilityId: "DD4",  shortName: "Veil",       job: "PLD", category: .partyMit, duration: 30, cooldown: 90,  reductionPct: 10, mitKind: .all),
            TrackedSkillSpec(abilityId: "1CD9", shortName: "Passage",    job: "PLD", category: .partyMit, duration: 10, cooldown: 120, reductionPct: 15, mitKind: .all),
            TrackedSkillSpec(abilityId: "1CDC", shortName: "Shake",      job: "WAR", category: .partyMit, duration: 30, cooldown: 90,  reductionPct: 10, mitKind: .all),
            TrackedSkillSpec(abilityId: "4057", shortName: "Missionary", job: "DRK", category: .partyMit, duration: 15, cooldown: 90,  reductionPct: 10, mitKind: .magic),
            TrackedSkillSpec(abilityId: "3F20", shortName: "HoL",        job: "GNB", category: .partyMit, duration: 15, cooldown: 90,  reductionPct: 10, mitKind: .magic),
            TrackedSkillSpec(abilityId: "4098", shortName: "Temperance", job: "WHM", category: .partyMit, duration: 20, cooldown: 120, reductionPct: 10, mitKind: .all),
            TrackedSkillSpec(abilityId: "6506", shortName: "Liturgy",    job: "WHM", category: .partyMit, duration: 20, cooldown: 180, reductionPct: 10, mitKind: .all),
            TrackedSkillSpec(abilityId: "BC",   shortName: "Soil",       job: "SCH", category: .partyMit, duration: 15, cooldown: 30,  reductionPct: 10, mitKind: .all),
            TrackedSkillSpec(abilityId: "650C", shortName: "Expedient",  job: "SCH", category: .partyMit, duration: 20, cooldown: 120, reductionPct: 10, mitKind: .all),
            TrackedSkillSpec(abilityId: "E01",  shortName: "Spreadlo",   job: "SCH", category: .partyMit, duration: 30, cooldown: 90,  reductionPct: 10, mitKind: .all),
            TrackedSkillSpec(abilityId: "E1D",  shortName: "CU",         job: "AST", category: .partyMit, duration: 15, cooldown: 60,  reductionPct: 10, mitKind: .all),
            TrackedSkillSpec(abilityId: "40AF", shortName: "Neutral",    job: "AST", category: .partyMit, duration: 20, cooldown: 120, reductionPct: 10, mitKind: .all),
            TrackedSkillSpec(abilityId: "90A7", shortName: "SunSign",    job: "AST", category: .partyMit, duration: 15, cooldown: 120, reductionPct: 10, mitKind: .all),
            TrackedSkillSpec(abilityId: "5EEA", shortName: "Kerachole",  job: "SGE", category: .partyMit, duration: 15, cooldown: 30,  reductionPct: 10, mitKind: .all),
            TrackedSkillSpec(abilityId: "5EF6", shortName: "Holos",      job: "SGE", category: .partyMit, duration: 20, cooldown: 120, reductionPct: 10, mitKind: .all),
            TrackedSkillSpec(abilityId: "5EF7", shortName: "Panhaima",   job: "SGE", category: .partyMit, duration: 15, cooldown: 120, reductionPct: 10, mitKind: .all),
            TrackedSkillSpec(abilityId: "90AB", shortName: "Philosophia",job: "SGE", category: .partyMit, duration: 20, cooldown: 180, reductionPct: 10, mitKind: .all),
            TrackedSkillSpec(abilityId: "1CED", shortName: "Troubadour", job: "BRD", category: .partyMit, duration: 15, cooldown: 90,  reductionPct: 15, mitKind: .all),
            TrackedSkillSpec(abilityId: "41F9", shortName: "Tactician",  job: "MCH", category: .partyMit, duration: 15, cooldown: 90,  reductionPct: 15, mitKind: .all),
            TrackedSkillSpec(abilityId: "3E8C", shortName: "Samba",      job: "DNC", category: .partyMit, duration: 15, cooldown: 90,  reductionPct: 15, mitKind: .all),
            TrackedSkillSpec(abilityId: "6501", shortName: "MagickBar",  job: "RDM", category: .partyMit, duration: 10, cooldown: 120, reductionPct: 10, mitKind: .magic),
        ]
        var map: [String: TrackedSkillSpec] = [:]
        for s in list { map[s.abilityId] = s }
        return map
    }()

    private static let raiseAbilityIds: Set<String> = [
        "7D", "AD", "E13", "5EDF", "1D63", "478D",
    ]

    private static let interruptAbilityIds: Set<String> = [
        "1D72", // Interject
        "1D7F", // Head Graze
    ]

    private static let tankStanceEffects: Set<String> = ["4F", "5B", "2E7", "729"]
    private static let kardiaEffects: Set<String> = ["A2C", "A2D"]
    private static let closedPositionEffects: Set<String> = ["71F", "720"]
    private static let raiseEffects: Set<String> = ["94", "1A2"]

    /// Enemy debuff mitigations (on boss)
    private static let enemyMitEffects: [String: (String, Int, MitDamageKind)] = [
        "4A9": ("Reprisal", 10, .all),
        "835": ("Reprisal", 10, .all),
        "4AB": ("Feint", 10, .physical),
        "889": ("Feint", 10, .physical),
        "4B3": ("Addle", 10, .magic),
        "7C4": ("Addle", 10, .magic),
    ]

    /// Party-wide defensive buffs (on players)
    private static let partyMitEffects: [String: (String, Int, MitDamageKind)] = [
        "72F": ("Heart of Light", 10, .magic),
        "766": ("Dark Missionary", 10, .magic),
        "A3A": ("Kerachole", 10, .all),
        "BBB": ("Holos", 10, .all),
        "750": ("Temperance", 10, .all),
        "751": ("Temperance", 10, .all),
        "12A": ("Sacred Soil", 10, .all),
        "12B": ("Sacred Soil", 10, .all),
        "A4D": ("Sacred Soil", 10, .all),
        "A4E": ("Sacred Soil", 10, .all),
        "78E": ("Troubadour", 15, .all),
        "79F": ("Tactician", 15, .all),
        "722": ("Shield Samba", 15, .all),
        "A93": ("Magick Barrier", 10, .magic),
        "A97": ("Expedient", 10, .all),
        "F38": ("Sun Sign", 10, .all),
    ]

    /// Verified `CanDispel=true` cleansable debuff Status IDs from XIVAPI v2
    private static let cleansableDebuffIds: Set<String> = [
        // Doom & Throttle
        "38E", "D24", "11CE", "11F2", "1440", "1441", "2BC",
        // Paralysis, Silence, Pacification, Blind, Heavy
        "11", "1E2", "D87", "1506", "7", "543", "6", "26C", "F", "23B", "DA6", "1505",
        "E", "453", "540", "833", "86E", "C5F",
        // Bleeding, Poison, Burns, Frostbite, Electrocution, Deep Freeze
        "111", "432", "6B2", "980", "A4C", "F7E", "1542", "157D",
        "12", "22F", "230", "838", "1414", "1415", "1531", "155D",
        "10B", "629", "EF2", "1577", "10C", "157C", "10F", "EC3", "11E9", "157A", "C93",
    ]

    // MARK: Lifecycle

    func updatePrimaryPlayer(id: String, name: String, job: String, role: String) {
        if !id.isEmpty { primaryPlayerId = id.uppercased() }
        if !name.isEmpty { primaryPlayerName = name }
        if !job.isEmpty && job != "ADV" {
            if job != primaryPlayerJob {
                // Job switched: reset stance tracking so we check cleanly on next pull
                hasTankStance = false
                hasKardia = false
                hasClosedPosition = false
                if !primaryPlayerId.isEmpty {
                    tanksWithStance.remove(primaryPlayerId)
                }
            }
            primaryPlayerJob = job
        }
        if !role.isEmpty { primaryPlayerRole = role }
    }

    func updateParty(_ members: [PartyMemberInfo]) {
        var tanks: Set<String> = []
        var nonTanks: Set<String> = []
        for m in members {
            let uid = m.id.uppercased()
            guard !uid.isEmpty else { continue }
            if m.role == "tank" {
                tanks.insert(uid)
            } else {
                nonTanks.insert(uid)
            }
        }
        if !primaryPlayerId.isEmpty {
            if primaryPlayerRole == "tank" {
                tanks.insert(primaryPlayerId)
            } else {
                nonTanks.insert(primaryPlayerId)
            }
        }
        partyTankIds = tanks
        partyNonTankIds = nonTanks
    }

    private static func normalizeHexId(_ raw: String) -> String {
        let trimmed = raw.trimmingCharacters(in: .whitespacesAndNewlines).uppercased()
        let stripped = trimmed.drop(while: { $0 == "0" })
        return stripped.isEmpty ? "0" : String(stripped)
    }

    func updateZone(isOpenMobZone: Bool) {
        self.isOpenMobZone = isOpenMobZone
    }

    func resetForZoneChange() {
        activeBossCast = nil
        engagedEnemyIds.removeAll()
        activeCooldowns.removeAll()
        recentSkillDedup.removeAll()
        activeEnemyDebuffs.removeAll()
        activePartyMitBuffs.removeAll()
        hitBuffers.removeAll()
        deadPlayers.removeAll()
        activeRaises.removeAll()
        activeEsuna.removeAll()
        tanksWithStance.removeAll()
        if hasTankStance && !primaryPlayerId.isEmpty {
            tanksWithStance.insert(primaryPlayerId)
        }
        warnedMissingStanceThisPull = false
        inCombat = false
        onBossCastChanged?(nil)
        emitRaidSuiteSnapshot()
    }

    func resetForWipe() {
        activeBossCast = nil
        engagedEnemyIds.removeAll()
        activeCooldowns.removeAll()
        activeEnemyDebuffs.removeAll()
        activePartyMitBuffs.removeAll()
        deadPlayers.removeAll()
        activeRaises.removeAll()
        activeEsuna.removeAll()
        tanksWithStance.removeAll()
        if hasTankStance && !primaryPlayerId.isEmpty {
            tanksWithStance.insert(primaryPlayerId)
        }
        warnedMissingStanceThisPull = false
        inCombat = false
        onBossCastChanged?(nil)
        emitRaidSuiteSnapshot()
    }

    func clearHistory() {
        deathRecaps.removeAll()
        oopsyByPlayer.removeAll()
        onRecapOrOopsyChanged?()
    }

    // MARK: ACT Log Line Ingestion

    func processLogFields(_ fields: [String], now: Date = Date()) {
        guard let code = fields.first else { return }

        switch code {
        case "260":
            // InCombat (`260|ts|inACTCombat|inGameCombat|...`)
            let nowInCombat = (fields.count > 2 && fields[2] == "1") || (fields.count > 3 && fields[3] == "1")
            if nowInCombat && !inCombat {
                inCombat = true
                warnedMissingStanceThisPull = false
                checkStanceWatchdog()
            } else if !nowInCombat && inCombat {
                inCombat = false
                engagedEnemyIds.removeAll()
                activeBossCast = nil
                onBossCastChanged?(nil)
            }

        case "20":
            // StartsUsing (`20|ts|sourceId|source|abilityId|ability|targetId|target|castTime`)
            guard fields.count > 8 else { return }
            let srcId = fields[2]
            let srcName = fields[3]
            let aid = fields[4].uppercased()
            let abilityName = fields[5]
            let tgtId = fields[6]
            let targetName = fields[7]
            let castTime = Double(fields[8]) ?? 0.0

            if isPlayerId(srcId) {
                if tgtId.count == 8 && tgtId.hasPrefix("40") {
                    engagedEnemyIds.insert(tgtId)
                }
                // Live Raise cast tracking!
                if Self.raiseAbilityIds.contains(aid), !targetName.isEmpty {
                    let raise = ActiveRaiseEntry(
                        casterName: shortName(srcName),
                        targetName: shortName(targetName),
                        startedAt: now,
                        duration: max(castTime, 1.5)
                    )
                    activeRaises[srcId] = raise
                    emitRaidSuiteSnapshot(now: now)
                }
            } else if bossCastbarEnabled, castTime >= 1.5, !abilityName.isEmpty, !abilityName.hasPrefix("unknown_") {
                if isPlayerId(tgtId) {
                    engagedEnemyIds.insert(srcId)
                } else if !inCombat || (isOpenMobZone && !engagedEnemyIds.contains(srcId)) {
                    // Suppress ambient/roaming unengaged mob casts (e.g. Deep Dungeon Smoldering Scales)
                    return
                }
                // Boss / NPC castbar!
                let (badge, isInt) = classifyBossCast(abilityId: aid, abilityName: abilityName)
                let cast = ActiveBossCast(
                    sourceId: srcId,
                    sourceName: srcName,
                    abilityId: aid,
                    abilityName: abilityName,
                    startedAt: now,
                    duration: castTime,
                    badgeText: badge,
                    isInterruptible: isInt
                )
                activeBossCast = cast
                onBossCastChanged?(cast)
            }

        case "23":
            // CancelAction (`23|ts|sourceId|source|abilityId|ability|reason`)
            guard fields.count > 2 else { return }
            let srcId = fields[2]
            if activeBossCast?.sourceId == srcId {
                activeBossCast = nil
                onBossCastChanged?(nil)
            }
            if activeRaises.removeValue(forKey: srcId) != nil {
                emitRaidSuiteSnapshot(now: now)
            }

        case "21", "22":
            // Ability / AOEAbility (`21|ts|srcId|src|aid|ability|tgtId|tgt|flags|damage|...|24:tgtHP|25:tgtMaxHP`)
            guard fields.count > 7 else { return }
            let srcId = fields[2].uppercased()
            let srcName = fields[3]
            let aid = Self.normalizeHexId(fields[4])
            let abilityName = fields[5]
            let tgtId = fields[6].uppercased()
            let tgtName = fields[7]

            if isPlayerId(srcId) {
                if tgtId.count == 8 && tgtId.hasPrefix("40") {
                    engagedEnemyIds.insert(tgtId)
                }
                handlePlayerAbility(srcId: srcId, srcName: srcName, aid: aid, tgtId: tgtId, tgtName: tgtName, now: now)
            } else {
                if isPlayerId(tgtId) {
                    engagedEnemyIds.insert(srcId)
                    // In 2+ tank parties, if NO tank has stance on AND an enemy auto-attacks a non-tank party member, alert!
                    if inCombat && primaryPlayerRole == "tank" && partyTankIds.count >= 2 && !hasTankStance && tanksWithStance.isEmpty && !warnedMissingStanceThisPull {
                        let isAuto = (code == "21") && (abilityName.lowercased() == "attack" || abilityName.lowercased() == "shot")
                        if isAuto && partyNonTankIds.contains(tgtId) {
                            triggerNoTankStanceAlert(text: "No Tank Stance ON!")
                        }
                    }
                }
                // Clear matching boss castbar on completion
                if activeBossCast?.sourceId == srcId && activeBossCast?.abilityId == aid {
                    activeBossCast = nil
                    onBossCastChanged?(nil)
                }
                // Record incoming enemy hit for Death Recap ring buffer
                if isPlayerId(tgtId) {
                    recordIncomingHit(fields: fields, srcName: srcName, abilityName: abilityName, tgtId: tgtId, now: now)
                }
            }

        case "25":
            // WasDefeated (`25|ts|targetId|target|sourceId|source`)
            guard fields.count > 3 else { return }
            let tgtId = fields[2]
            let tgtName = fields[3]
            if activeBossCast?.sourceId == tgtId {
                activeBossCast = nil
                onBossCastChanged?(nil)
            }
            engagedEnemyIds.remove(tgtId)
            if isPlayerId(tgtId) {
                handlePlayerDeath(targetId: tgtId, targetName: tgtName, now: now)
            }

        case "26":
            // GainsEffect (`26|ts|effectId|effect|dur|srcId|src|tgtId|tgt|count`)
            guard fields.count > 8 else { return }
            let efId = Self.normalizeHexId(fields[2])
            let efName = fields[3]
            let dur = Double(fields[4]) ?? 15.0
            let tgtId = fields[7].uppercased()
            let tgtName = fields[8]
            handleGainsEffect(efId: efId, efName: efName, duration: dur, tgtId: tgtId, tgtName: tgtName, now: now)

        case "30":
            // LosesEffect (`30|ts|effectId|effect|dur|srcId|src|tgtId|tgt|count`)
            guard fields.count > 7 else { return }
            let efId = Self.normalizeHexId(fields[2])
            let tgtId = fields[7].uppercased()
            handleLosesEffect(efId: efId, tgtId: tgtId, now: now)

        case "33":
            // ActorControl: wipe (`40000005` / `40000010`)
            if fields.count > 3 && (fields[3] == "40000005" || fields[3] == "40000010") {
                resetForWipe()
            }

        default:
            break
        }
    }

    // MARK: Handlers

    private func handlePlayerAbility(srcId: String, srcName: String, aid: String, tgtId: String, tgtName: String, now: Date) {
        // 1. Tracked 2-Min Raid Buffs & Party Mitigations
        if let spec = Self.trackedSkills[aid] {
            let dedupKey = "\(srcId):\(aid)"
            if let last = recentSkillDedup[dedupKey], now.timeIntervalSince(last) < 1.5 {
                return
            }
            recentSkillDedup[dedupKey] = now
            let entryId = "\(shortName(srcName)):\(aid)"
            activeCooldowns[entryId] = ActiveCooldownEntry(
                id: entryId,
                casterName: shortName(srcName),
                spec: spec,
                usedAt: now,
                expiresAt: now.addingTimeInterval(spec.duration),
                readyAt: now.addingTimeInterval(spec.cooldown)
            )
            emitRaidSuiteSnapshot(now: now)
        }

        // 2. Interrupt credit (Oopsy Lite)
        if Self.interruptAbilityIds.contains(aid) {
            let key = shortName(srcName)
            var s = oopsyByPlayer[key] ?? PlayerOopsyStats(playerName: key)
            s.interrupts += 1
            oopsyByPlayer[key] = s
            onRecapOrOopsyChanged?()
        }

        // 3. Raise completion
        if Self.raiseAbilityIds.contains(aid) {
            activeRaises.removeValue(forKey: srcId)
            if isPlayerId(tgtId) {
                deadPlayers.removeValue(forKey: tgtId)
            }
            emitRaidSuiteSnapshot(now: now)
        }

        // 4. Esuna completion
        if aid == "1D90", isPlayerId(tgtId) {
            let prefix = "\(tgtId):"
            let had = activeEsuna.keys.contains { $0.hasPrefix(prefix) }
            if had {
                for k in activeEsuna.keys where k.hasPrefix(prefix) {
                    activeEsuna.removeValue(forKey: k)
                }
                emitRaidSuiteSnapshot(now: now)
            }
        }

        // 5. Stance / Partner direct activation (track ALL party tanks, not just self!)
        if ["1C", "30", "E2D", "3F0E"].contains(aid) {
            tanksWithStance.insert(srcId)
            if srcId == primaryPlayerId || (!primaryPlayerName.isEmpty && srcName == primaryPlayerName) {
                hasTankStance = true
            }
        }
        if srcId == primaryPlayerId || (!primaryPlayerName.isEmpty && srcName == primaryPlayerName) {
            if aid == "5EDD" { hasKardia = true }
            if aid == "3E86" { hasClosedPosition = true }
        }
    }

    private func handleGainsEffect(efId: String, efName: String, duration: Double, tgtId: String, tgtName: String, now: Date) {
        let exp = now.addingTimeInterval(max(duration, 3.0))

        // 1. Track active mitigations (enemy debuffs + party defensive buffs) for Death Recap
        if let info = Self.enemyMitEffects[efId] {
            activeEnemyDebuffs[efId] = (info.0, info.1, info.2, exp)
        }
        if let info = Self.partyMitEffects[efId] {
            activePartyMitBuffs[efId] = (info.0, info.1, info.2, exp)
        }

        // 2. Stance & Partner Watchdog state (track ALL party tanks!)
        if Self.tankStanceEffects.contains(efId) && isPlayerId(tgtId) {
            tanksWithStance.insert(tgtId)
        }
        let isPrimary = (tgtId == primaryPlayerId) || (!primaryPlayerName.isEmpty && tgtName == primaryPlayerName)
        if isPrimary {
            if Self.tankStanceEffects.contains(efId) { hasTankStance = true }
            if Self.kardiaEffects.contains(efId) { hasKardia = true }
            if Self.closedPositionEffects.contains(efId) { hasClosedPosition = true }
        }

        // 3. Raise / Transcendent -> remove from dead triage list & clear in-flight raises for this target
        if Self.raiseEffects.contains(efId), isPlayerId(tgtId) {
            let short = shortName(tgtName)
            var changed = deadPlayers.removeValue(forKey: tgtId) != nil
            let matchingCasters = activeRaises.filter { $0.value.targetName == short }.map(\.key)
            for casterId in matchingCasters {
                activeRaises.removeValue(forKey: casterId)
                changed = true
            }
            if changed {
                emitRaidSuiteSnapshot(now: now)
            }
        }

        // 4. Oopsy Lite: Vulnerability Up & Damage Down
        if isPlayerId(tgtId) {
            let low = efName.lowercased()
            if low.contains("vulnerability up") {
                let key = shortName(tgtName)
                var s = oopsyByPlayer[key] ?? PlayerOopsyStats(playerName: key)
                s.vulnUps += 1
                oopsyByPlayer[key] = s
                onRecapOrOopsyChanged?()
            } else if low.contains("damage down") {
                let key = shortName(tgtName)
                var s = oopsyByPlayer[key] ?? PlayerOopsyStats(playerName: key)
                s.damageDowns += 1
                oopsyByPlayer[key] = s
                onRecapOrOopsyChanged?()
            }
        }

        // 5. Esuna-cleansable debuffs on party members
        if isPlayerId(tgtId), Self.cleansableDebuffIds.contains(efId), duration >= 3.0 {
            let key = "\(tgtId):\(efId)"
            let short = shortName(tgtName)
            activeEsuna[key] = ActiveEsunaEntry(
                key: key,
                targetId: tgtId,
                targetName: short,
                debuffName: efName.isEmpty ? "Debuff" : efName,
                effectId: efId,
                expiresAt: now.addingTimeInterval(min(duration, 45.0))
            )
            emitRaidSuiteSnapshot(now: now)

            // Speak Esuna hint if local player is Healer or BRD (with 4s cooldown per player)
            if esunaTTSHintEnabled && (primaryPlayerRole == "healer" || primaryPlayerJob == "BRD") {
                if let last = esunaTTSCooldown[tgtId], now.timeIntervalSince(last) < 4.0 {
                    return
                }
                esunaTTSCooldown[tgtId] = now
                let firstName = short.split(separator: " ").first.map(String.init) ?? short
                onWatchdogAlert?(HudAlertPayload(
                    id: "aether-esuna-\(key)",
                    level: efName.lowercased().contains("doom") || efName.lowercased().contains("throttle") ? .alarm : .alert,
                    text: "Esuna \(firstName) (\(efName))",
                    tts: "Esuna \(firstName)",
                    ttlSeconds: 3.5,
                    delaySeconds: 0.0
                ))
            }
        }
    }

    private func handleLosesEffect(efId: String, tgtId: String, now: Date) {
        if Self.enemyMitEffects[efId] != nil {
            activeEnemyDebuffs.removeValue(forKey: efId)
        }
        if Self.partyMitEffects[efId] != nil {
            activePartyMitBuffs.removeValue(forKey: efId)
        }
        if Self.tankStanceEffects.contains(efId) {
            tanksWithStance.remove(tgtId)
        }
        if tgtId == primaryPlayerId {
            if Self.tankStanceEffects.contains(efId) { hasTankStance = false }
            if Self.kardiaEffects.contains(efId) { hasKardia = false }
            if Self.closedPositionEffects.contains(efId) { hasClosedPosition = false }
        }
        let key = "\(tgtId):\(efId)"
        if activeEsuna.removeValue(forKey: key) != nil {
            emitRaidSuiteSnapshot(now: now)
        }
    }

    private func recordIncomingHit(fields: [String], srcName: String, abilityName: String, tgtId: String, now: Date) {
        guard fields.count > 9 else { return }
        let flagsHex = fields[8]
        let dmgHex = fields[9]
        guard let (damage, dmgType) = Self.decodeACTDamage(flagsHex: flagsHex, damageHex: dmgHex), damage > 0 else {
            return
        }
        let hpBefore = (fields.count > 24 ? Int(fields[24]) : nil) ?? 0
        let maxHP = (fields.count > 25 ? Int(fields[25]) : nil) ?? 0

        // Snapshot active mitigations valid right now
        var mits: [String] = []
        for (_, v) in activeEnemyDebuffs where v.expiresAt > now { mits.append(v.label) }
        for (_, v) in activePartyMitBuffs where v.expiresAt > now { mits.append(v.label) }
        let uniqueMits = Array(Set(mits)).sorted()

        let rec = IncomingHitRecord(
            timestamp: now,
            sourceName: srcName,
            abilityName: abilityName,
            damage: damage,
            damageType: dmgType,
            hpBefore: hpBefore,
            maxHP: maxHP,
            activeMits: uniqueMits
        )
        var buf = hitBuffers[tgtId] ?? []
        buf.append(rec)
        let cutoff = now.addingTimeInterval(-15.0)
        buf.removeAll { $0.timestamp < cutoff }
        if buf.count > 16 { buf = Array(buf.suffix(16)) }
        hitBuffers[tgtId] = buf
    }

    private func handlePlayerDeath(targetId: String, targetName: String, now: Date) {
        let short = shortName(targetName)
        deadPlayers[targetId] = short
        // Clear any Esuna debuffs on the dead player
        for k in activeEsuna.keys where k.hasPrefix("\(targetId):") {
            activeEsuna.removeValue(forKey: k)
        }
        emitRaidSuiteSnapshot(now: now)

        // Oopsy death count
        var stats = oopsyByPlayer[short] ?? PlayerOopsyStats(playerName: short)
        stats.deaths += 1
        oopsyByPlayer[short] = stats

        // Build Death Recap + What-If Mitigation verdict
        let hits = (hitBuffers[targetId] ?? []).filter { now.timeIntervalSince($0.timestamp) <= 15.0 }
        let fatal = hits.last
        let fatalDamage = fatal?.damage ?? 0
        let hpBefore = fatal?.hpBefore ?? 0
        let maxHP = fatal?.maxHP ?? 0
        let overkill = max(0, fatalDamage - hpBefore)
        let activeMits = fatal?.activeMits ?? []
        let dmgType = fatal?.damageType ?? .unknown

        var missing: [String] = []
        if !activeMits.contains("Reprisal") { missing.append("Reprisal (10%)") }
        if dmgType == .magic && !activeMits.contains("Addle") { missing.append("Addle (10% mag)") }
        if dmgType == .physical && !activeMits.contains("Feint") { missing.append("Feint (10% phys)") }
        if !activeMits.contains(where: { ["Kerachole", "Sacred Soil", "Temperance", "Holos", "Troubadour", "Tactician", "Shield Samba"].contains($0) }) {
            missing.append("Party 10% Mit")
        }

        let verdict: String
        if fatalDamage == 0 {
            verdict = "Fatal mechanic / DoT / fall (no direct hit logged)"
        } else if overkill == 0 {
            verdict = "Died at exact lethal threshold — any heal or shield would have saved"
        } else {
            let tenPctSaved = Int(Double(fatalDamage) * 0.10)
            let twentyPctSaved = Int(Double(fatalDamage) * 0.19)
            if tenPctSaved > overkill, let firstMiss = missing.first {
                verdict = "What-If: \(firstMiss) would have saved by +\(Self.formatHP(tenPctSaved - overkill)) HP!"
            } else if twentyPctSaved > overkill && missing.count >= 2 {
                verdict = "What-If: 2 missing mits (\(missing.prefix(2).joined(separator: " + "))) would have saved by +\(Self.formatHP(twentyPctSaved - overkill)) HP!"
            } else if hpBefore > 0 && maxHP > hpBefore && (maxHP - hpBefore) > overkill {
                verdict = "What-If: Full HP (\(Self.formatHP(maxHP))) would have survived by +\(Self.formatHP((maxHP - hpBefore) - overkill)) HP"
            } else {
                verdict = "Overkill by \(Self.formatHP(overkill)) HP (unavoidable fail / missing invuln)"
            }
        }

        let entry = DeathRecapEntry(
            id: UUID(),
            timestamp: now,
            victimName: short,
            fatalSource: fatal?.sourceName ?? "Unknown",
            fatalAbility: fatal?.abilityName ?? "Unknown",
            fatalDamage: fatalDamage,
            damageType: dmgType,
            hpBefore: hpBefore,
            maxHP: maxHP,
            overkill: overkill,
            activeMits: activeMits,
            missingRoleMits: missing,
            whatIfVerdict: verdict,
            recentHits: Array(hits.suffix(6))
        )
        deathRecaps.insert(entry, at: 0)
        if deathRecaps.count > 25 { deathRecaps = Array(deathRecaps.prefix(25)) }

        onDeathRecorded?(entry)
        onRecapOrOopsyChanged?()
    }

    private func checkStanceWatchdog() {
        guard stanceWatchdogEnabled, !warnedMissingStanceThisPull else { return }
        let msg: String?
        if primaryPlayerRole == "tank" {
            // Only alert on pull if we are the ONLY tank in the party!
            // In 2+ tank parties (8-man trials/raids), OT intentionally leaves stance OFF while MT holds boss.
            let totalTanks = max(partyTankIds.count, 1)
            let anyTankHasStance = hasTankStance || !tanksWithStance.isEmpty
            if totalTanks <= 1 && !anyTankHasStance {
                msg = "Tank Stance Missing!"
            } else {
                msg = nil
            }
        } else if primaryPlayerJob == "SGE" && !hasKardia {
            msg = "Kardia Missing!"
        } else if primaryPlayerJob == "DNC" && !hasClosedPosition {
            msg = "Dance Partner Missing!"
        } else {
            msg = nil
        }
        guard let alertText = msg else { return }
        triggerNoTankStanceAlert(text: alertText)
    }

    private func triggerNoTankStanceAlert(text alertText: String) {
        guard stanceWatchdogEnabled, !warnedMissingStanceThisPull else { return }
        warnedMissingStanceThisPull = true
        onWatchdogAlert?(HudAlertPayload(
            id: "aether-stance-watchdog",
            level: .alarm,
            text: alertText,
            tts: alertText,
            ttlSeconds: 5.0,
            delaySeconds: 0.0
        ))
    }

    // MARK: Boss Cast Classification

    private func classifyBossCast(abilityId: String, abilityName: String) -> (badge: String, interruptible: Bool) {
        if let hint = classifyAbilityHint?(abilityId, abilityName) {
            return hint
        }
        let low = abilityName.lowercased()
        if low.contains("paralyze") || low.contains("stoneskin") || low.contains("golden tongue") || low.contains("ripe banana") || low.contains("malice") || low.contains("pox") || low.contains("brainjack") || low.contains("berserk") || low.contains("schiltron") {
            return ("INTERRUPT!", true)
        }
        if low.contains("gaze") || low.contains("petrif") || low.contains("hypnotize") || low.contains("eyeshine") || low.contains("mortal") {
            return ("GAZE", false)
        }
        if low.contains("buster") || low.contains("cleave") || low.contains("slash") || low.contains("chomp") || low.contains("rend") {
            return ("BUSTER", false)
        }
        if low.contains("flare") || low.contains("ultima") || low.contains("quake") || low.contains("burst") || low.contains("howl") || low.contains("roar") || low.contains("wave") || low.contains("storm") {
            return ("RAIDWIDE", false)
        }
        return ("", false)
    }

    // MARK: Snapshot & Helpers

    func currentSnapshot(now: Date = Date()) -> RaidSuiteSnapshot {
        // Prune expired entries lazily
        activeCooldowns = activeCooldowns.filter { $0.value.readyAt > now }
        activeRaises = activeRaises.filter { $0.value.expiresAt > now }
        activeEsuna = activeEsuna.filter { $0.value.expiresAt > now }

        let buffs = activeCooldowns.values
            .filter { $0.spec.category == .raidBuff }
            .sorted { $0.readyAt < $1.readyAt }
        let mits = activeCooldowns.values
            .filter { $0.spec.category == .partyMit }
            .sorted { $0.readyAt < $1.readyAt }
        let dead = deadPlayers.values.sorted()
        let raises = activeRaises.values.sorted { $0.expiresAt < $1.expiresAt }
        let esunas = activeEsuna.values.sorted { $0.expiresAt < $1.expiresAt }

        return RaidSuiteSnapshot(
            raidBuffs: buffs,
            partyMits: mits,
            deadPlayers: dead,
            activeRaises: raises,
            esunaDebuffs: esunas
        )
    }

    private func emitRaidSuiteSnapshot(now: Date = Date()) {
        guard raidSuiteEnabled else { return }
        onRaidSuiteUpdated?(currentSnapshot(now: now))
    }

    private func isPlayerId(_ id: String) -> Bool {
        id.count == 8 && id.hasPrefix("10")
    }

    private func shortName(_ full: String) -> String {
        let parts = full.split(separator: " ")
        guard parts.count >= 2 else { return full }
        return "\(parts[0]) \(parts[1].prefix(1))."
    }

    /// Official FFXIV ACT packed hex damage decoder (supports both <65k and >=65k big hits).
    static func decodeACTDamage(flagsHex: String, damageHex: String) -> (Int, IncomingDamageType)? {
        guard let flags = UInt32(flagsHex, radix: 16),
              let raw = UInt32(damageHex, radix: 16)
        else { return nil }
        let lowByte = flags & 0xFF
        // 0x03 = damage, 0x05 = blocked damage, 0x06 = parried damage
        guard lowByte == 0x03 || lowByte == 0x05 || lowByte == 0x06 else { return nil }
        let dmg: Int
        if (raw & 0x4000) != 0 {
            let a = (raw >> 24) & 0xFF
            let b = (raw >> 16) & 0xFF
            let d = raw & 0xFF
            dmg = Int((d << 16) | (a << 8) | b)
        } else {
            dmg = Int(raw >> 16)
        }
        let typeNibble = (flags >> 16) & 0x0F
        let kind: IncomingDamageType
        switch typeNibble {
        case 1, 2, 3, 4: kind = .physical
        case 5: kind = .magic
        case 6: kind = .darkness
        default: kind = .unknown
        }
        return (dmg, kind)
    }

    static func formatHP(_ v: Int) -> String {
        if v >= 10_000 {
            return String(format: "%.1fk", Double(v) / 1000.0)
        }
        return "\(v)"
    }
}
