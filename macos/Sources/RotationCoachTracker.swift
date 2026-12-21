import Foundation

// MARK: - Opener Drill Models (Mode 1: "Guitar Hero" Opener & Striking Dummy Trainer)

struct OpenerStep: Sendable {
    let index: Int
    let abilityIds: Set<String>
    let label: String
    let isWeave: Bool
    let hint: String
    let isOptional: Bool

    init(index: Int, ids: [String], label: String, isWeave: Bool = false, hint: String = "", isOptional: Bool = false) {
        self.index = index
        self.abilityIds = Set(ids.map { $0.uppercased() })
        self.label = label
        self.isWeave = isWeave
        self.hint = hint
        self.isOptional = isOptional
    }
}

struct OpenerDefinition: Sendable {
    let job: String
    let title: String
    let steps: [OpenerStep]
}

enum CoachFeedbackKind: String, Sendable {
    case good
    case warn
    case neutral
}

struct OpenerDrillSnapshot: Sendable {
    let isActive: Bool
    let isCompleted: Bool
    let job: String
    let title: String
    let totalSteps: Int
    let currentIndex: Int
    let previousStep: OpenerStep?
    let currentStep: OpenerStep?
    let nextStep: OpenerStep?
    let afterNextStep: OpenerStep?
    let correctCount: Int
    let mistakeCount: Int
    let missedWeaveCount: Int
    let weaveClipCount: Int
    let streak: Int
    let feedbackText: String
    let feedbackKind: CoachFeedbackKind
    let grade: String?
}

// MARK: - Live Fundamentals Coach Models (Mode 2: All 21 Jobs)

struct TrackedOffenseCDSpec: Sendable {
    let abilityIds: Set<String>
    let name: String
    let cooldown: Double
    let isBurstCD: Bool
    let isGCD: Bool
    let maxCharges: Int
    let minLevel: Int
    /// Optional level at which `maxCharges` upgrades from 1 -> `maxCharges` (e.g. WAR Infuriate 2nd charge at Lv74, PCT 3rd Living Muse at Lv94).
    let chargesUpgradeLevel: Int
    /// Optional abilities that reduce this cooldown when cast (e.g. WAR Fell Cleave / Inner Chaos / Decimate / Chaotic Cyclone -> -5s Infuriate).
    let cdReductionTriggers: [String: Double]

    init(
        ids: [String],
        name: String,
        cooldown: Double,
        isBurstCD: Bool = false,
        isGCD: Bool = false,
        maxCharges: Int = 1,
        minLevel: Int = 1,
        chargesUpgradeLevel: Int = 1,
        cdReductionTriggers: [String: Double] = [:]
    ) {
        self.abilityIds = Set(ids.map { $0.uppercased() })
        self.name = name
        self.cooldown = cooldown
        self.isBurstCD = isBurstCD
        self.isGCD = isGCD
        self.maxCharges = max(1, maxCharges)
        self.minLevel = max(1, minLevel)
        self.chargesUpgradeLevel = max(1, chargesUpgradeLevel)
        var normRed: [String: Double] = [:]
        for (k, v) in cdReductionTriggers {
            normRed[k.uppercased()] = v
        }
        self.cdReductionTriggers = normRed
    }

    func effectiveMaxCharges(atLevel level: Int) -> Int {
        guard maxCharges > 1 else { return 1 }
        if level < chargesUpgradeLevel {
            return max(1, maxCharges - 1)
        }
        return maxCharges
    }
}

struct TrackedDoTSpec: Sendable {
    let statusIds: Set<String>
    let name: String
    let isSelfBuff: Bool
    let refreshThreshold: Double
    let earlyClipThreshold: Double
    let minLevel: Int

    init(
        ids: [String],
        name: String,
        isSelfBuff: Bool = false,
        refreshAt: Double = 3.5,
        earlyClipAbove: Double = 5.0,
        minLevel: Int = 1
    ) {
        self.statusIds = Set(ids.map { $0.uppercased() })
        self.name = name
        self.isSelfBuff = isSelfBuff
        self.refreshThreshold = refreshAt
        self.earlyClipThreshold = earlyClipAbove
        self.minLevel = max(1, minLevel)
    }
}

struct CoachNudge: Sendable {
    let tag: String       // "DOT", "DRIFT", "PROC", "COMBO", "CLIP"
    let message: String
    let urgency: CoachFeedbackKind
}

/// Continuous real-time mid-fight "Next Best Action" recommendation (runs for the entire fight!).
struct LivePriorityAdvice: Sendable {
    let nextGCD: String
    let nextGCDReason: String
    let nextGCDUrgent: Bool
    let weaveAction: String?
    let weaveReason: String
    let followUpLabel: String
    let followUpHint: String
}

struct RotationCoachSnapshot: Sendable {
    let enabled: Bool
    let job: String
    let inCombat: Bool
    let combatSeconds: Double
    let gcdUptimePct: Double
    let gcdCount: Int
    let weaveClipCount: Int
    let burstCueText: String          // e.g. "BURST NOW (StarryMuse)" or "2m Burst in 8s — Pool!"
    let burstIsLive: Bool
    let drill: OpenerDrillSnapshot?
    let priorityAdvice: LivePriorityAdvice?
    let nudges: [CoachNudge]
}

// MARK: - Local XIVAnalysis Lite Report Card Models (Mode 3)

struct CooldownReportRow: Sendable {
    let name: String
    let uses: Int
    let possibleUses: Int
    let avgDriftSeconds: Double
    let totalDriftSeconds: Double
    let burstAlignedUses: Int
}

struct DoTReportRow: Sendable {
    let name: String
    let uptimePct: Double
    let droppedSeconds: Double
    let earlyClips: Int
}

struct PullRotationReport: Sendable, Identifiable {
    let id: UUID
    let timestamp: Date
    let job: String
    let zoneName: String
    let durationSeconds: Double
    let grade: String
    let gcdCount: Int
    let gcdUptimePct: Double
    let deadGCDSeconds: Double
    let weaveClipCount: Int
    let worstClipSeconds: Double
    let burstAlignedCount: Int
    let burstTotalMajorCDs: Int
    let brokenCombos: Int
    let expiredProcs: Int
    let cooldownRows: [CooldownReportRow]
    let dotRows: [DoTReportRow]
    let openerDrillSummary: String?
    let topFixes: [String]
}

// MARK: - Rotation Coach Engine

/// Zero-hook FFXIV Rotation Coach powering all 3 training modes:
/// 1. Guided Dawntrail 7.x Opener & Striking Dummy Drill (`SGE`, `PLD`, `PCT`)
/// 2. Live Fundamentals Coach across all 21 combat jobs (ABC GCD Uptime, DoT/Buff expiry, CD drift, 2m burst sync, combos/procs)
/// 3. Instant Local "XIVAnalysis Lite" Post-Pull Report Card with ranked Top 3 Fixes
@MainActor
final class RotationCoachTracker {
    // MARK: Callbacks & External Hooks
    var onSnapshotUpdated: ((RotationCoachSnapshot) -> Void)?
    var onReportUpdated: (() -> Void)?

    /// Optional hook wired to `CombatSuiteTracker` to inspect live 2-minute party raid buffs.
    /// Returns `(activeBuffNames, secondsUntilNext2mWindow)`.
    var queryPartyBurstState: (() -> (activeBuffs: [String], nextBurstIn: Double?))?

    // MARK: Configuration
    var enabled: Bool = true
    private(set) var activeZoneName: String = ""

    // MARK: Player Context
    private var primaryPlayerId: String = ""
    private var primaryPlayerName: String = ""
    private(set) var primaryPlayerJob: String = "ADV"
    private(set) var primaryPlayerLevel: Int = 100

    // MARK: Live Pull Telemetry
    private var inCombat: Bool = false
    private var inGameCombatFlag: Bool = false
    private var inACTCombatFlag: Bool = false
    private var isDummyPull: Bool = false
    private var lastCombatEndedAt: Date?
    private var combatStartTime: Date?
    private var lastEventTime: Date?
    private var lastGCDTime: Date?
    private var lastGCDAbilityId: String = ""
    private var lastGCDExpectedSlot: Double = 2.50
    private var observedBaseGCD: Double = 2.50
    private var activeCastStartedAt: Date?
    private var activeCastDuration: Double = 0.0
    private var activeCastAbilityId: String = ""
    private var weavesSinceLastGCD: Int = 0
    private var gcdCount: Int = 0
    private var activeGCDSeconds: Double = 0.0
    private var deadGCDSeconds: Double = 0.0
    private var weaveClipCount: Int = 0
    private var worstClipSeconds: Double = 0.0

    // Cooldown tracking per pull (shared-CD, multi-charge & level-sync aware!)
    private struct CDState {
        let spec: TrackedOffenseCDSpec
        let activeMaxCharges: Int
        var uses: Int = 0
        var lastUsedAt: Date?
        var readyAt: Date?
        /// For multi-charge CDs (`activeMaxCharges >= 2`), live fractional charges (`0.0...activeMaxCharges`).
        /// Drift ONLY accumulates while capped at `activeMaxCharges` (`cappedSince != nil`)!
        var charges: Double
        var lastChargeSyncAt: Date?
        var cappedSince: Date?
        var totalDrift: Double = 0.0
        var burstAlignedUses: Int = 0

        init(spec: TrackedOffenseCDSpec, playerLevel: Int = 100) {
            self.spec = spec
            self.activeMaxCharges = spec.effectiveMaxCharges(atLevel: playerLevel)
            self.charges = Double(self.activeMaxCharges)
        }
    }
    private var cdStates: [String: CDState] = [:] // keyed by spec.name
    private var recentCastDedup: [String: Date] = [:]

    // DoT & self-buff tracking per pull (per-target DoT map prevents false early-refresh when multi-dotting!)
    private struct DoTState {
        let spec: TrackedDoTSpec
        var activeUntil: Date?
        var targetActiveUntil: [String: Date] = [:]
        var totalUptimeSeconds: Double = 0.0
        var lastTickAccountedAt: Date?
        var earlyClips: Int = 0
    }
    private var dotStates: [String: DoTState] = [:] // keyed by spec.name
    private var lastAoEOrPassiveRefreshAt: Date?

    // Combo & Proc hygiene
    private var lastComboActionId: String = ""
    private var lastComboAt: Date?
    private var brokenCombos: Int = 0
    private var activeProcs: [String: (name: String, expiresAt: Date)] = [:] // effectId -> info
    private var recentPlayerActionTimes: [String: Date] = [:]               // abilityId -> time
    private var expiredProcs: Int = 0
    private var transientNudge: (nudge: CoachNudge, expiresAt: Date)?

    // Burst tracking
    private var burstAlignedCount: Int = 0
    private var burstTotalMajorCDs: Int = 0

    // Continuous Mid-Fight Live Priority Advisor state (ALL 21 jobs)
    private var activeSelfBuffs: [String: Date] = [:]        // effectId -> expiresAt
    private var pldBladeStage: Int = 0                       // 0=none, 1=Confiteor, 2=Faith, 3=Truth, 4=Valor
    private var drkDeliriumStage: Int = 0                    // 0=none, 1=Scarlet, 2=Comeuppance, 3=Torcleaver
    private var gnbFangStage: Int = 0                        // 0=none, 1=Savage Claw, 2=Wicked Talon
    private var gnbReignStage: Int = 0                       // 0=none, 1=Noble Blood, 2=Lion Heart
    private var rdmMeleeStage: Int = 0                       // 0=none, 1=Zwerchhau, 2=Redoublement, 3=Verflare/holy, 4=Scorch, 5=Resolution
    private var vprReawakenStage: Int = 0                    // 0=none, 1..4=Gen 1..4, 5=Ouroboros
    private var sgePhlegmaCharges: Double = 2.0
    private var sgePhlegmaUpdatedAt: Date?
    private var pctHasCreatureCanvas: Bool = true
    private var pctHasWeaponCanvas: Bool = true
    private var pctHasLandscapeCanvas: Bool = true
    private var pctHammerStage: Int = 0                      // 0=none, 1=Stamp, 2=Brush, 3=Polishing
    private var pctLastElementalStep: Int = 0                // 0=Red/Cyan, 1=Green/Yellow, 2=Blue/Magenta

    // MARK: Mode 1 — Opener Drill State
    private var activeOpener: OpenerDefinition?
    private var drillStepIndex: Int = 0
    private var drillCompleted: Bool = false
    private var drillCorrect: Int = 0
    private var drillMistakes: Int = 0
    private var drillMissedWeaves: Int = 0
    private var drillWeaveClips: Int = 0
    private var drillStreak: Int = 0
    private var drillFeedbackText: String = ""
    private var drillFeedbackKind: CoachFeedbackKind = .neutral
    private var drillLastGrade: String?
    private var drillStartedAt: Date?

    // MARK: Mode 3 — Completed Pull Reports
    private(set) var recentReports: [PullRotationReport] = []

    // MARK: Verified Dawntrail 7.x Static Tables (XIVAPI v2)

    /// All 21 Dawntrail 7.x The Balance Openers (sourced from `RotationJobDatabase`).
    static var openerDefinitions: [String: OpenerDefinition] { RotationJobDatabase.openerDefinitions }

    /// Core 30s/60s/120s offensive CDs across all 21 Dawntrail combat jobs (XIVAPI v2 verified — shared CDs, charge counts & exact minLevel included).
    private static let jobOffenseCDs: [String: [TrackedOffenseCDSpec]] = [
        // Priority Mains
        "SGE": [
            TrackedOffenseCDSpec(ids: ["5EE1", "5EF3", "5EF9"], name: "Phlegma", cooldown: 40, isBurstCD: true, isGCD: true, maxCharges: 2, minLevel: 26),
            TrackedOffenseCDSpec(ids: ["90A9"], name: "Psyche", cooldown: 60, isBurstCD: true, minLevel: 92),
            TrackedOffenseCDSpec(ids: ["5EF5"], name: "Rhizomata", cooldown: 90, isBurstCD: false, minLevel: 74),
        ],
        "PLD": [
            TrackedOffenseCDSpec(ids: ["14"], name: "Fight or Flight", cooldown: 60, isBurstCD: true, minLevel: 2),
            TrackedOffenseCDSpec(ids: ["9039", "1CD7"], name: "Imperator", cooldown: 60, isBurstCD: true, minLevel: 68),
            TrackedOffenseCDSpec(ids: ["17"], name: "Circle of Scorn", cooldown: 30, isBurstCD: true, minLevel: 50),
            TrackedOffenseCDSpec(ids: ["6493", "1D"], name: "Expiacion", cooldown: 30, isBurstCD: true, minLevel: 30),
        ],
        "PCT": [
            TrackedOffenseCDSpec(ids: ["8773"], name: "Starry Muse", cooldown: 120, isBurstCD: true, minLevel: 70),
            TrackedOffenseCDSpec(ids: ["8772"], name: "Striking Muse", cooldown: 60, isBurstCD: true, minLevel: 50),
            TrackedOffenseCDSpec(ids: ["876E", "876F", "8770", "8771"], name: "Living Muse", cooldown: 40, isBurstCD: true, maxCharges: 3, minLevel: 30, chargesUpgradeLevel: 94),
            TrackedOffenseCDSpec(ids: ["8774", "8775"], name: "Mog / Madeen", cooldown: 30, isBurstCD: true, minLevel: 30),
        ],
        // Other Tanks
        "WAR": [
            TrackedOffenseCDSpec(ids: ["1CDD", "26"], name: "Inner Release", cooldown: 60, isBurstCD: true, minLevel: 6),
            // Upheaval (1CDB, Lv64) & Orogeny (6498, Lv86) share CooldownGroup 9 (30s)
            TrackedOffenseCDSpec(ids: ["1CDB", "6498"], name: "Upheaval / Orogeny", cooldown: 30, isBurstCD: true, minLevel: 64),
            // Infuriate (34, Lv50) has 2 charges at Lv74+ (60s recharge) & -5s CD per Beast spender
            TrackedOffenseCDSpec(
                ids: ["34"], name: "Infuriate", cooldown: 60, isBurstCD: false, maxCharges: 2, minLevel: 50, chargesUpgradeLevel: 74,
                cdReductionTriggers: ["DDD": 5.0, "4051": 5.0, "DDE": 5.0, "404F": 5.0]
            ),
        ],
        "DRK": [
            TrackedOffenseCDSpec(ids: ["1CDE"], name: "Delirium", cooldown: 60, isBurstCD: true, minLevel: 68),
            TrackedOffenseCDSpec(ids: ["4058"], name: "Living Shadow", cooldown: 120, isBurstCD: true, minLevel: 80),
            TrackedOffenseCDSpec(ids: ["649D"], name: "Shadowbringer", cooldown: 60, isBurstCD: true, maxCharges: 2, minLevel: 90),
            // Carve and Spit (E3B, Lv60) & Abyssal Drain (E39, Lv56) share CooldownGroup 10 (60s)
            TrackedOffenseCDSpec(ids: ["E3B", "E39"], name: "Carve / Abyssal", cooldown: 60, isBurstCD: true, minLevel: 56),
        ],
        "GNB": [
            TrackedOffenseCDSpec(ids: ["3F0A"], name: "No Mercy", cooldown: 60, isBurstCD: true, minLevel: 2),
            TrackedOffenseCDSpec(ids: ["3F12"], name: "Gnashing Fang", cooldown: 30, isBurstCD: true, isGCD: true, minLevel: 60),
            TrackedOffenseCDSpec(ids: ["3F24"], name: "Bloodfest", cooldown: 120, isBurstCD: true, minLevel: 76),
            TrackedOffenseCDSpec(ids: ["3F1F"], name: "Bow Shock", cooldown: 60, isBurstCD: true, minLevel: 62),
            TrackedOffenseCDSpec(ids: ["3F25", "3F10"], name: "Blasting Zone", cooldown: 30, isBurstCD: true, minLevel: 18),
        ],
        // Other Healers
        "WHM": [
            TrackedOffenseCDSpec(ids: ["DF3"], name: "Assize", cooldown: 40, isBurstCD: true, minLevel: 56),
            TrackedOffenseCDSpec(ids: ["88"], name: "Presence of Mind", cooldown: 120, isBurstCD: true, minLevel: 30),
        ],
        "SCH": [
            TrackedOffenseCDSpec(ids: ["A6"], name: "Aetherflow", cooldown: 60, isBurstCD: false, minLevel: 45),
            TrackedOffenseCDSpec(ids: ["1D0C"], name: "Chain Stratagem", cooldown: 120, isBurstCD: true, minLevel: 66),
        ],
        "AST": [
            TrackedOffenseCDSpec(ids: ["40A8"], name: "Divination", cooldown: 120, isBurstCD: true, minLevel: 50),
            TrackedOffenseCDSpec(ids: ["1D0F"], name: "Earthly Star", cooldown: 60, isBurstCD: true, minLevel: 62),
            TrackedOffenseCDSpec(ids: ["E16"], name: "Lightspeed", cooldown: 60, isBurstCD: false, maxCharges: 2, minLevel: 6, chargesUpgradeLevel: 88),
        ],
        // Melee DPS
        "MNK": [
            TrackedOffenseCDSpec(ids: ["1CE3"], name: "Riddle of Fire", cooldown: 60, isBurstCD: true, minLevel: 68),
            TrackedOffenseCDSpec(ids: ["1CE4"], name: "Brotherhood", cooldown: 120, isBurstCD: true, minLevel: 70),
        ],
        "DRG": [
            TrackedOffenseCDSpec(ids: ["55"], name: "Lance Charge", cooldown: 60, isBurstCD: true, minLevel: 30),
            TrackedOffenseCDSpec(ids: ["DE5"], name: "Battle Litany", cooldown: 120, isBurstCD: true, minLevel: 52),
            TrackedOffenseCDSpec(ids: ["405E", "5C"], name: "High Jump", cooldown: 30, isBurstCD: false, minLevel: 30),
            TrackedOffenseCDSpec(ids: ["DE3"], name: "Geirskogul", cooldown: 60, isBurstCD: true, minLevel: 60),
        ],
        "NIN": [
            TrackedOffenseCDSpec(ids: ["905E", "8D2"], name: "Kunai's Bane", cooldown: 60, isBurstCD: true, minLevel: 18),
            TrackedOffenseCDSpec(ids: ["905D", "8C8"], name: "Dokumori", cooldown: 120, isBurstCD: true, minLevel: 15),
            TrackedOffenseCDSpec(ids: ["DEE"], name: "Dream Within a Dream", cooldown: 60, isBurstCD: true, minLevel: 56),
        ],
        "SAM": [
            TrackedOffenseCDSpec(ids: ["1D4B"], name: "Meikyo Shisui", cooldown: 55, isBurstCD: true, maxCharges: 2, minLevel: 50, chargesUpgradeLevel: 88),
            TrackedOffenseCDSpec(ids: ["4062"], name: "Ikishoten", cooldown: 120, isBurstCD: true, minLevel: 68),
            // Hissatsu: Senei (4061, Lv72) & Hissatsu: Guren (1D48, Lv70) share CooldownGroup 22 (120s)
            TrackedOffenseCDSpec(ids: ["4061", "1D48"], name: "Senei / Guren", cooldown: 120, isBurstCD: true, minLevel: 70),
        ],
        "RPR": [
            TrackedOffenseCDSpec(ids: ["5F55"], name: "Arcane Circle", cooldown: 120, isBurstCD: true, minLevel: 72),
            TrackedOffenseCDSpec(ids: ["5F49"], name: "Gluttony", cooldown: 60, isBurstCD: true, minLevel: 76),
            // Soul Slice (5F3C, Lv60) & Soul Scythe (5F3D, Lv65) share CooldownGroup 9 (30s, 2 charges at Lv78+)
            TrackedOffenseCDSpec(ids: ["5F3C", "5F3D"], name: "Soul Slice / Scythe", cooldown: 30, isBurstCD: false, isGCD: true, maxCharges: 2, minLevel: 60, chargesUpgradeLevel: 78),
        ],
        "VPR": [
            TrackedOffenseCDSpec(ids: ["8757"], name: "Serpent's Ire", cooldown: 120, isBurstCD: true, minLevel: 86),
            // Vicewinder (873C, Lv65) & Vicepit (873F, Lv70) share CooldownGroup 15 (40s, 2 charges)
            TrackedOffenseCDSpec(ids: ["873C", "873F"], name: "Vicewinder / Vicepit", cooldown: 40, isBurstCD: true, isGCD: true, maxCharges: 2, minLevel: 65),
        ],
        // Physical Ranged
        "BRD": [
            TrackedOffenseCDSpec(ids: ["65"], name: "Raging Strikes", cooldown: 120, isBurstCD: true, minLevel: 4),
            TrackedOffenseCDSpec(ids: ["76"], name: "Battle Voice", cooldown: 120, isBurstCD: true, minLevel: 50),
            TrackedOffenseCDSpec(ids: ["64B9"], name: "Radiant Finale", cooldown: 110, isBurstCD: true, minLevel: 90),
            TrackedOffenseCDSpec(ids: ["DE6"], name: "Empyreal Arrow", cooldown: 15, isBurstCD: false, minLevel: 54),
        ],
        "MCH": [
            TrackedOffenseCDSpec(ids: ["B3E"], name: "Wildfire", cooldown: 120, isBurstCD: true, minLevel: 45),
            TrackedOffenseCDSpec(ids: ["1CF6"], name: "Barrel Stabilizer", cooldown: 120, isBurstCD: true, minLevel: 66),
            TrackedOffenseCDSpec(ids: ["4074"], name: "Air Anchor", cooldown: 40, isBurstCD: false, isGCD: true, minLevel: 76),
            // Drill (4072, Lv58) & Bioblaster (4073, Lv72) share CooldownGroup 5 (20s, 2 charges at Lv98+)
            TrackedOffenseCDSpec(ids: ["4072", "4073"], name: "Drill / Bioblaster", cooldown: 20, isBurstCD: false, isGCD: true, maxCharges: 2, minLevel: 58, chargesUpgradeLevel: 98),
            TrackedOffenseCDSpec(ids: ["64BC"], name: "Chain Saw", cooldown: 60, isBurstCD: true, isGCD: true, minLevel: 90),
        ],
        "DNC": [
            TrackedOffenseCDSpec(ids: ["3E7D"], name: "Standard Step", cooldown: 30, isBurstCD: false, isGCD: true, minLevel: 15),
            TrackedOffenseCDSpec(ids: ["3E7E"], name: "Technical Step", cooldown: 120, isBurstCD: true, isGCD: true, minLevel: 70),
            TrackedOffenseCDSpec(ids: ["3E8B"], name: "Devilment", cooldown: 120, isBurstCD: true, minLevel: 62),
            TrackedOffenseCDSpec(ids: ["3E8D"], name: "Flourish", cooldown: 60, isBurstCD: true, minLevel: 72),
        ],
        // Casters
        "BLM": [
            TrackedOffenseCDSpec(ids: ["DF5"], name: "Ley Lines", cooldown: 120, isBurstCD: true, maxCharges: 2, minLevel: 52, chargesUpgradeLevel: 96),
            TrackedOffenseCDSpec(ids: ["9E"], name: "Manafont", cooldown: 100, isBurstCD: true, minLevel: 30),
            TrackedOffenseCDSpec(ids: ["64C4"], name: "Amplifier", cooldown: 120, isBurstCD: true, minLevel: 86),
        ],
        "SMN": [
            TrackedOffenseCDSpec(ids: ["64C9"], name: "Searing Light", cooldown: 120, isBurstCD: true, minLevel: 66),
            // Energy Drain (407C, Lv10) & Energy Siphon (407E, Lv52) share CooldownGroup 12 (60s)
            TrackedOffenseCDSpec(ids: ["407C", "407E"], name: "Energy Drain / Siphon", cooldown: 60, isBurstCD: false, minLevel: 10),
        ],
        "RDM": [
            TrackedOffenseCDSpec(ids: ["1D60"], name: "Embolden", cooldown: 120, isBurstCD: true, minLevel: 58),
            TrackedOffenseCDSpec(ids: ["1D61"], name: "Manafication", cooldown: 110, isBurstCD: true, minLevel: 60),
            TrackedOffenseCDSpec(ids: ["1D5D"], name: "Fleche", cooldown: 25, isBurstCD: false, minLevel: 45),
            TrackedOffenseCDSpec(ids: ["1D5F"], name: "Contre Sixte", cooldown: 35, isBurstCD: false, minLevel: 56),
        ],
    ]

    /// Tracked DoTs & core upkeep self-buffs across all sync levels (XIVAPI v2 Status IDs + exact minLevel).
    private static let jobDoTs: [String: [TrackedDoTSpec]] = [
        "SGE": [TrackedDoTSpec(ids: ["A36", "A37", "A38"], name: "Eukrasian Dosis", minLevel: 30)],
        "WHM": [TrackedDoTSpec(ids: ["8F", "90", "74F"], name: "Dia / Aero", minLevel: 4)],
        "SCH": [TrackedDoTSpec(ids: ["B3", "BD", "767"], name: "Biolysis / Bio", minLevel: 2)],
        "AST": [TrackedDoTSpec(ids: ["346", "34B", "759"], name: "Combust", minLevel: 4)],
        "WAR": [TrackedDoTSpec(ids: ["A75"], name: "Surging Tempest", isSelfBuff: true, refreshAt: 6.0, earlyClipAbove: 45.0, minLevel: 50)],
        "GNB": [TrackedDoTSpec(ids: ["72D"], name: "Sonic Break", refreshAt: 0.0, earlyClipAbove: 20.0, minLevel: 54)],
        "MNK": [TrackedDoTSpec(ids: ["BB9"], name: "Disciplined Fist", isSelfBuff: true, refreshAt: 4.0, earlyClipAbove: 10.0, minLevel: 18)],
        "DRG": [TrackedDoTSpec(ids: ["76", "A9F"], name: "Chaotic Spring", minLevel: 50)],
        "SAM": [TrackedDoTSpec(ids: ["4CC"], name: "Higanbana", refreshAt: 4.0, earlyClipAbove: 10.0, minLevel: 30)],
        "RPR": [TrackedDoTSpec(ids: ["A1A"], name: "Death's Design", refreshAt: 5.0, earlyClipAbove: 45.0, minLevel: 10)],
        "VPR": [TrackedDoTSpec(ids: ["E53", "1003"], name: "Noxious Gnash", refreshAt: 5.0, earlyClipAbove: 30.0, minLevel: 10)],
        "BRD": [
            TrackedDoTSpec(ids: ["7C", "4B0"], name: "Caustic Bite", refreshAt: 4.0, earlyClipAbove: 8.0, minLevel: 2),
            TrackedDoTSpec(ids: ["81", "4B1"], name: "Stormbite", refreshAt: 4.0, earlyClipAbove: 8.0, minLevel: 30),
        ],
        "BLM": [TrackedDoTSpec(ids: ["A1", "A3", "F1F", "F20"], name: "High Thunder", refreshAt: 3.5, earlyClipAbove: 6.0, minLevel: 6)],
    ]

    /// Tracked `Ready` procs across ALL 21 jobs.
    private static var trackedProcs: [String: (name: String, consumers: Set<String>)] { RotationJobDatabase.trackedProcs }

    /// Non-standard GCD recast durations across ALL 21 jobs.
    private static var specialGCDRecasts: [String: Double] { RotationJobDatabase.specialGCDRecasts }

    /// Known oGCD Ability IDs across ALL 21 jobs (never counted as GCDs for ABC uptime).
    private static let knownOGCDIds: Set<String> = {
        var set: Set<String> = [
            // Neutral utility, defensive mits, heals, movement, potions
            "1D8A", "1D89", "1D87", "1D88", "1D7D", "1D6F", "1D6D", "1D71", "1D72", "1D7F", "1D90",
            "1D6B", "1D6C", "1D6E", "1D70", "1D76", "1D77", "1D79", "1D7A", "1D7B", "1D7C", "1D7E",
            "3", "4", "34E",
            // SGE / PLD / PCT oGCDs
            "5EEA", "5EEB", "5EEC", "5EED", "5EEE", "5EEF", "5EF0", "5EF5", "5EF6", "5EF7", "5EFD", "90A9", "90AB", "5EE6", "5EDD",
            "14", "17", "1C", "1E", "DD4", "1CD7", "1CD9", "404D", "6493", "9039", "903A", "11", "6492", "9038",
            "876E", "876F", "8770", "8771", "8772", "8773", "8774", "8775", "877B", "877C", "877D", "877E",
        ]
        set.formUnion(RotationJobDatabase.extraJobOGCDIds)
        set.formUnion(drillNeutralIds)
        for list in jobOffenseCDs.values {
            for spec in list where !spec.isGCD {
                set.formUnion(spec.abilityIds)
            }
        }
        return set
    }()

    /// General/system/non-combat action IDs (normalized without leading zeros) that must NEVER trigger combat or count as GCDs.
    private static let nonCombatSystemIds: Set<String> = [
        "1", "2", "3", "4", "5", "6", "7", "8", // Interact, Jump, Sprint, Mount, Teleport, Return, Attack, Shot
        "34E",                                   // Generic Potion action
    ]

    private static let nonCombatNamePrefixes: [String] = [
        "item_", "teleport", "return", "sprint", "mount", "dismount",
        "desynthesis", "aetherial reduction", "extract materia", "materialize",
        "repair", "quick synthesis", "sneak", "stealth", "prospect", "triangulate",
        "truth of ", "dig", "decipher", "peloton", "limit break",
    ]

    /// AoE combo / passive-extension abilities across ALL jobs that naturally refresh self-buffs/DoTs
    /// as part of normal AoE rotation (e.g. WAR Mythril Tempest & Inner Release +10s Surging Tempest,
    /// MNK Four-Point Fury, RPR Whorl of Death, DRG Sonic Thrust, SAM Mangetsu/Oka, VPR Hunter's/Swiftskin's Bite,
    /// BLM Thunder II/IV/High Thunder II) — MUST NEVER flag "Early refresh"!
    private static let aoeOrPassiveRefreshIds: Set<String> = [
        // WAR: Overpower, Mythril Tempest, Decimate, Chaotic Cyclone, Inner Release (+10s Tempest), Primal Rend/Ruination, Orogeny
        "29", "404E", "DDE", "404F", "1CDD", "6499", "903D", "6498", "903C",
        // MNK: Arm/Shadow of the Destroyer, Four-Point Fury (refreshes Disciplined Fist!), Rockbreaker
        "46", "64A3", "4059", "405A",
        // RPR: Whorl of Death (AoE Death's Design!), Spinning/Nightmare/Soul Scythe
        "5F3B", "5F38", "5F39", "5F3D",
        // DRG: Doom Spike, Sonic Thrust, Coerthan Torment
        "56", "1CE5", "405D",
        // SAM: Fuga, Fuko, Mangetsu, Oka
        "1D37", "64B4", "1D3C", "1D3D",
        // VPR: Steel/Reaving Maw, Hunter's/Swiftskin's Bite, Vicepit
        "8737", "8738", "8739", "873A", "873F",
        // BLM: Thunder II / IV / High Thunder II
        "1D13", "1CFC", "907B",
    ]

    /// Normalizes ACT hex IDs by uppercasing and stripping leading zeros (`"09"` -> `"9"`, `"0F"` -> `"F"`, `"03"` -> `"3"`).
    private static func normalizeHexId(_ raw: String) -> String {
        let trimmed = raw.trimmingCharacters(in: .whitespacesAndNewlines).uppercased()
        let stripped = trimmed.drop(while: { $0 == "0" })
        return stripped.isEmpty ? "0" : String(stripped)
    }

    /// True if `aid`/`abilityName` is an item usage (`item_*` / `>= 0x2000000`) — ignored out of combat, neutral oGCD weave in combat.
    private static func isItemAction(aid: String, abilityName: String) -> Bool {
        if abilityName.lowercased().hasPrefix("item_") { return true }
        if let v = UInt64(aid, radix: 16), v >= 0x200_0000 { return true }
        return false
    }

    /// True if `aid`/`abilityName` is a non-combat system/field/utility action that must never start combat or count as a GCD.
    private static func isNonCombatAction(aid: String, abilityName: String) -> Bool {
        if nonCombatSystemIds.contains(aid) { return true }
        let low = abilityName.lowercased()
        if nonCombatNamePrefixes.contains(where: { low.hasPrefix($0) }) { return true }
        return false
    }

    /// Neutral utility/mitigation/potion skills ignored by Opener Drills so defensive play never breaks a streak.
    private static let drillNeutralIds: Set<String> = [
        "7", "8", "3", "34E", // Auto-attacks, Sprint, Potion
        "1D8A", "1D89", "1D87", "1D88", "1D7D", "1D6F", "1D6D", "1D71", "1D72", "1D7F", "1D90",
        "1D6B", "1D6C", "1D6E", "1D70", "1D76", "1D77", "1D79", "1D7A", "1D7B", "1D7C", "1D7E",
        // Tank mits & stances (WAR/PLD/DRK/GNB)
        "1C", "1E", "DD4", "1CD9", "11", "6492", "9038",
        "30", "2C", "2B", "28", "1CDC", "4050", "6497", "903B",
        "E2D", "E34", "4057", "1CE1", "3F0E", "3F20", "64A1",
        // Healer heals/mits/movement (SGE/WHM/SCH/AST)
        "5EEA", "5EEB", "5EEC", "5EED", "5EEE", "5EEF", "5EF0", "5EF5", "5EF6", "5EF7", "5EFD", "90AB", "5EE6", "5EDD",
        "4098", "6506", "BC", "650C", "E01", "E1D", "40AF", "90A7",
        // DPS defense/movement
        "877C", "877D", "877E", "1CED", "41F9", "3E8C", "6501",
    ]

    /// Expected 1-2-3 combo follow-ups across ALL combo jobs.
    private static var comboRequires: [String: (requiredPrev: String, name: String)] { RotationJobDatabase.comboRequires }
    private static var comboStarters: Set<String> { RotationJobDatabase.comboStarters }

    // MARK: Lifecycle & Controls

    func updatePrimaryPlayer(id: String, name: String, job: String, level: Int? = nil) {
        if !id.isEmpty { primaryPlayerId = id.uppercased() }
        if !name.isEmpty { primaryPlayerName = name }
        var needsRebuild = false
        if let lvl = level, lvl >= 1, lvl <= 100, lvl != primaryPlayerLevel {
            primaryPlayerLevel = lvl
            needsRebuild = true
        }
        if !job.isEmpty && job != "ADV" {
            let changed = (job != primaryPlayerJob)
            primaryPlayerJob = job
            if changed {
                needsRebuild = true
                if activeOpener != nil && activeOpener?.job != job {
                    if let def = Self.openerDefinitions[job] {
                        startOpenerDrill(forJob: def.job)
                    } else {
                        stopOpenerDrill()
                    }
                }
            }
        }
        if needsRebuild {
            rebuildJobTrackers()
            emitSnapshot()
        }
    }

    func updatePrimaryPlayerLevel(_ level: Int) {
        guard level >= 1, level <= 100, level != primaryPlayerLevel else { return }
        primaryPlayerLevel = level
        rebuildJobTrackers()
        emitSnapshot()
    }

    func updateZoneName(_ name: String) {
        activeZoneName = name
    }

    /// Starts or resets a Guided Opener Drill for `job` (defaults to current job, or `SGE`/`PLD`/`PCT`).
    @discardableResult
    func startOpenerDrill(forJob jobOverride: String? = nil) -> Bool {
        let targetJob = (jobOverride ?? primaryPlayerJob).uppercased()
        guard let def = Self.openerDefinitions[targetJob] else {
            drillFeedbackText = "Pick any of the 21 combat jobs in the Drill menu (or switch job)"
            drillFeedbackKind = .neutral
            emitSnapshot()
            return false
        }
        activeOpener = def
        drillStepIndex = 0
        drillCompleted = false
        drillCorrect = 0
        drillMistakes = 0
        drillMissedWeaves = 0
        drillWeaveClips = 0
        drillStreak = 0
        drillLastGrade = nil
        drillStartedAt = nil
        drillFeedbackText = "Armed: press \(def.steps[0].label) (\(def.steps[0].hint))"
        drillFeedbackKind = .neutral
        emitSnapshot()
        return true
    }

    func stopOpenerDrill() {
        activeOpener = nil
        drillCompleted = false
        drillStepIndex = 0
        drillFeedbackText = ""
        emitSnapshot()
    }

    func clearHistory() {
        recentReports.removeAll()
        onReportUpdated?()
    }

    func resetForZoneChange() {
        finalizePullIfNeeded(now: Date())
        inGameCombatFlag = false
        inACTCombatFlag = false
        resetPullCounters(preserveActiveCooldowns: false)
        emitSnapshot()
    }

    func resetForWipe(now: Date = Date()) {
        finalizePullIfNeeded(now: now)
        resetPullCounters(preserveActiveCooldowns: false)
        // If an opener drill is armed, auto-reset it for the next pull!
        if let def = activeOpener {
            _ = startOpenerDrill(forJob: def.job)
        } else {
            emitSnapshot()
        }
    }

    private func rebuildJobTrackers() {
        cdStates.removeAll()
        for spec in Self.jobOffenseCDs[primaryPlayerJob] ?? [] where primaryPlayerLevel >= spec.minLevel {
            cdStates[spec.name] = CDState(spec: spec, playerLevel: primaryPlayerLevel)
        }
        dotStates.removeAll()
        for spec in Self.jobDoTs[primaryPlayerJob] ?? [] where primaryPlayerLevel >= spec.minLevel {
            dotStates[spec.name] = DoTState(spec: spec)
        }
    }

    private func resetPullCounters(preserveActiveCooldowns: Bool = false, now: Date = Date()) {
        let savedCDs = preserveActiveCooldowns ? cdStates : [:]
        let savedSelfDoTs = preserveActiveCooldowns ? dotStates.filter { $0.value.spec.isSelfBuff } : [:]
        inCombat = false
        isDummyPull = false
        combatStartTime = nil
        lastEventTime = nil
        lastGCDTime = nil
        lastGCDAbilityId = ""
        lastGCDExpectedSlot = 2.50
        observedBaseGCD = 2.50
        activeCastStartedAt = nil
        activeCastDuration = 0.0
        activeCastAbilityId = ""
        weavesSinceLastGCD = 0
        gcdCount = 0
        activeGCDSeconds = 0.0
        deadGCDSeconds = 0.0
        weaveClipCount = 0
        worstClipSeconds = 0.0
        lastComboActionId = ""
        lastComboAt = nil
        brokenCombos = 0
        activeProcs.removeAll()
        recentPlayerActionTimes.removeAll()
        expiredProcs = 0
        burstAlignedCount = 0
        burstTotalMajorCDs = 0
        transientNudge = nil
        lastAoEOrPassiveRefreshAt = nil
        activeSelfBuffs.removeAll()
        pldBladeStage = 0
        drkDeliriumStage = 0
        gnbFangStage = 0
        gnbReignStage = 0
        rdmMeleeStage = 0
        vprReawakenStage = 0
        sgePhlegmaCharges = 2.0
        sgePhlegmaUpdatedAt = nil
        pctHasCreatureCanvas = true
        pctHasWeaponCanvas = true
        pctHasLandscapeCanvas = true
        pctHammerStage = 0
        pctLastElementalStep = 0
        rebuildJobTrackers()

        // Preserve real ongoing cooldowns & active self-buffs (e.g. Surging Tempest) across dungeon packs!
        // FFXIV only resets cooldowns on boss wipe or zone change — NEVER between dungeon trash packs!
        if preserveActiveCooldowns {
            for (name, var fresh) in cdStates {
                if var prev = savedCDs[name] {
                    if fresh.activeMaxCharges > 1 {
                        syncCDCharges(state: &prev, now: now)
                        if prev.charges < Double(fresh.activeMaxCharges) {
                            fresh.charges = prev.charges
                            fresh.lastChargeSyncAt = now
                            fresh.cappedSince = nil
                            fresh.lastUsedAt = prev.lastUsedAt
                            fresh.readyAt = prev.charges >= 1.0 ? now : now.addingTimeInterval((1.0 - prev.charges) * fresh.spec.cooldown)
                        }
                    } else if let prevReady = prev.readyAt, prevReady > now {
                        fresh.readyAt = prevReady
                        fresh.lastUsedAt = prev.lastUsedAt
                    }
                    cdStates[name] = fresh
                }
            }
            for (name, var freshDot) in dotStates where freshDot.spec.isSelfBuff {
                if let prevDot = savedSelfDoTs[name], let until = prevDot.activeUntil, until > now {
                    freshDot.activeUntil = until
                    freshDot.lastTickAccountedAt = now
                    dotStates[name] = freshDot
                }
            }
        }
    }

    // MARK: ACT Log Line Ingestion

    func processLogFields(_ fields: [String], now: Date = Date()) {
        guard enabled, let code = fields.first else { return }

        switch code {
        case "03":
            // AddCombatant (`03|ts|id|name|jobHex|levelHex|...`) — authoritative live synced level on every zone/duty entry!
            if fields.count > 5, isPrimaryPlayer(id: fields[2], name: fields[3]) {
                if let lvl = Int(fields[5].trimmingCharacters(in: .whitespaces), radix: 16), lvl >= 1, lvl <= 100 {
                    updatePrimaryPlayerLevel(lvl)
                }
            }

        case "261":
            // CombatantMemory (`261|ts|Change|id|...|Level|<hex>|...`) — catches dynamic FATE/duty level sync mid-zone!
            if fields.count > 5, isPrimaryPlayer(id: fields[3], name: "") {
                var i = 4
                while i + 1 < fields.count {
                    if fields[i] == "Level", let lvl = Int(fields[i + 1], radix: 16), lvl >= 1, lvl <= 100 {
                        updatePrimaryPlayerLevel(lvl)
                        break
                    }
                    i += 2
                }
            }

        case "260":
            // InCombat (`260|ts|inACTCombat|inGameCombat|isACTCombatChanged|isGameCombatChanged`)
            let actFlag = fields.count > 2 && fields[2] == "1"
            let gameFlag = fields.count > 3 && fields[3] == "1"
            let gameChanged = fields.count > 5 && fields[5] == "1"
            let prevGame = inGameCombatFlag
            let prevACT = inACTCombatFlag
            inACTCombatFlag = actFlag
            inGameCombatFlag = gameFlag

            if gameFlag && (!prevGame || !inCombat) {
                // Authoritative FFXIV in-game combat start!
                isDummyPull = false
                startPullIfNeeded(now: now)
            } else if !gameFlag && (prevGame || gameChanged) {
                // Authoritative FFXIV in-game combat end — stop immediately (don't wait 5s for ACT timeout!)
                endCombatPull(now: now)
            } else if isDummyPull && prevACT && !actFlag {
                // Striking dummy pull ended when ACT combat timeout cleared
                endCombatPull(now: now)
            } else if !actFlag && !gameFlag && inCombat {
                endCombatPull(now: now)
            }

        case "33":
            // ActorControl wipe (`40000005` / `40000010`)
            if fields.count > 3 && (fields[3] == "40000005" || fields[3] == "40000010") {
                inGameCombatFlag = false
                inACTCombatFlag = false
                resetForWipe(now: now)
            }

        case "20":
            // StartsUsing (`20|ts|srcId|src|aid|ability|tgtId|tgt|castTime`)
            guard fields.count > 8 else { return }
            guard isPrimaryPlayer(id: fields[2], name: fields[3]) else { return }
            let aid = Self.normalizeHexId(fields[4])
            let abilityName = fields[5]
            if Self.isItemAction(aid: aid, abilityName: abilityName) || Self.isNonCombatAction(aid: aid, abilityName: abilityName) {
                return
            }
            let castTime = Double(fields[8]) ?? 0.0
            activeCastStartedAt = now
            activeCastDuration = castTime
            activeCastAbilityId = aid
            // Prepull casts (e.g. Rainbow Drip -4s, Holy Spirit -1.75s) can arm the opener immediately!
            if let def = activeOpener, !drillCompleted, drillStepIndex == 0,
               def.steps[0].abilityIds.contains(aid) {
                drillFeedbackText = "Prepull casting \(def.steps[0].label)..."
                drillFeedbackKind = .neutral
                emitSnapshot(now: now)
            }

        case "23":
            // CancelAction (`23|ts|srcId|...`)
            guard fields.count > 2 else { return }
            if isPrimaryPlayer(id: fields[2], name: fields.count > 3 ? fields[3] : "") {
                activeCastStartedAt = nil
                activeCastDuration = 0.0
                activeCastAbilityId = ""
            }

        case "21", "22":
            // Ability / AOEAbility (`21|ts|srcId|src|aid|ability|tgtId|tgt|...`)
            guard fields.count > 5 else { return }
            guard isPrimaryPlayer(id: fields[2], name: fields[3]) else { return }
            let aid = Self.normalizeHexId(fields[4])
            let abilityName = fields[5]
            let targetId = fields.count > 6 ? fields[6].uppercased() : ""
            // Ignore auto-attacks (`7` attack, `8` shot)
            if aid == "7" || aid == "8" { return }
            // Track AoE / passive-extension casts BEFORE dedup so multi-target `22` hits always mark AoE mode!
            if code == "22" || Self.aoeOrPassiveRefreshIds.contains(aid) {
                lastAoEOrPassiveRefreshAt = now
            }
            // Deduplicate multi-target `22` AOE hits within 0.35s
            if let prev = recentCastDedup[aid], now.timeIntervalSince(prev) < 0.35 {
                return
            }
            recentCastDedup[aid] = now
            handleSelfAbility(aid: aid, abilityName: abilityName, targetId: targetId, isAOELine: code == "22", now: now)

        case "26":
            // GainsEffect (`26|ts|effectId|effect|dur|srcId|src|tgtId|tgt|count`)
            guard fields.count > 8 else { return }
            let efId = Self.normalizeHexId(fields[2])
            let dur = Double(fields[4]) ?? 15.0
            let srcIsSelf = isPrimaryPlayer(id: fields[5], name: fields[6])
            let tgtId = fields[7].uppercased()
            let tgtIsSelf = isPrimaryPlayer(id: tgtId, name: fields[8])
            if srcIsSelf || tgtIsSelf {
                handleSelfGainsEffect(efId: efId, duration: dur, targetId: tgtId, srcIsSelf: srcIsSelf, tgtIsSelf: tgtIsSelf, now: now)
            }

        case "30":
            // LosesEffect (`30|ts|effectId|effect|dur|srcId|src|tgtId|tgt|count`)
            guard fields.count > 7 else { return }
            let efId = Self.normalizeHexId(fields[2])
            let srcIsSelf = isPrimaryPlayer(id: fields[5], name: fields[6])
            let tgtId = fields[7].uppercased()
            let tgtIsSelf = isPrimaryPlayer(id: tgtId, name: fields.count > 8 ? fields[8] : "")
            if srcIsSelf || tgtIsSelf {
                handleSelfLosesEffect(efId: efId, targetId: tgtId, srcIsSelf: srcIsSelf, tgtIsSelf: tgtIsSelf, now: now)
            }

        default:
            break
        }
    }

    // MARK: Core Handlers

    private func startPullIfNeeded(now: Date, dummyPull: Bool = false) {
        if !inCombat {
            resetPullCounters(preserveActiveCooldowns: true, now: now)
            inCombat = true
            isDummyPull = dummyPull
            combatStartTime = now
            lastEventTime = now
            // Seed opener grace (+8s) ONLY for CDs that are currently ready (NEVER overwrite an active cooldown from the previous dungeon pack!)
            for (k, var st) in cdStates {
                if st.activeMaxCharges > 1 {
                    if st.charges >= Double(st.activeMaxCharges) {
                        st.charges = Double(st.activeMaxCharges)
                        st.lastChargeSyncAt = now
                        st.cappedSince = now.addingTimeInterval(8.0)
                    }
                } else {
                    if st.readyAt == nil || (st.readyAt! <= now) {
                        st.readyAt = now.addingTimeInterval(8.0)
                    }
                }
                cdStates[k] = st
            }
            emitSnapshot(now: now)
        }
    }

    private func endCombatPull(now: Date) {
        guard inCombat else { return }
        finalizePullIfNeeded(now: now)
        inCombat = false
        isDummyPull = false
        lastCombatEndedAt = now
        emitSnapshot(now: now)
    }

    /// Silently updates cooldown timers when a player pre-pops a tracked CD right before combat starts (e.g. Inner Release / Fight or Flight / Meikyo prepull) without starting combat.
    private func recordOutOfCombatCooldownUse(aid: String, now: Date) {
        for (name, var st) in cdStates where st.spec.abilityIds.contains(aid) {
            if st.activeMaxCharges > 1 {
                syncCDCharges(state: &st, now: now)
                st.charges = max(0.0, st.charges - 1.0)
                st.cappedSince = nil
                st.lastChargeSyncAt = now
                st.readyAt = st.charges >= 1.0 ? now : now.addingTimeInterval((1.0 - st.charges) * st.spec.cooldown)
            } else {
                st.readyAt = now.addingTimeInterval(st.spec.cooldown)
            }
            st.lastUsedAt = now
            cdStates[name] = st
        }
    }

    private func handleSelfAbility(aid: String, abilityName: String, targetId: String, isAOELine: Bool = false, now: Date) {
        let isItem = Self.isItemAction(aid: aid, abilityName: abilityName)
        let isNonCombat = Self.isNonCombatAction(aid: aid, abilityName: abilityName)

        // Never trigger combat or track ABC on items (food, prisms, potions) or system actions (Teleport, Return, Sprint, Mount) out of combat!
        if !inCombat {
            if isItem || isNonCombat || Self.drillNeutralIds.contains(aid) {
                return
            }
            // Still record pre-pull self-buff cooldowns (e.g. Inner Release / Meikyo / Infuriate / Fight or Flight) so we NEVER flag false drift when combat starts 1s later!
            recordOutOfCombatCooldownUse(aid: aid, now: now)
            // Only auto-start a pull (e.g. Striking Dummy or first hit before 260 arrives) when hitting an actual NPC/Enemy/Dummy (`40xxxxxx`)!
            let targetingHostileNPC = targetId.hasPrefix("4")
            let recentEndCooldown = lastCombatEndedAt.map { now.timeIntervalSince($0) < 2.0 } ?? false
            guard targetingHostileNPC && !recentEndCooldown else {
                return
            }
            startPullIfNeeded(now: now, dummyPull: !inGameCombatFlag)
        }

        // In-combat items (e.g. Grade Gemdraught Tincture) & non-combat utility (Sprint/Variant) are neutral oGCD weaves — never GCDs!
        if isItem || isNonCombat {
            weavesSinceLastGCD += 1
            lastEventTime = now
            return
        }

        // Belt-and-suspenders synced level inference if player casts a lower-tier synced skill mid-dungeon
        inferSyncedLevelFromAction(aid)

        lastEventTime = now
        recentPlayerActionTimes[aid] = now

        let isOGCD = Self.knownOGCDIds.contains(aid)

        // 1. ABC GCD Uptime & oGCD Weave Clip Detection
        var detectedClipDelta: Double = 0.0
        if isOGCD {
            weavesSinceLastGCD += 1
        } else {
            gcdCount += 1
            // Determine expected slot duration for this GCD (adapts to player's real Skill/Spell Speed!)
            let isSpecialRecast = Self.specialGCDRecasts[aid] != nil
            var slot = Self.specialGCDRecasts[aid] ?? observedBaseGCD
            if aid == "8780", activeProcs["E5F"] != nil {
                // Instant Rainbow Bright Rainbow Drip uses a normal base GCD recast
                slot = observedBaseGCD
            }
            if activeCastAbilityId == aid, activeCastDuration > 0 {
                slot = max(slot, activeCastDuration + 0.08)
            }

            if let prevTime = lastGCDTime {
                let actualGap = now.timeIntervalSince(prevTime)
                let prevWasSpecial = Self.specialGCDRecasts[lastGCDAbilityId] != nil
                // Dynamically learn player's real base GCD (e.g. 2.40s SkS WAR / 2.12s MNK) from clean standard GCDs
                if !prevWasSpecial && actualGap >= 1.95 && actualGap <= 2.52 && weavesSinceLastGCD <= 1 {
                    if observedBaseGCD >= 2.49 {
                        observedBaseGCD = actualGap
                    } else {
                        // Gentle EMA weighted toward lower clean GCDs so speed gear is respected accurately
                        observedBaseGCD = max(1.95, min(2.50, observedBaseGCD * 0.75 + actualGap * 0.25))
                    }
                    if !isSpecialRecast {
                        slot = max(observedBaseGCD, (activeCastAbilityId == aid && activeCastDuration > 0) ? (activeCastDuration + 0.08) : observedBaseGCD)
                    }
                }

                let expected = min(lastGCDExpectedSlot, prevWasSpecial ? lastGCDExpectedSlot : observedBaseGCD)
                if actualGap > expected + 0.16 && actualGap < expected + 1.45 && weavesSinceLastGCD > 0 {
                    // Classic oGCD weave clip!
                    let clip = actualGap - expected
                    detectedClipDelta = clip
                    weaveClipCount += 1
                    worstClipSeconds = max(worstClipSeconds, clip)
                    deadGCDSeconds += clip
                    activeGCDSeconds += expected
                    transientNudge = (
                        CoachNudge(tag: "CLIP", message: String(format: "Clipped GCD +%.2fs (%d weaves)", clip, weavesSinceLastGCD), urgency: .warn),
                        now.addingTimeInterval(4.0)
                    )
                } else if actualGap > expected + 0.12 {
                    let dead = actualGap - expected
                    deadGCDSeconds += dead
                    activeGCDSeconds += expected
                } else {
                    activeGCDSeconds += min(actualGap, expected)
                }
            } else {
                // Account for any initial delay between combat start and first GCD (beyond 1.5s pull grace)
                if let start = combatStartTime {
                    let preFirstDead = max(0.0, now.timeIntervalSince(start) - 1.5)
                    deadGCDSeconds += preFirstDead
                }
                activeGCDSeconds += slot
            }

            lastGCDTime = now
            lastGCDAbilityId = aid
            lastGCDExpectedSlot = slot
            weavesSinceLastGCD = 0
            activeCastStartedAt = nil
            activeCastDuration = 0.0
            activeCastAbilityId = ""
        }

        // 2. Cooldown Drift (Shared-CD & Multi-Charge Aware!) & 2-Minute Burst Alignment
        let burstState = queryPartyBurstState?()
        let inPartyBurst = !(burstState?.activeBuffs.isEmpty ?? true)
        for (name, var st) in cdStates {
            var modified = false
            // 2a. Handle CD-reduction triggers (e.g. WAR Fell Cleave / Inner Chaos / Decimate / Chaotic Cyclone -> -5s Infuriate)
            if let reductionSecs = st.spec.cdReductionTriggers[aid] {
                if st.activeMaxCharges > 1 {
                    syncCDCharges(state: &st, now: now)
                    let maxC = Double(st.activeMaxCharges)
                    let prevC = st.charges
                    st.charges = min(maxC, st.charges + reductionSecs / st.spec.cooldown)
                    if prevC < maxC && st.charges >= maxC {
                        st.cappedSince = now
                    }
                    st.lastChargeSyncAt = now
                } else if let readyAt = st.readyAt {
                    st.readyAt = readyAt.addingTimeInterval(-reductionSecs)
                }
                modified = true
            }

            // 2b. Handle direct use of this CD (including ANY shared-cooldown sibling ability!)
            if st.spec.abilityIds.contains(aid) {
                if st.activeMaxCharges > 1 {
                    syncCDCharges(state: &st, now: now)
                    // Multi-charge CDs ONLY drift if ALL charges were capped (`cappedSince != nil`)!
                    // Using 1+ charge keeps the cooldown rolling -> ZERO drift while recharging!
                    if let cap = st.cappedSince, now > cap {
                        let drift = now.timeIntervalSince(cap)
                        if drift > 1.0 && drift < 120.0 {
                            st.totalDrift += drift
                        }
                    }
                    st.charges = max(0.0, st.charges - 1.0)
                    st.cappedSince = nil
                    st.lastChargeSyncAt = now
                    st.readyAt = st.charges >= 1.0 ? now : now.addingTimeInterval((1.0 - st.charges) * st.spec.cooldown)
                } else {
                    if let readyAt = st.readyAt, now > readyAt {
                        let drift = now.timeIntervalSince(readyAt)
                        if drift > 1.0 && drift < 120.0 {
                            st.totalDrift += drift
                        }
                    }
                    st.readyAt = now.addingTimeInterval(st.spec.cooldown)
                }
                st.uses += 1
                st.lastUsedAt = now
                if st.spec.isBurstCD {
                    burstTotalMajorCDs += 1
                    if inPartyBurst {
                        st.burstAlignedUses += 1
                        burstAlignedCount += 1
                    }
                }
                modified = true
            }
            if modified {
                cdStates[name] = st
            }
        }

        // 3. 1-2-3 Combo Hygiene (e.g. PLD Fast -> Riot -> Royal)
        if !isOGCD {
            if let req = Self.comboRequires[aid] {
                let valid = (lastComboActionId == req.requiredPrev) && (lastComboAt.map { now.timeIntervalSince($0) < 30.0 } ?? false)
                if !valid {
                    brokenCombos += 1
                    transientNudge = (
                        CoachNudge(tag: "COMBO", message: "Broken combo on \(req.name)!", urgency: .warn),
                        now.addingTimeInterval(4.0)
                    )
                }
                lastComboActionId = aid
                lastComboAt = now
            } else if Self.comboStarters.contains(aid) {
                lastComboActionId = aid
                lastComboAt = now
            }
        }

        // 3b. Continuous Mid-Fight Priority Advisor State Updates (PLD / SGE / PCT)
        updateLivePriorityStateForAbility(aid: aid, now: now)

        // 4. Mode 1: Guided Opener Drill Progression
        if activeOpener != nil && !drillCompleted {
            processOpenerDrillAction(aid: aid, abilityName: abilityName, clipDelta: detectedClipDelta, now: now)
        }

        emitSnapshot(now: now)
    }

    private func handleSelfGainsEffect(efId: String, duration: Double, targetId: String, srcIsSelf: Bool, tgtIsSelf: Bool, now: Date) {
        let causedByAoEOrPassive = lastAoEOrPassiveRefreshAt.map { now.timeIntervalSince($0) <= 1.5 } ?? false

        // Track DoTs (srcIsSelf, per-target!) & upkeep self-buffs (tgtIsSelf)
        for (name, var st) in dotStates {
            guard st.spec.statusIds.contains(efId) else { continue }
            if st.spec.isSelfBuff ? tgtIsSelf : srcIsSelf {
                accountDoTUptime(state: &st, now: now)
                // Determine existing remaining time on THIS specific target (for DoTs) or self (for self-buffs).
                // Never flag early-refresh when:
                // 1) Multi-dotting a different enemy targetId, OR
                // 2) Caused by an AoE combo / passive buff extension (e.g. Mythril Tempest, Inner Release +10s, Four-Point Fury, Whorl of Death)!
                let existingOnSameTarget: Date? = st.spec.isSelfBuff ? st.activeUntil : st.targetActiveUntil[targetId]
                if !causedByAoEOrPassive, let existingUntil = existingOnSameTarget, existingUntil > now {
                    let remaining = existingUntil.timeIntervalSince(now)
                    if remaining > st.spec.earlyClipThreshold {
                        st.earlyClips += 1
                        transientNudge = (
                            CoachNudge(tag: "DOT", message: String(format: "Early refresh on %@ (%.1fs left)", name, remaining), urgency: .warn),
                            now.addingTimeInterval(4.0)
                        )
                    }
                }
                let newUntil = now.addingTimeInterval(max(duration, 3.0))
                if !st.spec.isSelfBuff && !targetId.isEmpty {
                    st.targetActiveUntil[targetId] = newUntil
                    // Keep global `activeUntil` as the freshest active DoT across live targets
                    if let cur = st.activeUntil {
                        st.activeUntil = max(cur, newUntil)
                    } else {
                        st.activeUntil = newUntil
                    }
                } else {
                    st.activeUntil = newUntil
                }
                st.lastTickAccountedAt = now
                dotStates[name] = st
                emitSnapshot(now: now)
            }
        }

        // Track Ready procs on self
        if tgtIsSelf, let proc = Self.trackedProcs[efId] {
            activeProcs[efId] = (proc.name, now.addingTimeInterval(max(duration, 3.0)))
        }
        // Track live combat buffs for Mid-Fight Priority Advisor across ALL 21 jobs
        if tgtIsSelf {
            if RotationJobDatabase.trackedLiveBuffIds.contains(efId) {
                activeSelfBuffs[efId] = now.addingTimeInterval(max(duration, 3.0))
                if efId == "BCB" && pldBladeStage == 0 { pldBladeStage = 1 }
                if (efId == "7B4" || efId == "7CC") && drkDeliriumStage == 0 { drkDeliriumStage = 1 }
                if efId == "E56" && vprReawakenStage == 0 { vprReawakenStage = 1 }
                if efId == "E60" && pctHammerStage == 0 { pctHammerStage = 1 }
                if efId == "E5B" { pctLastElementalStep = 1 }
                if efId == "E5C" { pctLastElementalStep = 2 }
                emitSnapshot(now: now)
            }
        }
    }

    private func handleSelfLosesEffect(efId: String, targetId: String, srcIsSelf: Bool, tgtIsSelf: Bool, now: Date) {
        for (name, var st) in dotStates {
            guard st.spec.statusIds.contains(efId) else { continue }
            if st.spec.isSelfBuff ? tgtIsSelf : srcIsSelf {
                accountDoTUptime(state: &st, now: now)
                if !st.spec.isSelfBuff && !targetId.isEmpty {
                    st.targetActiveUntil.removeValue(forKey: targetId)
                    // Recompute global activeUntil from any remaining dotted targets
                    st.activeUntil = st.targetActiveUntil.values.filter { $0 > now }.max()
                } else {
                    st.activeUntil = nil
                }
                st.lastTickAccountedAt = now
                dotStates[name] = st
                emitSnapshot(now: now)
            }
        }

        if tgtIsSelf, activeSelfBuffs.removeValue(forKey: efId) != nil {
            if efId == "558" || efId == "559" {
                if pldBladeStage > 0 { pldBladeStage = 0 }
            } else if efId == "7B4" || efId == "7CC" {
                drkDeliriumStage = 0
            } else if efId == "E56" {
                vprReawakenStage = 0
            } else if efId == "E60" {
                pctHammerStage = 0
            } else if efId == "E5B" || efId == "E5C" {
                if activeSelfBuffs["E5B"] == nil && activeSelfBuffs["E5C"] == nil {
                    pctLastElementalStep = 0
                }
            }
            emitSnapshot(now: now)
        }

        // Check if a tracked Ready proc expired unused!
        if tgtIsSelf, let proc = Self.trackedProcs[efId], activeProcs.removeValue(forKey: efId) != nil {
            let wasConsumed = proc.consumers.contains { cid in
                recentPlayerActionTimes[cid].map { now.timeIntervalSince($0) < 1.5 } ?? false
            }
            if !wasConsumed && inCombat {
                expiredProcs += 1
                transientNudge = (
                    CoachNudge(tag: "PROC", message: "Expired unused proc: \(proc.name)!", urgency: .warn),
                    now.addingTimeInterval(4.5)
                )
                emitSnapshot(now: now)
            }
        }
    }

    private func accountDoTUptime(state: inout DoTState, now: Date) {
        guard let last = state.lastTickAccountedAt, let until = state.activeUntil else { return }
        if until > last {
            let activeEnd = min(now, until)
            if activeEnd > last {
                state.totalUptimeSeconds += activeEnd.timeIntervalSince(last)
            }
        }
        state.lastTickAccountedAt = now
    }

    // MARK: Mode 1 — Opener Drill State Machine

    private func processOpenerDrillAction(aid: String, abilityName: String, clipDelta: Double, now: Date) {
        guard let def = activeOpener, drillStepIndex < def.steps.count else { return }

        // Ignore neutral defensive/heal/potion skills so real raid utility never breaks a drill!
        if Self.drillNeutralIds.contains(aid) { return }

        let current = def.steps[drillStepIndex]

        // 1. Exact match on current step!
        if current.abilityIds.contains(aid) {
            if drillStartedAt == nil { drillStartedAt = now }
            drillCorrect += 1
            drillStreak += 1
            if clipDelta > 0 {
                drillWeaveClips += 1
                drillFeedbackText = String(format: "Good %@ — clipped GCD +%.2fs", current.label, clipDelta)
                drillFeedbackKind = .warn
            } else {
                drillFeedbackText = "✓ \(current.label)!"
                drillFeedbackKind = .good
            }
            drillStepIndex += 1
            checkDrillCompletion()
            return
        }

        // 2. Smart recovery: if player skipped optional weave(s) (or prepull step 0) and hit the next GCD cleanly!
        let lookaheadEnd = min(def.steps.count, drillStepIndex + 4)
        for nextIdx in (drillStepIndex + 1)..<lookaheadEnd {
            if def.steps[nextIdx].abilityIds.contains(aid) {
                var skippedLabels: [String] = []
                for skipped in drillStepIndex..<nextIdx {
                    let s = def.steps[skipped]
                    skippedLabels.append(s.label)
                    if s.isWeave {
                        drillMissedWeaves += 1
                    } else {
                        drillMistakes += 1
                    }
                }
                if drillStartedAt == nil { drillStartedAt = now }
                drillCorrect += 1
                drillStreak = 1
                drillFeedbackText = "Skipped \(skippedLabels.joined(separator: ", ")) -> \(def.steps[nextIdx].label)"
                drillFeedbackKind = .warn
                drillStepIndex = nextIdx + 1
                checkDrillCompletion()
                return
            }
        }

        // 3. Genuine wrong skill pressed
        if drillStartedAt != nil || drillStepIndex > 0 {
            drillMistakes += 1
            drillStreak = 0
            let usedName = abilityName.isEmpty ? aid : abilityName
            drillFeedbackText = "Wrong: used \(usedName) — expected \(current.label)"
            drillFeedbackKind = .warn
        }
    }

    private func checkDrillCompletion() {
        guard let def = activeOpener, drillStepIndex >= def.steps.count else { return }
        drillCompleted = true
        let total = max(1, def.steps.count)
        let penalty = Double(drillMistakes * 2 + drillMissedWeaves + drillWeaveClips)
        let score = max(0.0, (Double(drillCorrect) - penalty * 0.5) / Double(total) * 100.0)
        let grade: String
        if score >= 92.0 && drillMistakes == 0 { grade = "S" }
        else if score >= 82.0 { grade = "A" }
        else if score >= 68.0 { grade = "B" }
        else { grade = "C" }
        drillLastGrade = grade
        drillFeedbackText = "Opener Complete — Grade \(grade) (\(drillCorrect)/\(total) hit, \(drillMistakes) err, \(drillMissedWeaves) missed weaves)"
        drillFeedbackKind = (grade == "S" || grade == "A") ? .good : .warn
    }

    // MARK: Mode 3 — Local XIVAnalysis Lite Report Generation

    @discardableResult
    func finalizePullIfNeeded(now: Date = Date()) -> PullRotationReport? {
        guard inCombat, let start = combatStartTime, gcdCount >= 3 else { return nil }
        let duration = max(1.0, (lastEventTime ?? now).timeIntervalSince(start))
        let report = buildReport(now: lastEventTime ?? now, duration: duration)
        combatStartTime = nil
        recentReports.insert(report, at: 0)
        if recentReports.count > 10 { recentReports.removeLast() }
        onReportUpdated?()
        return report
    }

    /// Returns a live preview report of the current pull (if active) plus all completed pulls.
    func allReportsIncludingLive(now: Date = Date()) -> [PullRotationReport] {
        var list = recentReports
        if inCombat, let start = combatStartTime, gcdCount >= 2 {
            let dur = max(1.0, now.timeIntervalSince(start))
            list.insert(buildReport(now: now, duration: dur), at: 0)
        }
        return list
    }

    /// Computes true real-time ABC GCD uptime %, including ongoing idle dead time since the last GCD.
    private func liveABCStats(now: Date) -> (uptimePct: Double, totalDeadSeconds: Double) {
        let isActivelyCasting = activeCastStartedAt.map {
            now.timeIntervalSince($0) <= max(activeCastDuration + 0.6, 1.5)
        } ?? false

        var liveIdleDead = 0.0
        if inCombat && !isActivelyCasting {
            if let lastGCD = lastGCDTime {
                liveIdleDead = max(0.0, now.timeIntervalSince(lastGCD) - lastGCDExpectedSlot - 0.15)
            } else if let start = combatStartTime {
                liveIdleDead = max(0.0, now.timeIntervalSince(start) - 1.5)
            }
        }

        let totalDead = deadGCDSeconds + liveIdleDead
        if gcdCount > 0 {
            let denom = max(0.1, activeGCDSeconds + totalDead)
            return (min(100.0, (activeGCDSeconds / denom) * 100.0), totalDead)
        } else {
            return (liveIdleDead > 0.0 ? 0.0 : 100.0, totalDead)
        }
    }

    private func buildReport(now: Date, duration: Double) -> PullRotationReport {
        // Compute GCD Uptime % (including any trailing idle time)
        let (uptimePct, totalDead) = liveABCStats(now: now)

        // Cooldown efficiency table (charge-aware & cross-pack aware!)
        var cdRows: [CooldownReportRow] = []
        for (_, var st) in cdStates.sorted(by: { $0.value.spec.cooldown > $1.value.spec.cooldown }) {
            let onCDEntirePull = (st.uses == 0) && (st.activeMaxCharges == 1) && (st.readyAt.map { $0 > now } ?? false)
            let possible = onCDEntirePull ? 0 : max(1, Int(floor(duration / st.spec.cooldown)) + 1)
            var finalDrift = st.totalDrift
            if st.activeMaxCharges > 1 {
                syncCDCharges(state: &st, now: now)
                if let cap = st.cappedSince, now > cap {
                    finalDrift += min(now.timeIntervalSince(cap), st.spec.cooldown)
                }
            } else if let readyAt = st.readyAt, now > readyAt {
                finalDrift += min(now.timeIntervalSince(readyAt), st.spec.cooldown)
            }
            let avgDrift = st.uses > 0 ? (finalDrift / Double(st.uses)) : finalDrift
            cdRows.append(CooldownReportRow(
                name: st.spec.name,
                uses: st.uses,
                possibleUses: possible,
                avgDriftSeconds: avgDrift,
                totalDriftSeconds: finalDrift,
                burstAlignedUses: st.burstAlignedUses
            ))
        }

        // DoT & Self-Buff Uptime table
        var dotRows: [DoTReportRow] = []
        for (_, var st) in dotStates.sorted(by: { $0.key < $1.key }) {
            accountDoTUptime(state: &st, now: now)
            let pct = min(100.0, (st.totalUptimeSeconds / max(1.0, duration)) * 100.0)
            let dropped = max(0.0, duration - st.totalUptimeSeconds)
            dotRows.append(DoTReportRow(
                name: st.spec.name,
                uptimePct: pct,
                droppedSeconds: dropped,
                earlyClips: st.earlyClips
            ))
        }

        // Compute Top 3 Concrete Fixes ranked by DPS impact
        var fixCandidates: [(score: Double, text: String)] = []
        if uptimePct < 96.0 {
            fixCandidates.append((
                (98.0 - uptimePct) * 3.0,
                String(format: "Keep your GCD rolling — %.1f%% ABC uptime (%.1fs dead time; target 98%%+)", uptimePct, totalDead)
            ))
        }
        for row in cdRows {
            let missed = max(0, row.possibleUses - row.uses)
            if missed > 0 || row.totalDriftSeconds >= 6.0 {
                let weight = Double(missed) * 25.0 + row.totalDriftSeconds
                fixCandidates.append((
                    weight,
                    String(format: "Use %@ on cooldown — %d/%d uses (drifted +%.1fs total)", row.name, row.uses, row.possibleUses, row.totalDriftSeconds)
                ))
            }
        }
        for row in dotRows {
            if row.uptimePct < 90.0 && duration >= 20.0 {
                fixCandidates.append((
                    (95.0 - row.uptimePct) * 2.2,
                    String(format: "Keep %@ ticking — %.1f%% uptime (%.1fs dropped)", row.name, row.uptimePct, row.droppedSeconds)
                ))
            } else if row.earlyClips >= 2 {
                fixCandidates.append((
                    Double(row.earlyClips) * 8.0,
                    "Avoid early-clipping \(row.name) — refreshed early \(row.earlyClips)x (refresh below 3.5s)"
                ))
            }
        }
        if weaveClipCount >= 2 {
            fixCandidates.append((
                Double(weaveClipCount) * 7.0,
                String(format: "Clean up oGCD weaving — %d GCD clips (worst +%.2fs; max 2 oGCDs per 2.5s GCD)", weaveClipCount, worstClipSeconds)
            ))
        }
        if brokenCombos > 0 {
            fixCandidates.append((
                Double(brokenCombos) * 15.0,
                "Finish 1-2-3 combos cleanly — \(brokenCombos) broken combo(s) detected"
            ))
        }
        if expiredProcs > 0 {
            fixCandidates.append((
                Double(expiredProcs) * 14.0,
                "Spend Ready procs before expiry — \(expiredProcs) proc(s) fell off unused"
            ))
        }

        let topFixes = fixCandidates
            .sorted { $0.score > $1.score }
            .prefix(3)
            .map(\.text)
        let finalFixes = topFixes.isEmpty
            ? ["Clean pull! Strong ABC uptime, crisp weaves, and tight cooldown alignment."]
            : Array(topFixes)

        // Overall Pull Grade (S / A / B / C / D)
        var points = 100.0
        points -= max(0.0, 98.0 - uptimePct) * 1.8
        points -= Double(weaveClipCount) * 2.5
        points -= Double(brokenCombos) * 6.0
        points -= Double(expiredProcs) * 5.0
        for row in cdRows where row.uses < row.possibleUses {
            points -= Double(row.possibleUses - row.uses) * 6.0
        }
        for row in dotRows where duration >= 20.0 && row.uptimePct < 92.0 {
            points -= (92.0 - row.uptimePct) * 0.6
        }
        let grade: String
        if points >= 92.0 { grade = "S" }
        else if points >= 82.0 { grade = "A" }
        else if points >= 70.0 { grade = "B" }
        else if points >= 55.0 { grade = "C" }
        else { grade = "D" }

        let openerSummary: String? = drillLastGrade.map {
            "\(activeOpener?.title ?? primaryPlayerJob) — Grade \($0) (\(drillCorrect)/\(activeOpener?.steps.count ?? 0) steps, \(drillMistakes) err, \(drillMissedWeaves) missed weaves)"
        }

        return PullRotationReport(
            id: UUID(),
            timestamp: now,
            job: primaryPlayerJob,
            zoneName: activeZoneName.isEmpty ? "Striking Dummy / Field" : activeZoneName,
            durationSeconds: duration,
            grade: grade,
            gcdCount: gcdCount,
            gcdUptimePct: uptimePct,
            deadGCDSeconds: totalDead,
            weaveClipCount: weaveClipCount,
            worstClipSeconds: worstClipSeconds,
            burstAlignedCount: burstAlignedCount,
            burstTotalMajorCDs: burstTotalMajorCDs,
            brokenCombos: brokenCombos,
            expiredProcs: expiredProcs,
            cooldownRows: cdRows,
            dotRows: dotRows,
            openerDrillSummary: openerSummary,
            topFixes: finalFixes
        )
    }

    // MARK: Snapshot & Live Nudges

    func currentSnapshot(now: Date = Date()) -> RotationCoachSnapshot {
        // Safety auto-end for Striking Dummy pulls (or stale non-game combat) after 12s of inactivity
        if inCombat && (isDummyPull || !inGameCombatFlag),
           let lastEv = lastEventTime, now.timeIntervalSince(lastEv) > 12.0 {
            finalizePullIfNeeded(now: lastEv)
            inCombat = false
            isDummyPull = false
            lastCombatEndedAt = now
        }

        let combatSecs = combatStartTime.map { max(0.0, now.timeIntervalSince($0)) } ?? 0.0
        let (uptimePct, _) = liveABCStats(now: now)

        // Live 2-Min Burst Window Cue
        var burstText = ""
        var burstLive = false
        if let state = queryPartyBurstState?() {
            if !state.activeBuffs.isEmpty {
                burstLive = true
                burstText = "BURST NOW (\(state.activeBuffs.prefix(2).joined(separator: " + ")))"
            } else if let nextIn = state.nextBurstIn, nextIn > 0, nextIn <= 15.0 {
                burstText = String(format: "2m Burst in %ds — Pool!", Int(ceil(nextIn)))
            }
        }

        // Live Fundamentals Nudges (DoT expiry, CD Drift, Expiring Procs, Transient Clip/Combo)
        var nudges: [CoachNudge] = []
        if inCombat {
            // 1. DoT / Self-Buff expiry warning (< 3.5s) or dropped (> 2s)
            for (_, st) in dotStates.sorted(by: { $0.key < $1.key }) where st.spec.refreshThreshold > 0 {
                if let until = st.activeUntil {
                    let rem = until.timeIntervalSince(now)
                    if rem <= 0 {
                        nudges.append(CoachNudge(tag: "DOT", message: "Reapply \(st.spec.name) (DROPPED!)", urgency: .warn))
                    } else if rem <= st.spec.refreshThreshold {
                        nudges.append(CoachNudge(tag: "DOT", message: String(format: "Refresh %@ (%.1fs)", st.spec.name, rem), urgency: .warn))
                    }
                } else if combatSecs >= 6.0 {
                    nudges.append(CoachNudge(tag: "DOT", message: "Apply \(st.spec.name)!", urgency: .warn))
                }
            }

            // 2. Cooldown Drift Nudges (> 2.5s off CD for 1-charge, or > 2.5s CAPPED at max charges for multi-charge!)
            for (_, var st) in cdStates.sorted(by: { $0.value.spec.cooldown > $1.value.spec.cooldown }) {
                if st.activeMaxCharges > 1 {
                    syncCDCharges(state: &st, now: now)
                    if let cap = st.cappedSince, now > cap {
                        let drift = now.timeIntervalSince(cap)
                        if drift >= 2.5 {
                            nudges.append(CoachNudge(
                                tag: "DRIFT",
                                message: String(format: "%@ CAPPED (%d/%d)! (+%.1fs)", st.spec.name, st.activeMaxCharges, st.activeMaxCharges, drift),
                                urgency: .warn
                            ))
                        }
                    }
                } else if let readyAt = st.readyAt, now > readyAt {
                    let drift = now.timeIntervalSince(readyAt)
                    if drift >= 2.5 {
                        nudges.append(CoachNudge(
                            tag: "DRIFT",
                            message: String(format: "Use %@! (+%.1fs drift)", st.spec.name, drift),
                            urgency: .warn
                        ))
                    }
                }
            }

            // 3. Expiring Ready Procs (< 4.0s left)
            for (_, p) in activeProcs {
                let rem = p.expiresAt.timeIntervalSince(now)
                if rem > 0.2 && rem <= 4.0 {
                    nudges.append(CoachNudge(
                        tag: "PROC",
                        message: String(format: "Spend %@ (%.1fs)", p.name, rem),
                        urgency: .warn
                    ))
                }
            }
        }

        // 4. Recent transient clip/combo/early-refresh nudge
        if let t = transientNudge, t.expiresAt > now {
            nudges.append(t.nudge)
        }

        // Mode 1 Drill Snapshot
        let drillSnap: OpenerDrillSnapshot? = activeOpener.map { def in
            let prev = drillStepIndex > 0 ? def.steps[drillStepIndex - 1] : nil
            let cur = drillStepIndex < def.steps.count ? def.steps[drillStepIndex] : nil
            let nxt = (drillStepIndex + 1) < def.steps.count ? def.steps[drillStepIndex + 1] : nil
            let after = (drillStepIndex + 2) < def.steps.count ? def.steps[drillStepIndex + 2] : nil
            return OpenerDrillSnapshot(
                isActive: true,
                isCompleted: drillCompleted,
                job: def.job,
                title: def.title,
                totalSteps: def.steps.count,
                currentIndex: drillStepIndex,
                previousStep: prev,
                currentStep: cur,
                nextStep: nxt,
                afterNextStep: after,
                correctCount: drillCorrect,
                mistakeCount: drillMistakes,
                missedWeaveCount: drillMissedWeaves,
                weaveClipCount: drillWeaveClips,
                streak: drillStreak,
                feedbackText: drillFeedbackText,
                feedbackKind: drillFeedbackKind,
                grade: drillLastGrade
            )
        }

        // Mode 2b: Continuous Mid-Fight Priority Advisor (active whenever in combat & not in an uncompleted opener drill)
        let isDrillRunning = (activeOpener != nil && !drillCompleted)
        let priority: LivePriorityAdvice? = (inCombat && !isDrillRunning)
            ? computeLivePriorityAdvice(now: now, burstLive: burstLive, nextBurstIn: queryPartyBurstState?().nextBurstIn)
            : nil

        return RotationCoachSnapshot(
            enabled: enabled,
            job: primaryPlayerJob,
            inCombat: inCombat,
            combatSeconds: combatSecs,
            gcdUptimePct: uptimePct,
            gcdCount: gcdCount,
            weaveClipCount: weaveClipCount,
            burstCueText: burstText,
            burstIsLive: burstLive,
            drill: drillSnap,
            priorityAdvice: priority,
            nudges: Array(nudges.prefix(4))
        )
    }

    // MARK: Continuous Mid-Fight Priority Advisor (SGE / PLD / PCT + 18-Job Fallback)

    private func updateLivePriorityStateForAbility(aid: String, now: Date) {
        // SGE Phlegma 2-charge recharge tracker (40s/charge, all tiers: Phlegma / II / III)
        if primaryPlayerJob == "SGE" {
            syncSgePhlegmaCharges(now: now)
            if aid == "5EF9" || aid == "5EF3" || aid == "5EE1" { // Phlegma III / II / I
                sgePhlegmaCharges = max(0.0, sgePhlegmaCharges - 1.0)
            } else if aid == "5EE2" { // Eukrasia
                activeSelfBuffs["A2E"] = now.addingTimeInterval(15.0)
            } else if aid == "5EFA" || aid == "5EF4" || aid == "5EE5" { // Eukrasian Dosis III / II / I
                activeSelfBuffs.removeValue(forKey: "A2E")
            }
        }

        // PLD Blades & Proc instant-consume updates
        if primaryPlayerJob == "PLD" {
            switch aid {
            case "9039", "1CD7": pldBladeStage = 1          // Imperator / Requiescat -> Confiteor
            case "404B": pldBladeStage = 2                   // Confiteor -> Blade of Faith
            case "6494": pldBladeStage = 3                   // Blade of Faith -> Blade of Truth
            case "6495": pldBladeStage = 4                   // Blade of Truth -> Blade of Valor
            case "6496": pldBladeStage = 0                   // Blade of Valor -> done
            case "14": activeSelfBuffs["4C"] = now.addingTimeInterval(20.0) // Fight or Flight
            case "404C": activeProcs.removeValue(forKey: "76E")
            case "9036": activeProcs.removeValue(forKey: "EF3")
            case "9037": activeProcs.removeValue(forKey: "EF4")
            case "1CD8": activeProcs.removeValue(forKey: "A71")
            case "DD2":  activeProcs.removeValue(forKey: "F07")
            case "903A": activeProcs.removeValue(forKey: "EF7")
            default: break
            }
        }

        // PCT Canvas, Hammer, and Combo state updates
        if primaryPlayerJob == "PCT" {
            switch aid {
            // Creature Motifs & Muses
            case "8768", "8769", "876A", "876B": pctHasCreatureCanvas = true
            case "876E", "876F", "8770", "8771": pctHasCreatureCanvas = false
            // Weapon Motif & Muse
            case "876C": pctHasWeaponCanvas = true
            case "8772":
                pctHasWeaponCanvas = false
                pctHammerStage = 1
                activeSelfBuffs["E60"] = now.addingTimeInterval(30.0)
            // Landscape Motif & Starry Muse
            case "876D": pctHasLandscapeCanvas = true
            case "8773":
                pctHasLandscapeCanvas = false
                activeSelfBuffs["E68"] = now.addingTimeInterval(20.0)
            // Hammer combo
            case "8776": pctHammerStage = 2
            case "8777": pctHammerStage = 3
            case "8778":
                pctHammerStage = 0
                activeSelfBuffs.removeValue(forKey: "E60")
                activeProcs.removeValue(forKey: "E60")
            // Subtractive Palette & spenders
            case "877B":
                activeSelfBuffs["E5A"] = now.addingTimeInterval(30.0)
                activeSelfBuffs.removeValue(forKey: "E6A")
                activeProcs.removeValue(forKey: "E6A")
            case "8779":
                activeSelfBuffs.removeValue(forKey: "E61")
                activeProcs.removeValue(forKey: "E61")
            case "8780":
                activeSelfBuffs.removeValue(forKey: "E5F")
                activeProcs.removeValue(forKey: "E5F")
            case "8767":
                activeSelfBuffs.removeValue(forKey: "E6B")
            // RGB / CYM fallback step updates (also synced from Aetherhues E5B/E5C statuses)
            case "875A", "875D": pctLastElementalStep = 1
            case "875B", "875E": pctLastElementalStep = 2
            case "875C", "875F": pctLastElementalStep = 0
            default: break
            }
        }

        // WAR instant-consume updates
        if primaryPlayerJob == "WAR" {
            switch aid {
            case "1CDD": activeSelfBuffs["499"] = now.addingTimeInterval(15.0)
            case "34":   activeSelfBuffs["769"] = now.addingTimeInterval(30.0)
            case "4051": activeSelfBuffs.removeValue(forKey: "769"); activeProcs.removeValue(forKey: "769")
            case "6499": activeSelfBuffs.removeValue(forKey: "A40"); activeProcs.removeValue(forKey: "A40"); activeSelfBuffs["EFA"] = now.addingTimeInterval(20.0)
            case "903D": activeSelfBuffs.removeValue(forKey: "EFA"); activeProcs.removeValue(forKey: "EFA")
            case "903C": activeSelfBuffs.removeValue(forKey: "F3D"); activeProcs.removeValue(forKey: "F3D")
            default: break
            }
        }

        // DRK Delirium chain & Disesteem
        if primaryPlayerJob == "DRK" {
            switch aid {
            case "1CDE": drkDeliriumStage = 1; activeSelfBuffs["7B4"] = now.addingTimeInterval(15.0)
            case "9040": drkDeliriumStage = 2
            case "9041": drkDeliriumStage = 3
            case "9042": drkDeliriumStage = 0; activeSelfBuffs.removeValue(forKey: "7B4")
            case "9044": activeSelfBuffs.removeValue(forKey: "EFD"); activeProcs.removeValue(forKey: "EFD")
            default: break
            }
        }

        // GNB Gnashing Fang, Continuation, & Lion Heart chains
        if primaryPlayerJob == "GNB" {
            switch aid {
            case "3F0A": activeSelfBuffs["727"] = now.addingTimeInterval(20.0); activeSelfBuffs["F2E"] = now.addingTimeInterval(30.0)
            case "3F12": gnbFangStage = 1; activeSelfBuffs["732"] = now.addingTimeInterval(10.0)
            case "3F13": gnbFangStage = 2; activeSelfBuffs["733"] = now.addingTimeInterval(10.0)
            case "3F16": gnbFangStage = 0; activeSelfBuffs["734"] = now.addingTimeInterval(10.0)
            case "3F1C": activeSelfBuffs.removeValue(forKey: "732"); activeProcs.removeValue(forKey: "732")
            case "3F1D": activeSelfBuffs.removeValue(forKey: "733"); activeProcs.removeValue(forKey: "733")
            case "3F1E": activeSelfBuffs.removeValue(forKey: "734"); activeProcs.removeValue(forKey: "734")
            case "649F": activeSelfBuffs.removeValue(forKey: "A7E"); activeProcs.removeValue(forKey: "A7E")
            case "3F19": activeSelfBuffs.removeValue(forKey: "F2E"); activeProcs.removeValue(forKey: "F2E")
            case "9049": gnbReignStage = 1; activeSelfBuffs.removeValue(forKey: "F00"); activeProcs.removeValue(forKey: "F00")
            case "904A": gnbReignStage = 2
            case "904B": gnbReignStage = 0
            default: break
            }
        }

        // VPR Reawaken 4-Gen + Ouroboros chain
        if primaryPlayerJob == "VPR" {
            switch aid {
            case "8742": vprReawakenStage = 1
            case "8743": vprReawakenStage = 2
            case "8744": vprReawakenStage = 3
            case "8745": vprReawakenStage = 4
            case "8746": vprReawakenStage = 5
            case "8747": vprReawakenStage = 0; activeSelfBuffs.removeValue(forKey: "E56")
            default: break
            }
        }

        // RDM Enchanted Melee -> Finisher chain
        if primaryPlayerJob == "RDM" {
            switch aid {
            case "1D67": rdmMeleeStage = 1
            case "1D68": rdmMeleeStage = 2
            case "1D69": rdmMeleeStage = 3
            case "1D65", "1D66": rdmMeleeStage = 4
            case "4092": rdmMeleeStage = 5
            case "6502": rdmMeleeStage = 0
            default: break
            }
        }
    }

    private func syncSgePhlegmaCharges(now: Date) {
        if let prev = sgePhlegmaUpdatedAt {
            let dt = max(0.0, now.timeIntervalSince(prev))
            sgePhlegmaCharges = min(2.0, sgePhlegmaCharges + dt / 40.0)
        }
        sgePhlegmaUpdatedAt = now
    }

    /// Advances a multi-charge CD's fractional charge count to `now` and tracks exact `cappedSince` time.
    /// Zero drift while `charges < activeMaxCharges` (recharging)!
    private func syncCDCharges(state: inout CDState, now: Date) {
        guard state.activeMaxCharges > 1 else { return }
        let maxC = Double(state.activeMaxCharges)
        if let prev = state.lastChargeSyncAt {
            let dt = max(0.0, now.timeIntervalSince(prev))
            if state.charges < maxC {
                let gained = dt / state.spec.cooldown
                let nextC = state.charges + gained
                if nextC >= maxC {
                    let timeToCap = (maxC - state.charges) * state.spec.cooldown
                    state.charges = maxC
                    state.cappedSince = prev.addingTimeInterval(timeToCap)
                } else {
                    state.charges = nextC
                    state.cappedSince = nil
                }
            } else if state.cappedSince == nil {
                state.cappedSince = now
            }
        }
        state.lastChargeSyncAt = now
    }

    private func cdCharges(_ name: String, now: Date) -> Double {
        guard var st = cdStates[name] else { return 0.0 }
        if st.activeMaxCharges > 1 {
            syncCDCharges(state: &st, now: now)
            return st.charges
        }
        guard let readyAt = st.readyAt else { return 1.0 }
        return now >= readyAt ? 1.0 : 0.0
    }

    private func cdRemaining(_ name: String, now: Date) -> Double {
        // Return 999s for abilities locked by level sync so Priority Advisors NEVER recommend unusable skills!
        guard var st = cdStates[name] else { return 999.0 }
        if st.activeMaxCharges > 1 {
            syncCDCharges(state: &st, now: now)
            if st.charges >= 1.0 { return 0.0 }
            return max(0.0, (1.0 - st.charges) * st.spec.cooldown)
        }
        guard let readyAt = st.readyAt else { return 0.0 }
        return max(0.0, readyAt.timeIntervalSince(now))
    }

    private func hasActiveBuff(_ id: String, now: Date) -> Bool {
        if let exp = activeSelfBuffs[id], exp > now { return true }
        if let proc = activeProcs[id], proc.expiresAt > now { return true }
        return false
    }

    private func buffRemaining(_ id: String, now: Date) -> Double {
        if let exp = activeSelfBuffs[id], exp > now { return exp.timeIntervalSince(now) }
        if let proc = activeProcs[id], proc.expiresAt > now { return proc.expiresAt.timeIntervalSince(now) }
        return 0.0
    }

    private func computeLivePriorityAdvice(now: Date, burstLive: Bool, nextBurstIn: Double?) -> LivePriorityAdvice {
        switch primaryPlayerJob {
        // Featured Mains
        case "WAR": return computeWARPriority(now: now, burstLive: burstLive)
        case "PLD": return computePLDPriority(now: now, burstLive: burstLive)
        case "SGE": return computeSGEPriority(now: now, burstLive: burstLive, nextBurstIn: nextBurstIn)
        case "PCT": return computePCTPriority(now: now, burstLive: burstLive)
        // Other Tanks
        case "DRK": return computeDRKPriority(now: now)
        case "GNB": return computeGNBPriority(now: now)
        // Other Healers (level-sync aware!)
        case "WHM":
            let whmDot = primaryPlayerLevel >= 72 ? "Dia" : (primaryPlayerLevel >= 46 ? "Aero II" : "Aero")
            let whmFiller = primaryPlayerLevel >= 82 ? "Glare III" : (primaryPlayerLevel >= 72 ? "Glare" : "Stone")
            return computeHealerPriority(now: now, dotKey: "Dia / Aero", dotLabel: whmDot, filler: whmFiller, burstProcId: primaryPlayerLevel >= 92 ? "F27" : nil, burstProcName: "Glare IV", weaveOrder: [("Presence of Mind", "120s Haste!"), ("Assize", "40s Burst oGCD")])
        case "SCH":
            let schDot = primaryPlayerLevel >= 72 ? "Biolysis" : (primaryPlayerLevel >= 26 ? "Bio II" : "Bio")
            let schFiller = primaryPlayerLevel >= 82 ? "Broil IV" : (primaryPlayerLevel >= 54 ? "Broil" : "Ruin")
            return computeHealerPriority(now: now, dotKey: "Biolysis / Bio", dotLabel: schDot, filler: schFiller, burstProcId: nil, burstProcName: "", weaveOrder: [("Chain Stratagem", "2m Raid Buff!"), ("Aetherflow", "60s +3 Flow")], procWeave: primaryPlayerLevel >= 92 ? ("F2A", "Baneful Impaction", "Lv92 DoT oGCD!") : nil)
        case "AST":
            let astDot = primaryPlayerLevel >= 72 ? "Combust III" : (primaryPlayerLevel >= 46 ? "Combust II" : "Combust")
            let astFiller = primaryPlayerLevel >= 82 ? "Fall Malefic" : "Malefic"
            return computeHealerPriority(now: now, dotKey: "Combust", dotLabel: astDot, filler: astFiller, burstProcId: nil, burstProcName: "", weaveOrder: [("Divination", "2m Raid Buff!"), ("Earthly Star", "60s Star!"), ("Lightspeed", "60s Swift!")], procWeave: primaryPlayerLevel >= 92 ? ("F35", "Oracle", "Lv92 Burst oGCD!") : nil)
        // Melee DPS
        case "MNK": return computeMNKPriority(now: now)
        case "DRG": return computeDRGPriority(now: now)
        case "NIN": return computeNINPriority(now: now)
        case "SAM": return computeSAMPriority(now: now)
        case "RPR": return computeRPRPriority(now: now)
        case "VPR": return computeVPRPriority(now: now)
        // Physical Ranged
        case "BRD": return computeBRDPriority(now: now)
        case "MCH": return computeMCHPriority(now: now)
        case "DNC": return computeDNCPriority(now: now)
        // Casters
        case "BLM": return computeBLMPriority(now: now)
        case "SMN": return computeSMNPriority(now: now)
        case "RDM": return computeRDMPriority(now: now)
        default:    return computeUniversalPriority(now: now)
        }
    }

    private func computeWARPriority(now: Date, burstLive: Bool) -> LivePriorityAdvice {
        let lvl = primaryPlayerLevel
        let hasTempest = dotStates["Surging Tempest"] != nil
        let tempestRem = dotStates["Surging Tempest"]?.activeUntil.map { $0.timeIntervalSince(now) } ?? 0.0
        let irActive = hasActiveBuff("499", now: now)
        let irName = lvl >= 70 ? "Inner Release" : "Berserk"
        let irCD = cdRemaining("Inner Release", now: now)
        let uphCD = cdRemaining("Upheaval / Orogeny", now: now)
        let infCharges = cdCharges("Infuriate", now: now)
        let infCapThreshold = (cdStates["Infuriate"]?.activeMaxCharges ?? 1) > 1 ? 1.85 : 0.99

        // 1. Weave Priority (level-sync gated!)
        var weave: String? = nil
        var weaveReason = ""
        if irCD <= 0.5 && (!hasTempest || tempestRem > 6.0) && !irActive {
            weave = irName; weaveReason = lvl >= 70 ? "60s Crit/DH Burst!" : "60s Crit Burst!"
        } else if hasActiveBuff("F3D", now: now) {
            weave = "Primal Wrath"; weaveReason = "Spend Wrathful!"
        } else if uphCD <= 0.5 && (!hasTempest || tempestRem > 1.0) {
            weave = lvl >= 86 ? "Upheaval / Orogeny" : "Upheaval"; weaveReason = "30s oGCD Ready!"
        } else if cdStates["Infuriate"] != nil && (infCharges >= infCapThreshold || (burstLive && infCharges >= 1.0)) && !hasActiveBuff("769", now: now) && !irActive {
            weave = "Infuriate"; weaveReason = infCharges >= 1.85 ? "Prevent 2-Charge Cap!" : "+50 Gauge & Chaos!"
        }

        // 2. GCD Priority
        let nextGCD: String
        let reason: String
        var urgent = false
        var followLabel = ""
        var followHint = ""

        if hasActiveBuff("EFA", now: now) {
            nextGCD = "Primal Ruination"; reason = "Lv100 Guaranteed Crit!"; urgent = true
            followLabel = irActive ? "Fell Cleave" : "Combo"; followHint = "Next GCD"
        } else if hasActiveBuff("A40", now: now) && (burstLive || !irActive || buffRemaining("A40", now: now) < 8.0) {
            nextGCD = "Primal Rend"; reason = "Spend Primal Rend!"; urgent = true
            followLabel = lvl >= 100 ? "Primal Ruination" : "Combo"; followHint = lvl >= 100 ? "Lv100 Follow-up" : "Next GCD"
        } else if hasActiveBuff("769", now: now) && !irActive {
            nextGCD = "Inner Chaos"; reason = "Spend Nascent Chaos!"; urgent = true
            followLabel = "Heavy Swing"; followHint = "Combo"
        } else if irActive {
            nextGCD = lvl >= 54 ? "Fell Cleave" : "Inner Beast"; reason = "\(irName) Burst!"; urgent = true
            followLabel = lvl >= 96 ? "Primal Wrath" : "Combo"; followHint = lvl >= 96 ? "After 3x Cleaves" : "Next"
        } else if lastComboActionId == "1F" {
            nextGCD = "Maim"; reason = "Combo 2/3"
            followLabel = (hasTempest && tempestRem < 15.0) ? "Storm's Eye" : "Storm's Path"
            followHint = (hasTempest && tempestRem < 15.0) ? "Refresh Tempest!" : "+20 Beast Gauge"
        } else if lastComboActionId == "25" {
            if hasTempest && tempestRem < 15.0 {
                nextGCD = "Storm's Eye"; reason = tempestRem <= 0 ? "Tempest Dropped!" : String(format: "Refresh Tempest (%.0fs)", tempestRem); urgent = tempestRem < 6.0
            } else {
                nextGCD = "Storm's Path"; reason = "Combo 3/3 (+20 Gauge)"
            }
            followLabel = "Heavy Swing"; followHint = "Restart Combo"
        } else {
            nextGCD = "Heavy Swing"; reason = (hasTempest && tempestRem <= 0) ? "Build Surging Tempest!" : "Combo 1/3"; urgent = (hasTempest && tempestRem <= 0)
            followLabel = "Maim"; followHint = "Combo 2/3"
        }

        return LivePriorityAdvice(
            nextGCD: nextGCD, nextGCDReason: reason, nextGCDUrgent: urgent,
            weaveAction: weave, weaveReason: weaveReason,
            followUpLabel: followLabel, followUpHint: followHint
        )
    }

    private func computeDRKPriority(now: Date) -> LivePriorityAdvice {
        var weave: String? = nil; var weaveReason = ""
        if cdRemaining("Living Shadow", now: now) <= 0.5 { weave = "Living Shadow"; weaveReason = "120s Esteem!" }
        else if cdRemaining("Delirium", now: now) <= 0.5 { weave = "Delirium"; weaveReason = "60s Burst Combo!" }
        else if cdCharges("Shadowbringer", now: now) >= 1.85 { weave = "Shadowbringer"; weaveReason = "Prevent 2-Charge Cap!" }
        else if cdRemaining("Carve / Abyssal", now: now) <= 0.5 { weave = "Carve / Abyssal"; weaveReason = "60s MP + Dmg!" }

        if hasActiveBuff("EFD", now: now) {
            return LivePriorityAdvice(nextGCD: "Disesteem", nextGCDReason: "Lv100 Burst GCD!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Hard Slash", followUpHint: "Combo")
        }
        if drkDeliriumStage == 1 {
            return LivePriorityAdvice(nextGCD: "Scarlet Delirium", nextGCDReason: "Delirium 1/3", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Comeuppance", followUpHint: "Delirium 2/3")
        } else if drkDeliriumStage == 2 {
            return LivePriorityAdvice(nextGCD: "Comeuppance", nextGCDReason: "Delirium 2/3", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Torcleaver", followUpHint: "Delirium 3/3")
        } else if drkDeliriumStage == 3 {
            return LivePriorityAdvice(nextGCD: "Torcleaver", nextGCDReason: "Delirium 3/3", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Souleater Combo", followUpHint: "Next")
        }
        if lastComboActionId == "E21" {
            return LivePriorityAdvice(nextGCD: "Syphon Strike", nextGCDReason: "Combo 2/3 (+MP)", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Souleater", followUpHint: "Combo 3/3")
        } else if lastComboActionId == "E27" {
            return LivePriorityAdvice(nextGCD: "Souleater", nextGCDReason: "Combo 3/3 (+Blood)", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Hard Slash", followUpHint: "Combo 1/3")
        }
        return LivePriorityAdvice(nextGCD: "Hard Slash", nextGCDReason: "Combo 1/3", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Syphon Strike", followUpHint: "Combo 2/3")
    }

    private func computeGNBPriority(now: Date) -> LivePriorityAdvice {
        var weave: String? = nil; var weaveReason = ""
        if hasActiveBuff("732", now: now) { weave = "Jugular Rip"; weaveReason = "Continuation!" }
        else if hasActiveBuff("733", now: now) { weave = "Abdomen Tear"; weaveReason = "Continuation!" }
        else if hasActiveBuff("734", now: now) { weave = "Eye Gouge"; weaveReason = "Continuation!" }
        else if hasActiveBuff("A7E", now: now) { weave = "Hypervelocity"; weaveReason = "Continuation!" }
        else if cdRemaining("No Mercy", now: now) <= 0.5 { weave = "No Mercy"; weaveReason = "60s Burst!" }
        else if cdRemaining("Bloodfest", now: now) <= 0.5 { weave = "Bloodfest"; weaveReason = "120s +3 Carts!" }
        else if cdRemaining("Bow Shock", now: now) <= 0.5 { weave = "Bow Shock"; weaveReason = "60s DoT oGCD" }
        else if cdRemaining("Blasting Zone", now: now) <= 0.5 { weave = "Blasting Zone"; weaveReason = "30s oGCD" }

        let nmActive = hasActiveBuff("727", now: now)
        if gnbFangStage == 1 {
            return LivePriorityAdvice(nextGCD: "Savage Claw", nextGCDReason: "Fang 2/3", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Wicked Talon", followUpHint: "Fang 3/3")
        } else if gnbFangStage == 2 {
            return LivePriorityAdvice(nextGCD: "Wicked Talon", nextGCDReason: "Fang 3/3", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Eye Gouge", followUpHint: "Continuation")
        } else if gnbReignStage == 1 {
            return LivePriorityAdvice(nextGCD: "Noble Blood", nextGCDReason: "Lion Heart 2/3", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Lion Heart", followUpHint: "3/3")
        } else if gnbReignStage == 2 {
            return LivePriorityAdvice(nextGCD: "Lion Heart", nextGCDReason: "Lion Heart 3/3!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Keen Edge", followUpHint: "Combo")
        } else if hasActiveBuff("F2E", now: now) && nmActive {
            return LivePriorityAdvice(nextGCD: "Sonic Break", nextGCDReason: "No Mercy DoT!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Double Down", followUpHint: "Burst")
        } else if cdRemaining("Gnashing Fang", now: now) <= 0.5 {
            return LivePriorityAdvice(nextGCD: "Gnashing Fang", nextGCDReason: "30s Fang Combo!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Jugular Rip", followUpHint: "Weave")
        } else if hasActiveBuff("F00", now: now) {
            return LivePriorityAdvice(nextGCD: "Reign of Beasts", nextGCDReason: "Lion Heart 1/3!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Noble Blood", followUpHint: "2/3")
        } else if lastComboActionId == "3F09" {
            return LivePriorityAdvice(nextGCD: "Brutal Shell", nextGCDReason: "Combo 2/3", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Solid Barrel", followUpHint: "+1 Cart")
        } else if lastComboActionId == "3F0B" {
            return LivePriorityAdvice(nextGCD: "Solid Barrel", nextGCDReason: "Combo 3/3 (+1 Cart)", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Keen Edge", followUpHint: "Combo 1/3")
        }
        return LivePriorityAdvice(nextGCD: "Keen Edge", nextGCDReason: "Combo 1/3", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Brutal Shell", followUpHint: "Combo 2/3")
    }

    private func computeHealerPriority(
        now: Date, dotKey: String, dotLabel: String, filler: String,
        burstProcId: String?, burstProcName: String,
        weaveOrder: [(String, String)],
        procWeave: (id: String, name: String, reason: String)? = nil
    ) -> LivePriorityAdvice {
        var weave: String? = nil; var weaveReason = ""
        if let pw = procWeave, hasActiveBuff(pw.id, now: now) {
            weave = pw.name; weaveReason = pw.reason
        } else {
            for (cdName, r) in weaveOrder where cdRemaining(cdName, now: now) <= 0.5 {
                weave = cdName; weaveReason = r; break
            }
        }
        if let dotState = dotStates[dotKey] {
            let dotRem = dotState.activeUntil.map { $0.timeIntervalSince(now) } ?? 0.0
            if dotRem <= 3.5 {
                return LivePriorityAdvice(
                    nextGCD: dotLabel,
                    nextGCDReason: dotRem <= 0 ? "DoT Dropped!" : String(format: "Refresh (%.1fs)", dotRem),
                    nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason,
                    followUpLabel: filler, followUpHint: "Filler"
                )
            }
        }
        if let pid = burstProcId, hasActiveBuff(pid, now: now) {
            return LivePriorityAdvice(
                nextGCD: burstProcName, nextGCDReason: "Spend Burst Proc!", nextGCDUrgent: true,
                weaveAction: weave, weaveReason: weaveReason,
                followUpLabel: filler, followUpHint: "Filler"
            )
        }
        let dotRem = dotStates[dotKey]?.activeUntil.map { $0.timeIntervalSince(now) } ?? 0.0
        return LivePriorityAdvice(
            nextGCD: filler, nextGCDReason: "Keep ABC Rolling", nextGCDUrgent: false,
            weaveAction: weave, weaveReason: weaveReason,
            followUpLabel: dotRem > 3.5 ? "\(dotLabel) in \(Int(ceil(dotRem)))s" : "Watch DoT",
            followUpHint: "Refresh <3.5s"
        )
    }

    private func computeMNKPriority(now: Date) -> LivePriorityAdvice {
        var weave: String? = nil; var weaveReason = ""
        if cdRemaining("Riddle of Fire", now: now) <= 0.5 { weave = "Riddle of Fire"; weaveReason = "60s Burst!" }
        else if cdRemaining("Brotherhood", now: now) <= 0.5 { weave = "Brotherhood"; weaveReason = "2m Raid Buff!" }

        if hasActiveBuff("F03", now: now) {
            return LivePriorityAdvice(nextGCD: "Fire's Reply", nextGCDReason: "Lv100 Burst Proc!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Opo / Raptor", followUpHint: "Form")
        }
        if hasActiveBuff("F02", now: now) {
            return LivePriorityAdvice(nextGCD: "Wind's Reply", nextGCDReason: "Lv96 Burst Proc!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Opo / Raptor", followUpHint: "Form")
        }
        if hasActiveBuff("6E", now: now) {
            return LivePriorityAdvice(nextGCD: "Blitz Builder (PB)", nextGCDReason: "Perfect Balance Active!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Elixir / Phoenix", followUpHint: "Masterful Blitz")
        }
        let dfRem = dotStates["Disciplined Fist"]?.activeUntil.map { $0.timeIntervalSince(now) } ?? 0.0
        if dfRem <= 4.0 {
            return LivePriorityAdvice(nextGCD: "Twin Snakes / Raptor", nextGCDReason: "Refresh Disciplined Fist!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Coeurl Form", followUpHint: "Next")
        }
        return LivePriorityAdvice(nextGCD: "Opo → Raptor → Coeurl", nextGCDReason: "Build Fury & Chakra", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Watch PB / RoF", followUpHint: "60s Burst")
    }

    private func computeDRGPriority(now: Date) -> LivePriorityAdvice {
        var weave: String? = nil; var weaveReason = ""
        if cdRemaining("Lance Charge", now: now) <= 0.5 { weave = "Lance Charge"; weaveReason = "60s Buff!" }
        else if cdRemaining("Battle Litany", now: now) <= 0.5 { weave = "Battle Litany"; weaveReason = "2m Raid Buff!" }
        else if cdRemaining("Geirskogul", now: now) <= 0.5 { weave = "Geirskogul"; weaveReason = "Life of Dragon!" }
        else if hasActiveBuff("F06", now: now) { weave = "Starcross"; weaveReason = "Lv100 Follow-up!" }
        else if hasActiveBuff("F05", now: now) { weave = "Rise of Dragon"; weaveReason = "Lv92 oGCD!" }
        else if hasActiveBuff("F04", now: now) { weave = "Nastrond"; weaveReason = "Life oGCD!" }
        else if hasActiveBuff("4DB", now: now) { weave = "Mirage Dive"; weaveReason = "Spend Dive Ready!" }
        else if cdRemaining("High Jump", now: now) <= 0.5 { weave = "High Jump"; weaveReason = "30s Jump!" }

        let dotRem = dotStates["Chaotic Spring"]?.activeUntil.map { $0.timeIntervalSince(now) } ?? 0.0
        let nextGCD: String; let reason: String; var urgent = false
        switch lastGCDAbilityId {
        case "4B", "405F":
            if dotRem < 8.0 { nextGCD = "Spiral Blow"; reason = "Refresh DoT Line"; urgent = dotRem < 4.5 }
            else { nextGCD = "Lance Barrage"; reason = "Heavens Combo 2/5" }
        case "905B": nextGCD = "Chaotic Spring"; reason = "Apply Rear DoT!"; urgent = dotRem < 4.5
        case "905A": nextGCD = "Heavens' Thrust"; reason = "Big Combo Hit 3/5"
        case "64AC": nextGCD = "Wheeling Thrust"; reason = "Combo 4/5 (Rear)"
        case "64AB": nextGCD = "Fang and Claw"; reason = "Combo 4/5 (Flank)"
        case "DE4", "DE2": nextGCD = "Drakesbane"; reason = "Combo 5/5 Finisher!"
        default: nextGCD = "Raiden / True Thrust"; reason = "Start 5-Hit Combo"
        }
        return LivePriorityAdvice(nextGCD: nextGCD, nextGCDReason: reason, nextGCDUrgent: urgent, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Keep 5-Hit Flowing", followUpHint: "DRG")
    }

    private func computeNINPriority(now: Date) -> LivePriorityAdvice {
        var weave: String? = nil; var weaveReason = ""
        if cdRemaining("Dokumori", now: now) <= 0.5 { weave = "Dokumori"; weaveReason = "2m Raid Buff!" }
        else if cdRemaining("Kunai's Bane", now: now) <= 0.5 { weave = "Kunai's Bane"; weaveReason = "60s Vuln!" }
        else if hasActiveBuff("F0B", now: now) { weave = "Tenri Jindo"; weaveReason = "Lv100 TCJ Finisher!" }
        else if cdRemaining("Dream Within a Dream", now: now) <= 0.5 { weave = "Dream Within Dream"; weaveReason = "60s oGCD!" }

        if hasActiveBuff("1F1", now: now) {
            return LivePriorityAdvice(nextGCD: "Hyosho Ranryu", nextGCDReason: "Spend Kassatsu!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Fleeting Raiju", followUpHint: "Burst")
        }
        if hasActiveBuff("AA3", now: now) {
            return LivePriorityAdvice(nextGCD: "Phantom Kamaitachi", nextGCDReason: "Spend Bunshin Proc!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Combo", followUpHint: "Next")
        }
        if hasActiveBuff("A82", now: now) {
            return LivePriorityAdvice(nextGCD: "Fleeting Raiju", nextGCDReason: "Spend Raiju Ready!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Aeolian Combo", followUpHint: "Next")
        }
        if lastComboActionId == "8C0" {
            return LivePriorityAdvice(nextGCD: "Gust Slash", nextGCDReason: "Combo 2/3", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Aeolian / Armor", followUpHint: "Combo 3/3")
        } else if lastComboActionId == "8C2" {
            return LivePriorityAdvice(nextGCD: "Aeolian Edge", nextGCDReason: "Combo 3/3 (Rear)", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Spinning Edge", followUpHint: "Combo 1/3")
        }
        return LivePriorityAdvice(nextGCD: "Spinning Edge", nextGCDReason: "Combo 1/3", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Gust Slash", followUpHint: "Combo 2/3")
    }

    private func computeSAMPriority(now: Date) -> LivePriorityAdvice {
        var weave: String? = nil; var weaveReason = ""
        if cdRemaining("Ikishoten", now: now) <= 0.5 { weave = "Ikishoten"; weaveReason = "120s +50 Kenki!" }
        else if cdRemaining("Senei / Guren", now: now) <= 0.5 { weave = "Senei / Guren"; weaveReason = "120s Burst oGCD!" }
        else if hasActiveBuff("F0F", now: now) { weave = "Zanshin"; weaveReason = "Lv96 Burst oGCD!" }
        else if cdCharges("Meikyo Shisui", now: now) >= 1.85 { weave = "Meikyo Shisui"; weaveReason = "Prevent 2-Charge Cap!" }

        let dotRem = dotStates["Higanbana"]?.activeUntil.map { $0.timeIntervalSince(now) } ?? 0.0
        if hasActiveBuff("B8F", now: now) {
            return LivePriorityAdvice(nextGCD: "Ogi Namikiri", nextGCDReason: "Spend Ikishoten Proc!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Kaeshi: Namikiri", followUpHint: "Follow-up")
        }
        if hasActiveBuff("F10", now: now) {
            return LivePriorityAdvice(nextGCD: "Tendo Setsugekka", nextGCDReason: "Spend 3-Sen Tendo!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Tendo Kaeshi", followUpHint: "Double Midare!")
        }
        if dotRem <= 5.0 {
            return LivePriorityAdvice(nextGCD: "Higanbana (1 Sen)", nextGCDReason: dotRem <= 0 ? "DoT Dropped!" : String(format: "Refresh DoT (%.1fs)", dotRem), nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Build 3 Sen", followUpHint: "Midare")
        }
        return LivePriorityAdvice(nextGCD: "Build 3 Sen → Midare", nextGCDReason: "Gekko / Kasha / Yukikaze", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Higanbana in \(Int(ceil(dotRem)))s", followUpHint: "60s DoT")
    }

    private func computeRPRPriority(now: Date) -> LivePriorityAdvice {
        var weave: String? = nil; var weaveReason = ""
        if cdRemaining("Arcane Circle", now: now) <= 0.5 { weave = "Arcane Circle"; weaveReason = "2m Raid Buff!" }
        else if cdRemaining("Gluttony", now: now) <= 0.5 { weave = "Gluttony"; weaveReason = "60s Executioner!" }
        else if hasActiveBuff("F11", now: now) { weave = "Sacrificium"; weaveReason = "Lv92 Shroud oGCD!" }
        else if hasActiveBuff("F41", now: now) { weave = "Enshroud"; weaveReason = "Enter Burst Shroud!" }

        let ddRem = dotStates["Death's Design"]?.activeUntil.map { $0.timeIntervalSince(now) } ?? 0.0
        if ddRem <= 5.0 {
            return LivePriorityAdvice(nextGCD: "Shadow of Death", nextGCDReason: ddRem <= 0 ? "Death's Design Dropped!" : String(format: "Refresh +10%% (%.1fs)", ddRem), nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Continue Combo", followUpHint: "RPR")
        }
        if hasActiveBuff("F14", now: now) {
            return LivePriorityAdvice(nextGCD: "Perfectio", nextGCDReason: "Lv100 Burst Finisher!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Soul Slice", followUpHint: "Build Soul")
        }
        if hasActiveBuff("F12", now: now) || hasActiveBuff("A1B", now: now) {
            return LivePriorityAdvice(nextGCD: "Gibbet / Gallows", nextGCDReason: "Spend Executioner/Reaver!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Enshroud", followUpHint: "Burst")
        }
        if cdCharges("Soul Slice / Scythe", now: now) >= 1.85 {
            return LivePriorityAdvice(nextGCD: "Soul Slice / Scythe", nextGCDReason: "Prevent 2-Charge Cap!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Gibbet / Gallows", followUpHint: "Spend")
        }
        if lastComboActionId == "5F35" {
            return LivePriorityAdvice(nextGCD: "Waxing Slice", nextGCDReason: "Combo 2/3", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Infernal Slice", followUpHint: "Combo 3/3")
        } else if lastComboActionId == "5F36" {
            return LivePriorityAdvice(nextGCD: "Infernal Slice", nextGCDReason: "Combo 3/3", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Slice", followUpHint: "Combo 1/3")
        }
        return LivePriorityAdvice(nextGCD: "Slice", nextGCDReason: "Combo 1/3", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Waxing Slice", followUpHint: "Combo 2/3")
    }

    private func computeVPRPriority(now: Date) -> LivePriorityAdvice {
        var weave: String? = nil; var weaveReason = ""
        if hasActiveBuff("E51", now: now) { weave = "Twinfang"; weaveReason = "Follow-up Weave!" }
        else if hasActiveBuff("E52", now: now) { weave = "Twinblood"; weaveReason = "Follow-up Weave!" }
        else if cdRemaining("Serpent's Ire", now: now) <= 0.5 { weave = "Serpent's Ire"; weaveReason = "120s Ready to Reawaken!" }

        if vprReawakenStage > 0 {
            let labels = ["First Generation", "Second Generation", "Third Generation", "Fourth Generation", "Ouroboros"]
            let idx = min(vprReawakenStage - 1, labels.count - 1)
            return LivePriorityAdvice(nextGCD: labels[idx], nextGCDReason: idx == 4 ? "Burst Capstone!" : "Reawaken \(idx + 1)/4 + Legacy!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: idx < 4 ? "Legacy Weave" : "Combo", followUpHint: "VPR")
        }
        if cdCharges("Vicewinder / Vicepit", now: now) >= 1.85 {
            return LivePriorityAdvice(nextGCD: "Vicewinder / Vicepit", nextGCDReason: "Prevent 2-Charge Cap!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Hunter / Swiftskin Coil", followUpHint: "+2x Weaves")
        }
        let starter = hasActiveBuff("EBC", now: now) ? "Reaving Fangs" : "Steel Fangs"
        return LivePriorityAdvice(nextGCD: starter, nextGCDReason: "Follow Glowing Venom!", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Reawaken on 50 Offer", followUpHint: "VPR")
    }

    private func computeBRDPriority(now: Date) -> LivePriorityAdvice {
        var weave: String? = nil; var weaveReason = ""
        if cdRemaining("Raging Strikes", now: now) <= 0.5 { weave = "Raging Strikes"; weaveReason = "120s Self Buff!" }
        else if cdRemaining("Battle Voice", now: now) <= 0.5 { weave = "Battle Voice"; weaveReason = "2m Raid Buff!" }
        else if cdRemaining("Radiant Finale", now: now) <= 0.5 { weave = "Radiant Finale"; weaveReason = "2m Raid Buff!" }
        else if cdRemaining("Empyreal Arrow", now: now) <= 0.5 { weave = "Empyreal Arrow"; weaveReason = "15s Repertoire!" }

        let cRem = dotStates["Caustic Bite"]?.activeUntil.map { $0.timeIntervalSince(now) } ?? 0.0
        let sRem = dotStates["Stormbite"]?.activeUntil.map { $0.timeIntervalSince(now) } ?? 0.0
        if cRem > 0 && sRem > 0 && min(cRem, sRem) <= 4.0 {
            return LivePriorityAdvice(nextGCD: "Iron Jaws", nextGCDReason: String(format: "Refresh Both DoTs (%.1fs)!", min(cRem, sRem)), nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Burst Shot", followUpHint: "Filler")
        } else if sRem <= 0 {
            return LivePriorityAdvice(nextGCD: "Stormbite", nextGCDReason: "Apply Wind DoT!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Caustic Bite", followUpHint: "2nd DoT")
        } else if cRem <= 0 {
            return LivePriorityAdvice(nextGCD: "Caustic Bite", nextGCDReason: "Apply Poison DoT!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Burst Shot", followUpHint: "Filler")
        }
        if hasActiveBuff("A84", now: now) { return LivePriorityAdvice(nextGCD: "Blast Arrow", nextGCDReason: "Spend Apex Proc!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Burst Shot", followUpHint: "Next") }
        if hasActiveBuff("F16", now: now) { return LivePriorityAdvice(nextGCD: "Resonant Arrow", nextGCDReason: "Lv96 Barrage Proc!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Radiant Encore", followUpHint: "Next") }
        if hasActiveBuff("F17", now: now) { return LivePriorityAdvice(nextGCD: "Radiant Encore", nextGCDReason: "Lv100 Finale Proc!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Burst Shot", followUpHint: "Next") }
        if hasActiveBuff("F15", now: now) { return LivePriorityAdvice(nextGCD: "Refulgent Arrow", nextGCDReason: "Spend Hawk's Eye!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Burst Shot", followUpHint: "Next") }
        return LivePriorityAdvice(nextGCD: "Burst Shot", nextGCDReason: "Filler · Keep Songs Up", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Iron Jaws in \(Int(ceil(min(cRem, sRem))))s", followUpHint: "DoTs")
    }

    private func computeMCHPriority(now: Date) -> LivePriorityAdvice {
        var weave: String? = nil; var weaveReason = ""
        if cdRemaining("Barrel Stabilizer", now: now) <= 0.5 { weave = "Barrel Stabilizer"; weaveReason = "120s Hyper + FMF!" }
        else if cdRemaining("Wildfire", now: now) <= 0.5 { weave = "Wildfire"; weaveReason = "120s Wildfire!" }
        else if hasActiveBuff("F18", now: now) { weave = "Hypercharge"; weaveReason = "Free Overheat!" }

        if hasActiveBuff("F1A", now: now) { return LivePriorityAdvice(nextGCD: "Full Metal Field", nextGCDReason: "Lv100 Auto-Crit!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Drill / Air Anchor", followUpHint: "Next") }
        if hasActiveBuff("F19", now: now) { return LivePriorityAdvice(nextGCD: "Excavator", nextGCDReason: "Lv96 +20 Battery!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Drill", followUpHint: "Next") }
        if cdRemaining("Air Anchor", now: now) <= 0.5 { return LivePriorityAdvice(nextGCD: "Air Anchor", nextGCDReason: "40s +20 Battery!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Drill", followUpHint: "CD") }
        if cdRemaining("Chain Saw", now: now) <= 0.5 { return LivePriorityAdvice(nextGCD: "Chain Saw", nextGCDReason: "60s -> Excavator!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Excavator", followUpHint: "Proc") }
        if cdCharges("Drill / Bioblaster", now: now) >= 1.85 { return LivePriorityAdvice(nextGCD: "Drill / Bioblaster", nextGCDReason: "Prevent 2-Charge Cap!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "1-2-3 Combo", followUpHint: "Filler") }
        if lastComboActionId == "1CF3" { return LivePriorityAdvice(nextGCD: "Heated Slug Shot", nextGCDReason: "Combo 2/3", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Heated Clean Shot", followUpHint: "Combo 3/3") }
        if lastComboActionId == "1CF4" { return LivePriorityAdvice(nextGCD: "Heated Clean Shot", nextGCDReason: "Combo 3/3 (+10 Bat)", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Heated Split Shot", followUpHint: "Combo 1/3") }
        return LivePriorityAdvice(nextGCD: "Heated Split Shot", nextGCDReason: "Combo 1/3", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Heated Slug Shot", followUpHint: "Combo 2/3")
    }

    private func computeDNCPriority(now: Date) -> LivePriorityAdvice {
        var weave: String? = nil; var weaveReason = ""
        if cdRemaining("Devilment", now: now) <= 0.5 { weave = "Devilment"; weaveReason = "2m Crit/DH Burst!" }
        else if cdRemaining("Flourish", now: now) <= 0.5 { weave = "Flourish"; weaveReason = "60s Grant All Procs!" }
        else if hasActiveBuff("A8B", now: now) { weave = "Fan Dance IV"; weaveReason = "Spend Fourfold!" }
        else if hasActiveBuff("71C", now: now) { weave = "Fan Dance III"; weaveReason = "Spend Threefold!" }

        if cdRemaining("Technical Step", now: now) <= 0.5 { return LivePriorityAdvice(nextGCD: "Technical Step", nextGCDReason: "2m Raid Buff Dance!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Devilment + Dawn", followUpHint: "Burst") }
        if hasActiveBuff("F1D", now: now) { return LivePriorityAdvice(nextGCD: "Dance of the Dawn", nextGCDReason: "Lv100 Burst GCD!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Starfall Dance", followUpHint: "Burst") }
        if hasActiveBuff("A8C", now: now) { return LivePriorityAdvice(nextGCD: "Starfall Dance", nextGCDReason: "Auto-Crit Proc!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Tillana", followUpHint: "Next") }
        if hasActiveBuff("A8A", now: now) { return LivePriorityAdvice(nextGCD: "Tillana", nextGCDReason: "+50 Esprit!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Saber Dance", followUpHint: "Spend Esprit") }
        if hasActiveBuff("F1C", now: now) { return LivePriorityAdvice(nextGCD: "Finishing Move", nextGCDReason: "Lv96 Instant Std!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Last Dance", followUpHint: "Follow-up") }
        if hasActiveBuff("F1B", now: now) { return LivePriorityAdvice(nextGCD: "Last Dance", nextGCDReason: "Lv92 Finisher!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Procs / Combo", followUpHint: "Next") }
        if cdRemaining("Standard Step", now: now) <= 0.5 { return LivePriorityAdvice(nextGCD: "Standard Step", nextGCDReason: "30s Dance Ready!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Last Dance", followUpHint: "Proc") }
        if hasActiveBuff("A86", now: now) { return LivePriorityAdvice(nextGCD: "Fountainfall", nextGCDReason: "Spend Silken Flow!", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Cascade", followUpHint: "Combo") }
        if hasActiveBuff("A85", now: now) { return LivePriorityAdvice(nextGCD: "Reverse Cascade", nextGCDReason: "Spend Silken Sym!", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Fountain", followUpHint: "Combo") }
        if lastComboActionId == "3E75" { return LivePriorityAdvice(nextGCD: "Fountain", nextGCDReason: "Combo 2/2", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Cascade", followUpHint: "Combo 1/2") }
        return LivePriorityAdvice(nextGCD: "Cascade", nextGCDReason: "Combo 1/2", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Fountain", followUpHint: "Combo 2/2")
    }

    private func computeBLMPriority(now: Date) -> LivePriorityAdvice {
        var weave: String? = nil; var weaveReason = ""
        if cdRemaining("Ley Lines", now: now) <= 0.5 { weave = "Ley Lines"; weaveReason = "120s Haste Circle!" }
        else if cdRemaining("Amplifier", now: now) <= 0.5 { weave = "Amplifier"; weaveReason = "+1 Polyglot!" }
        else if cdRemaining("Manafont", now: now) <= 0.5 { weave = "Manafont"; weaveReason = "Full MP + AF3!" }

        let thRem = dotStates["High Thunder"]?.activeUntil.map { $0.timeIntervalSince(now) } ?? 0.0
        if hasActiveBuff("F1E", now: now) && thRem <= 3.5 {
            return LivePriorityAdvice(nextGCD: "High Thunder", nextGCDReason: thRem <= 0 ? "Apply Thunder DoT!" : String(format: "Refresh DoT (%.1fs)", thRem), nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Fire IV", followUpHint: "Astral Fire")
        }
        if hasActiveBuff("A5", now: now) {
            return LivePriorityAdvice(nextGCD: "Fire III (Proc)", nextGCDReason: "Spend Firestarter!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Fire IV", followUpHint: "Astral Fire")
        }
        return LivePriorityAdvice(nextGCD: "Fire IV → Flare Star", nextGCDReason: "6x Fire IV -> Flare Star -> Despair", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Blizzard III / IV", followUpHint: "MP Recovery")
    }

    private func computeSMNPriority(now: Date) -> LivePriorityAdvice {
        var weave: String? = nil; var weaveReason = ""
        if cdRemaining("Searing Light", now: now) <= 0.5 { weave = "Searing Light"; weaveReason = "2m Raid Buff!" }
        else if cdRemaining("Energy Drain / Siphon", now: now) <= 0.5 { weave = "Energy Drain / Siphon"; weaveReason = "60s +2 Flow!" }
        else if hasActiveBuff("F22", now: now) { weave = "Lux Solaris"; weaveReason = "Free Party Heal!" }

        if hasActiveBuff("A8D", now: now) {
            return LivePriorityAdvice(nextGCD: "Ruin IV", nextGCDReason: "Spend Further Ruin!", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Demi / Gem Summon", followUpHint: "SMN")
        }
        return LivePriorityAdvice(nextGCD: "Demi → Titan/Garuda/Ifrit", nextGCDReason: "Spend Elemental Gems on CD", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Solar Bahamut", followUpHint: "60s Demi Cycle")
    }

    private func computeRDMPriority(now: Date) -> LivePriorityAdvice {
        var weave: String? = nil; var weaveReason = ""
        if hasActiveBuff("F26", now: now) { weave = "Prefulgence"; weaveReason = "Lv100 Burst oGCD!" }
        else if hasActiveBuff("F24", now: now) { weave = "Vice of Thorns"; weaveReason = "Lv92 Embolden oGCD!" }
        else if cdRemaining("Embolden", now: now) <= 0.5 { weave = "Embolden"; weaveReason = "2m Raid Buff!" }
        else if cdRemaining("Manafication", now: now) <= 0.5 { weave = "Manafication"; weaveReason = "Free Melee Combo!" }
        else if cdRemaining("Fleche", now: now) <= 0.5 { weave = "Fleche"; weaveReason = "25s oGCD!" }
        else if cdRemaining("Contre Sixte", now: now) <= 0.5 { weave = "Contre Sixte"; weaveReason = "35s oGCD!" }

        switch rdmMeleeStage {
        case 1: return LivePriorityAdvice(nextGCD: "Ench. Zwerchhau", nextGCDReason: "Melee 2/3", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Ench. Redoublement", followUpHint: "Melee 3/3")
        case 2: return LivePriorityAdvice(nextGCD: "Ench. Redoublement", nextGCDReason: "Melee 3/3", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Verflare / Verholy", followUpHint: "Finisher 1/3")
        case 3: return LivePriorityAdvice(nextGCD: "Verflare / Verholy", nextGCDReason: "Finisher 1/3 (Lower Mana)", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Scorch", followUpHint: "Finisher 2/3")
        case 4: return LivePriorityAdvice(nextGCD: "Scorch", nextGCDReason: "Finisher 2/3", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Resolution", followUpHint: "Finisher 3/3")
        case 5: return LivePriorityAdvice(nextGCD: "Resolution", nextGCDReason: "Finisher 3/3!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Prefulgence / Casting", followUpHint: "Next")
        default: break
        }
        if hasActiveBuff("F25", now: now) {
            return LivePriorityAdvice(nextGCD: "Grand Impact", nextGCDReason: "Spend Accel Proc!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Jolt / Procs", followUpHint: "Balance Mana")
        }
        if hasActiveBuff("4E1", now: now) {
            return LivePriorityAdvice(nextGCD: "Verthunder / Veraero III", nextGCDReason: "Spend Dualcast (Lower Mana)!", nextGCDUrgent: true, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Verfire / Verstone", followUpHint: "Next")
        }
        if hasActiveBuff("4D2", now: now) { return LivePriorityAdvice(nextGCD: "Verfire", nextGCDReason: "Proc (+5 Black -> Dualcast)", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Veraero III", followUpHint: "Dualcast") }
        if hasActiveBuff("4D3", now: now) { return LivePriorityAdvice(nextGCD: "Verstone", nextGCDReason: "Proc (+5 White -> Dualcast)", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Verthunder III", followUpHint: "Dualcast") }
        return LivePriorityAdvice(nextGCD: "Jolt III", nextGCDReason: "Trigger Dualcast!", nextGCDUrgent: false, weaveAction: weave, weaveReason: weaveReason, followUpLabel: "Verthunder / Veraero III", followUpHint: "Dualcast")
    }

    private func computePLDPriority(now: Date, burstLive: Bool) -> LivePriorityAdvice {
        let fofActive = hasActiveBuff("4C", now: now)
        let fofCD = cdRemaining("Fight or Flight", now: now)
        let impCD = cdRemaining("Imperator", now: now)
        let cosCD = cdRemaining("Circle of Scorn", now: now)
        let expCD = cdRemaining("Expiacion", now: now)

        // 1. Weave priority
        var weave: String? = nil
        var weaveReason = ""
        if fofCD <= 0.5 && !fofActive {
            weave = "Fight or Flight"
            weaveReason = "60s Burst Ready!"
        } else if impCD <= 0.5 && (fofActive || fofCD > 50.0) {
            weave = "Imperator"
            weaveReason = "Unlock Blades!"
        } else if hasActiveBuff("EF7", now: now) {
            weave = "Blade of Honor"
            weaveReason = "Weave Finisher!"
        } else if cosCD <= 0.5 {
            weave = "Circle of Scorn"
            weaveReason = "30s oGCD Ready"
        } else if expCD <= 0.5 {
            weave = "Expiacion"
            weaveReason = "30s oGCD Ready"
        }

        // 2. GCD priority
        let nextGCD: String
        let reason: String
        var urgent = false
        var followLabel = ""
        var followHint = ""

        if pldBladeStage == 1 {
            nextGCD = "Confiteor"; reason = "Blades 1/4 (Burst!)"; urgent = true
            followLabel = "Blade of Faith"; followHint = "Blades 2/4"
        } else if pldBladeStage == 2 {
            nextGCD = "Blade of Faith"; reason = "Blades 2/4"; urgent = true
            followLabel = "Blade of Truth"; followHint = "Blades 3/4"
        } else if pldBladeStage == 3 {
            nextGCD = "Blade of Truth"; reason = "Blades 3/4"; urgent = true
            followLabel = "Blade of Valor"; followHint = "Blades 4/4"
        } else if pldBladeStage == 4 {
            nextGCD = "Blade of Valor"; reason = "Blades 4/4 -> Honor!"; urgent = true
            followLabel = "Blade of Honor"; followHint = "Weave Finisher"
        } else if hasActiveBuff("F07", now: now) && (fofActive || buffRemaining("F07", now: now) < 8.0) {
            nextGCD = "Goring Blade"; reason = fofActive ? "FoF Burst GCD!" : "Spend before expiry!"; urgent = true
            followLabel = hasActiveBuff("EF4", now: now) ? "Sepulchre" : "Atonement"; followHint = "Sword Oath"
        } else if hasActiveBuff("EF4", now: now) && (fofActive || burstLive || buffRemaining("EF4", now: now) < 8.0) {
            nextGCD = "Sepulchre"; reason = fofActive ? "Top Filler in FoF!" : "Sword Oath 3/3"; urgent = fofActive
            followLabel = hasActiveBuff("A71", now: now) ? "Holy Spirit" : "Fast Blade"; followHint = "Next GCD"
        } else if hasActiveBuff("A71", now: now) && (fofActive || lastComboActionId == "F" || buffRemaining("A71", now: now) < 8.0) {
            nextGCD = "Holy Spirit"; reason = "Spend Divine Might!"; urgent = fofActive
            followLabel = lastComboActionId == "F" ? "Royal Authority" : "Fast Blade"; followHint = "Combo"
        } else if hasActiveBuff("EF3", now: now) {
            nextGCD = "Supplication"; reason = "Sword Oath 2/3"
            followLabel = "Sepulchre"; followHint = "Sword Oath 3/3"
        } else if hasActiveBuff("76E", now: now) {
            nextGCD = "Atonement"; reason = "Sword Oath 1/3"
            followLabel = "Supplication"; followHint = "Sword Oath 2/3"
        } else if hasActiveBuff("EF4", now: now) {
            nextGCD = "Sepulchre"; reason = "Sword Oath 3/3"
            followLabel = "Fast Blade"; followHint = "Restart Combo"
        } else if lastComboActionId == "9" {
            nextGCD = "Riot Blade"; reason = "Melee Combo 2/3"
            followLabel = "Royal Authority"; followHint = "Combo 3/3"
        } else if lastComboActionId == "F" {
            nextGCD = "Royal Authority"; reason = "Melee Combo 3/3"
            followLabel = "Atonement"; followHint = "Sword Oath"
        } else {
            nextGCD = "Fast Blade"; reason = "Melee Combo 1/3"
            followLabel = "Riot Blade"; followHint = "Combo 2/3"
        }

        if weave == nil && fofCD > 0 && fofCD <= 12.0 {
            followLabel = "FoF in \(Int(ceil(fofCD)))s"
            followHint = "Hold Sepulchre/DM"
        }

        return LivePriorityAdvice(
            nextGCD: nextGCD,
            nextGCDReason: reason,
            nextGCDUrgent: urgent,
            weaveAction: weave,
            weaveReason: weaveReason,
            followUpLabel: followLabel,
            followUpHint: followHint
        )
    }

    private func computeSGEPriority(now: Date, burstLive: Bool, nextBurstIn: Double?) -> LivePriorityAdvice {
        syncSgePhlegmaCharges(now: now)
        let lvl = primaryPlayerLevel
        let dosisName = lvl >= 82 ? "Dosis III" : (lvl >= 72 ? "Dosis II" : "Dosis")
        let eukDotName = lvl >= 82 ? "Euk. Dosis III" : (lvl >= 72 ? "Euk. Dosis II" : "Euk. Dosis")
        let phlegmaName = lvl >= 82 ? "Phlegma III" : (lvl >= 72 ? "Phlegma II" : "Phlegma")
        let hasDoT = dotStates["Eukrasian Dosis"] != nil
        let dotRem = dotStates["Eukrasian Dosis"]?.activeUntil.map { $0.timeIntervalSince(now) } ?? 0.0
        let psycheCD = cdRemaining("Psyche", now: now)
        let rhizoCD = cdRemaining("Rhizomata", now: now)
        let eukrasiaUp = hasActiveBuff("A2E", now: now)

        // 1. Weave priority (strictly gated by synced level!)
        var weave: String? = nil
        var weaveReason = ""
        if psycheCD <= 0.5 {
            weave = "Psyche"
            weaveReason = burstLive ? "Weave in 2m Buffs!" : "60s oGCD Ready!"
        } else if rhizoCD <= 0.5 {
            weave = "Rhizomata"
            weaveReason = "Free Addersgall!"
        }

        // 2. GCD priority (level-synced names!)
        let nextGCD: String
        let reason: String
        var urgent = false
        var followLabel = dosisName
        var followHint = "Keep ABC Rolling"

        if hasDoT && eukrasiaUp {
            nextGCD = eukDotName
            reason = "Apply DoT Now!"
            urgent = true
        } else if hasDoT && dotRem <= 3.5 {
            nextGCD = "Eukrasia → \(eukDotName)"
            reason = dotRem <= 0 ? "DoT Dropped!" : String(format: "DoT %.1fs left!", dotRem)
            urgent = true
        } else if lvl >= 26 && sgePhlegmaCharges >= 1.0 && (burstLive || sgePhlegmaCharges >= 1.85) {
            nextGCD = phlegmaName
            reason = burstLive ? "Spend in 2m Burst!" : "Prevent 2-Charge Cap!"
            urgent = true
            followLabel = sgePhlegmaCharges >= 2.0 ? phlegmaName : dosisName
            followHint = sgePhlegmaCharges >= 2.0 ? "2nd Charge" : "Filler"
        } else {
            nextGCD = dosisName
            reason = lvl >= 26 ? String(format: "Filler · %@ %.1f chg", phlegmaName, sgePhlegmaCharges) : "Filler · Keep ABC Rolling"
            if hasDoT && dotRem > 3.5 && dotRem <= 12.0 {
                followLabel = "DoT in \(Int(ceil(dotRem)))s"
                followHint = "Refresh <3.5s"
            } else if let nb = nextBurstIn, nb > 0 && nb <= 20.0 && lvl >= 26 {
                followLabel = "2m in \(Int(ceil(nb)))s"
                followHint = "Pool 2x \(phlegmaName)"
            } else if psycheCD < 900.0 && psycheCD > 0 && psycheCD <= 15.0 {
                followLabel = "Psyche in \(Int(ceil(psycheCD)))s"
                followHint = "60s oGCD"
            }
        }

        return LivePriorityAdvice(
            nextGCD: nextGCD,
            nextGCDReason: reason,
            nextGCDUrgent: urgent,
            weaveAction: weave,
            weaveReason: weaveReason,
            followUpLabel: followLabel,
            followUpHint: followHint
        )
    }

    private func computePCTPriority(now: Date, burstLive: Bool) -> LivePriorityAdvice {
        let starryCD = cdRemaining("Starry Muse", now: now)
        let strikingCD = cdRemaining("Striking Muse", now: now)
        let livingCD = cdRemaining("Living Muse", now: now)
        let mogCD = cdRemaining("Mog / Madeen", now: now)
        let hyperUp = hasActiveBuff("E68", now: now) || burstLive
        let subActive = hasActiveBuff("E5A", now: now)

        // 1. Weave priority
        var weave: String? = nil
        var weaveReason = ""
        if starryCD <= 0.5 && pctHasLandscapeCanvas {
            weave = "Starry Muse"
            weaveReason = "2m Raid Buff Ready!"
        } else if hasActiveBuff("E6A", now: now) {
            weave = "Subtractive Pal."
            weaveReason = "Free Subtractive!"
        } else if mogCD <= 0.5 && hyperUp {
            weave = "Mog / Madeen"
            weaveReason = "Portrait in Burst!"
        } else if (cdCharges("Living Muse", now: now) >= 2.85 || (hyperUp && cdCharges("Living Muse", now: now) >= 1.0)) && pctHasCreatureCanvas {
            weave = "Living Muse"
            weaveReason = cdCharges("Living Muse", now: now) >= 2.85 ? "Prevent 3-Charge Cap!" : "40s Muse Ready!"
        } else if strikingCD <= 0.5 && pctHasWeaponCanvas && pctHammerStage == 0 {
            weave = "Striking Muse"
            weaveReason = "60s Hammer Ready!"
        }

        // 2. GCD priority
        let nextGCD: String
        let reason: String
        var urgent = false
        var followLabel = ""
        var followHint = ""

        if hasActiveBuff("E61", now: now) {
            nextGCD = "Star Prism"; reason = "Burst Capstone!"; urgent = true
            followLabel = hasActiveBuff("E5F", now: now) ? "Rainbow Drip" : "Continue Burst"; followHint = "Hyperphantasia"
        } else if hasActiveBuff("E5F", now: now) {
            nextGCD = "Rainbow Drip"; reason = "Instant Rainbow Bright!"; urgent = true
            followLabel = subActive ? "Subtractive CYM" : "RGB Filler"; followHint = "Next GCD"
        } else if pctHammerStage > 0 && (hyperUp || buffRemaining("E60", now: now) < 10.0) {
            switch pctHammerStage {
            case 1: nextGCD = "Hammer Stamp"; reason = "Hammer 1/3"; followLabel = "Hammer Brush"; followHint = "Hammer 2/3"
            case 2: nextGCD = "Hammer Brush"; reason = "Hammer 2/3"; followLabel = "Polishing Hammer"; followHint = "Hammer 3/3"
            default: nextGCD = "Polishing Hammer"; reason = "Hammer 3/3"; followLabel = subActive ? "Subtractive CYM" : "RGB"; followHint = "Next"
            }
            urgent = hyperUp
        } else if hasActiveBuff("E6B", now: now) && hyperUp {
            nextGCD = "Comet in Black"; reason = "Black Paint in Burst!"; urgent = true
            followLabel = subActive ? "Subtractive CYM" : "Star Prism"; followHint = "Hyperphantasia"
        } else if subActive {
            switch pctLastElementalStep {
            case 1: nextGCD = "Stone in Yellow"; reason = "Subtractive 2/3"; followLabel = "Thunder in Mag."; followHint = "Subtractive 3/3"
            case 2: nextGCD = "Thunder in Mag."; reason = "Subtractive 3/3"; followLabel = "RGB / Motifs"; followHint = "Combo End"
            default: nextGCD = "Blizzard in Cyan"; reason = "Subtractive 1/3"; followLabel = "Stone in Yellow"; followHint = "Subtractive 2/3"
            }
        } else if !pctHasLandscapeCanvas && starryCD <= 18.0 {
            nextGCD = "Starry Sky Motif"; reason = "Prep 2m Landscape!"; urgent = true
            followLabel = "Starry Muse"; followHint = "In \(Int(ceil(starryCD)))s"
        } else if !pctHasWeaponCanvas && strikingCD <= 12.0 {
            nextGCD = "Hammer Motif"; reason = "Prep Weapon Canvas!"
            followLabel = "Striking Muse"; followHint = "In \(Int(ceil(strikingCD)))s"
        } else if !pctHasCreatureCanvas && livingCD <= 10.0 {
            nextGCD = "Creature Motif"; reason = "Prep Living Muse!"
            followLabel = "Living Muse"; followHint = "In \(Int(ceil(livingCD)))s"
        } else {
            switch pctLastElementalStep {
            case 1: nextGCD = "Aero in Green"; reason = "RGB Combo 2/3"; followLabel = "Water in Blue"; followHint = "RGB 3/3"
            case 2: nextGCD = "Water in Blue"; reason = "RGB Combo 3/3"; followLabel = "Fire in Red"; followHint = "RGB 1/3"
            default: nextGCD = "Fire in Red"; reason = "RGB Combo 1/3"; followLabel = "Aero in Green"; followHint = "RGB 2/3"
            }
        }

        return LivePriorityAdvice(
            nextGCD: nextGCD,
            nextGCDReason: reason,
            nextGCDUrgent: urgent,
            weaveAction: weave,
            weaveReason: weaveReason,
            followUpLabel: followLabel,
            followUpHint: followHint
        )
    }

    private func computeUniversalPriority(now: Date) -> LivePriorityAdvice {
        // 1. Highest-priority ready offensive oGCD
        var weave: String? = nil
        var weaveReason = ""
        for (name, st) in cdStates.sorted(by: { $0.value.spec.cooldown > $1.value.spec.cooldown }) where !st.spec.isGCD {
            let ready = st.activeMaxCharges > 1
                ? cdCharges(name, now: now) >= Double(st.activeMaxCharges) - 0.15
                : (st.readyAt.map { now >= $0 } ?? false)
            if ready {
                weave = st.spec.name
                weaveReason = st.activeMaxCharges > 1 ? "Prevent Charge Cap!" : (st.spec.isBurstCD ? "Burst oGCD Ready!" : "Offensive CD Ready")
                break
            }
        }
        // 2. Expiring DoT, expiring proc, or ready offensive GCD
        for (_, st) in dotStates where st.spec.refreshThreshold > 0 {
            let rem = st.activeUntil.map { $0.timeIntervalSince(now) } ?? 0.0
            if rem <= st.spec.refreshThreshold {
                return LivePriorityAdvice(
                    nextGCD: st.spec.name,
                    nextGCDReason: rem <= 0 ? "Reapply Now!" : String(format: "Refresh (%.1fs)", rem),
                    nextGCDUrgent: true,
                    weaveAction: weave,
                    weaveReason: weaveReason,
                    followUpLabel: "Filler GCD",
                    followUpHint: "Keep ABC Rolling"
                )
            }
        }
        for (_, st) in cdStates where st.spec.isGCD {
            if let readyAt = st.readyAt, now >= readyAt {
                return LivePriorityAdvice(
                    nextGCD: st.spec.name,
                    nextGCDReason: "Core GCD CD Ready!",
                    nextGCDUrgent: true,
                    weaveAction: weave,
                    weaveReason: weaveReason,
                    followUpLabel: "Filler GCD",
                    followUpHint: "Keep ABC Rolling"
                )
            }
        }
        return LivePriorityAdvice(
            nextGCD: "Keep GCD Rolling",
            nextGCDReason: "Maintain 98%+ ABC",
            nextGCDUrgent: false,
            weaveAction: weave,
            weaveReason: weaveReason,
            followUpLabel: "Watch CDs / 2m",
            followUpHint: primaryPlayerJob
        )
    }

    private func emitSnapshot(now: Date = Date()) {
        guard enabled else { return }
        onSnapshotUpdated?(currentSnapshot(now: now))
    }

    /// Fallback level-cap inference when the player casts a strictly lower-tier synced action (e.g. if app launched mid-dungeon).
    private static let syncedActionMaxLevel: [String: Int] = [
        // SGE: Dosis (<72), Dosis II (<82), Phlegma (<72), Phlegma II (<82), Eukrasian Dosis (<72), Eukrasian Dosis II (<82)
        "5EDB": 71, "5EF2": 81, "5EE1": 71, "5EF3": 81, "5EE5": 71, "5EF4": 81,
        // WAR: Berserk (<70)
        "26": 69,
        // PLD: Spirits Within (<86), Requiescat (<96)
        "1D": 85, "1CD7": 95,
        // GNB: Danger Zone (<80)
        "3F10": 79,
        // DRG: Jump (<74)
        "5C": 73,
        // NIN: Mug (<66)
        "8C8": 65,
        // WHM: Aero (<46), Aero II (<72)
        "79": 45, "84": 71,
        // AST: Combust (<46), Combust II (<72)
        "E0F": 45, "1D0A": 71,
    ]

    private func inferSyncedLevelFromAction(_ aid: String) {
        if let maxLvl = Self.syncedActionMaxLevel[aid], primaryPlayerLevel > maxLvl {
            updatePrimaryPlayerLevel(maxLvl)
        }
    }

    private func isPrimaryPlayer(id: String, name: String) -> Bool {
        if !primaryPlayerId.isEmpty && id.caseInsensitiveCompare(primaryPlayerId) == .orderedSame {
            return true
        }
        if !primaryPlayerName.isEmpty && name == primaryPlayerName {
            return true
        }
        return false
    }
}
