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

    init(ids: [String], name: String, cooldown: Double, isBurstCD: Bool = false, isGCD: Bool = false) {
        self.abilityIds = Set(ids.map { $0.uppercased() })
        self.name = name
        self.cooldown = cooldown
        self.isBurstCD = isBurstCD
        self.isGCD = isGCD
    }
}

struct TrackedDoTSpec: Sendable {
    let statusIds: Set<String>
    let name: String
    let isSelfBuff: Bool
    let refreshThreshold: Double
    let earlyClipThreshold: Double

    init(ids: [String], name: String, isSelfBuff: Bool = false, refreshAt: Double = 3.5, earlyClipAbove: Double = 5.0) {
        self.statusIds = Set(ids.map { $0.uppercased() })
        self.name = name
        self.isSelfBuff = isSelfBuff
        self.refreshThreshold = refreshAt
        self.earlyClipThreshold = earlyClipAbove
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

    // MARK: Live Pull Telemetry
    private var inCombat: Bool = false
    private var combatStartTime: Date?
    private var lastEventTime: Date?
    private var lastGCDTime: Date?
    private var lastGCDAbilityId: String = ""
    private var lastGCDExpectedSlot: Double = 2.50
    private var activeCastStartedAt: Date?
    private var activeCastDuration: Double = 0.0
    private var activeCastAbilityId: String = ""
    private var weavesSinceLastGCD: Int = 0
    private var gcdCount: Int = 0
    private var activeGCDSeconds: Double = 0.0
    private var deadGCDSeconds: Double = 0.0
    private var weaveClipCount: Int = 0
    private var worstClipSeconds: Double = 0.0

    // Cooldown tracking per pull
    private struct CDState {
        let spec: TrackedOffenseCDSpec
        var uses: Int = 0
        var lastUsedAt: Date?
        var readyAt: Date?
        var totalDrift: Double = 0.0
        var burstAlignedUses: Int = 0
    }
    private var cdStates: [String: CDState] = [:] // keyed by spec.name
    private var recentCastDedup: [String: Date] = [:]

    // DoT & self-buff tracking per pull
    private struct DoTState {
        let spec: TrackedDoTSpec
        var activeUntil: Date?
        var totalUptimeSeconds: Double = 0.0
        var lastTickAccountedAt: Date?
        var earlyClips: Int = 0
    }
    private var dotStates: [String: DoTState] = [:] // keyed by spec.name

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

    // Continuous Mid-Fight Live Priority Advisor state (SGE / PLD / PCT + 18-job fallback)
    private var activeSelfBuffs: [String: Date] = [:]        // effectId -> expiresAt
    private var pldBladeStage: Int = 0                       // 0=none, 1=Confiteor, 2=Faith, 3=Truth, 4=Valor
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

    /// Dawntrail 7.x The Balance Openers for the user's 3 primary jobs (`SGE`, `PLD`, `PCT`).
    static let openerDefinitions: [String: OpenerDefinition] = [
        "SGE": OpenerDefinition(
            job: "SGE",
            title: "SGE 7.x Standard Opener",
            steps: [
                OpenerStep(index: 0, ids: ["5EE2"], label: "Eukrasia", isWeave: false, hint: "Prepull -2s"),
                OpenerStep(index: 1, ids: ["5EFA", "5EFC"], label: "Euk. Dosis III", isWeave: false, hint: "Pull DoT (or Toxikon)"),
                OpenerStep(index: 2, ids: ["5EF8"], label: "Dosis III", isWeave: false, hint: "GCD 2"),
                OpenerStep(index: 3, ids: ["5EF8"], label: "Dosis III", isWeave: false, hint: "GCD 3 (2m buffs up)"),
                OpenerStep(index: 4, ids: ["5EF9"], label: "Phlegma III", isWeave: false, hint: "Burst GCD 1"),
                OpenerStep(index: 5, ids: ["90A9"], label: "Psyche", isWeave: true, hint: "Weave inside buffs!", isOptional: true),
                OpenerStep(index: 6, ids: ["5EF9"], label: "Phlegma III", isWeave: false, hint: "Burst GCD 2"),
                OpenerStep(index: 7, ids: ["5EF8"], label: "Dosis III", isWeave: false, hint: "Filler GCD"),
                OpenerStep(index: 8, ids: ["5EF8"], label: "Dosis III", isWeave: false, hint: "Filler GCD"),
                OpenerStep(index: 9, ids: ["5EF8"], label: "Dosis III", isWeave: false, hint: "Opener complete"),
            ]
        ),
        "PLD": OpenerDefinition(
            job: "PLD",
            title: "PLD 7.x Standard Opener",
            steps: [
                OpenerStep(index: 0, ids: ["1CD8"], label: "Holy Spirit", isWeave: false, hint: "Prepull -1.75s"),
                OpenerStep(index: 1, ids: ["9"], label: "Fast Blade", isWeave: false, hint: "GCD 1 (Pot)"),
                OpenerStep(index: 2, ids: ["F"], label: "Riot Blade", isWeave: false, hint: "GCD 2"),
                OpenerStep(index: 3, ids: ["DD3"], label: "Royal Authority", isWeave: false, hint: "GCD 3 -> Double Weave"),
                OpenerStep(index: 4, ids: ["14"], label: "Fight or Flight", isWeave: true, hint: "Weave 1/2", isOptional: true),
                OpenerStep(index: 5, ids: ["9039", "1CD7"], label: "Imperator", isWeave: true, hint: "Weave 2/2", isOptional: true),
                OpenerStep(index: 6, ids: ["404B"], label: "Confiteor", isWeave: false, hint: "Burst GCD 1"),
                OpenerStep(index: 7, ids: ["17"], label: "Circle of Scorn", isWeave: true, hint: "Weave 1/2", isOptional: true),
                OpenerStep(index: 8, ids: ["6493"], label: "Expiacion", isWeave: true, hint: "Weave 2/2", isOptional: true),
                OpenerStep(index: 9, ids: ["6494"], label: "Blade of Faith", isWeave: false, hint: "Burst GCD 2"),
                OpenerStep(index: 10, ids: ["404D"], label: "Intervene", isWeave: true, hint: "Weave Charge 1", isOptional: true),
                OpenerStep(index: 11, ids: ["6495"], label: "Blade of Truth", isWeave: false, hint: "Burst GCD 3"),
                OpenerStep(index: 12, ids: ["404D"], label: "Intervene", isWeave: true, hint: "Weave Charge 2", isOptional: true),
                OpenerStep(index: 13, ids: ["6496"], label: "Blade of Valor", isWeave: false, hint: "Burst GCD 4"),
                OpenerStep(index: 14, ids: ["903A"], label: "Blade of Honor", isWeave: true, hint: "Weave Finisher!", isOptional: true),
                OpenerStep(index: 15, ids: ["DD2"], label: "Goring Blade", isWeave: false, hint: "Burst GCD 5"),
                OpenerStep(index: 16, ids: ["404C"], label: "Atonement", isWeave: false, hint: "Sword Oath 1/3"),
                OpenerStep(index: 17, ids: ["9036"], label: "Supplication", isWeave: false, hint: "Sword Oath 2/3"),
                OpenerStep(index: 18, ids: ["9037"], label: "Sepulchre", isWeave: false, hint: "Sword Oath 3/3"),
                OpenerStep(index: 19, ids: ["1CD8"], label: "Holy Spirit", isWeave: false, hint: "Divine Might Finish!"),
            ]
        ),
        "PCT": OpenerDefinition(
            job: "PCT",
            title: "PCT 7.x 2nd-GCD Starry Opener",
            steps: [
                OpenerStep(index: 0, ids: ["8780"], label: "Rainbow Drip", isWeave: false, hint: "Prepull -4s (3 Canvases)"),
                OpenerStep(index: 1, ids: ["875A"], label: "Fire in Red", isWeave: false, hint: "GCD 1 -> Double Weave"),
                OpenerStep(index: 2, ids: ["876E", "876F", "8770", "8771"], label: "Living Muse", isWeave: true, hint: "Pom/Wing/Claw/Maw", isOptional: true),
                OpenerStep(index: 3, ids: ["8772"], label: "Striking Muse", isWeave: true, hint: "Prep Hammer", isOptional: true),
                OpenerStep(index: 4, ids: ["8769", "876A", "876B", "8768", "875B"], label: "Wing Motif / Aero", isWeave: false, hint: "GCD 2 -> Starry Muse"),
                OpenerStep(index: 5, ids: ["8773"], label: "Starry Muse", isWeave: true, hint: "2m Raid Buff!", isOptional: true),
                OpenerStep(index: 6, ids: ["877B"], label: "Subtractive Pal.", isWeave: true, hint: "Free Subtractive", isOptional: true),
                OpenerStep(index: 7, ids: ["8776"], label: "Hammer Stamp", isWeave: false, hint: "Hammer 1/3"),
                OpenerStep(index: 8, ids: ["8777"], label: "Hammer Brush", isWeave: false, hint: "Hammer 2/3"),
                OpenerStep(index: 9, ids: ["8778"], label: "Polishing Hammer", isWeave: false, hint: "Hammer 3/3"),
                OpenerStep(index: 10, ids: ["8767"], label: "Comet in Black", isWeave: false, hint: "Hyperphantasia 1"),
                OpenerStep(index: 11, ids: ["875D"], label: "Blizzard in Cyan", isWeave: false, hint: "Hyperphantasia 2"),
                OpenerStep(index: 12, ids: ["875E"], label: "Stone in Yellow", isWeave: false, hint: "Hyperphantasia 3"),
                OpenerStep(index: 13, ids: ["875F"], label: "Thunder in Mag.", isWeave: false, hint: "Hyperphantasia 4"),
                OpenerStep(index: 14, ids: ["8779"], label: "Star Prism", isWeave: false, hint: "Burst Capstone!"),
                OpenerStep(index: 15, ids: ["8780"], label: "Rainbow Drip", isWeave: false, hint: "Instant Rainbow Bright!"),
            ]
        ),
    ]

    /// Core 30s/60s/120s offensive CDs across all 21 Dawntrail combat jobs (XIVAPI v2 verified).
    private static let jobOffenseCDs: [String: [TrackedOffenseCDSpec]] = [
        // Priority Mains
        "SGE": [
            TrackedOffenseCDSpec(ids: ["5EF9"], name: "Phlegma III", cooldown: 40, isBurstCD: true, isGCD: true),
            TrackedOffenseCDSpec(ids: ["90A9"], name: "Psyche", cooldown: 60, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["5EF5"], name: "Rhizomata", cooldown: 90, isBurstCD: false),
        ],
        "PLD": [
            TrackedOffenseCDSpec(ids: ["14"], name: "Fight or Flight", cooldown: 60, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["9039", "1CD7"], name: "Imperator", cooldown: 60, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["17"], name: "Circle of Scorn", cooldown: 30, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["6493"], name: "Expiacion", cooldown: 30, isBurstCD: true),
        ],
        "PCT": [
            TrackedOffenseCDSpec(ids: ["8773"], name: "Starry Muse", cooldown: 120, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["8772"], name: "Striking Muse", cooldown: 60, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["876E", "876F", "8770", "8771"], name: "Living Muse", cooldown: 40, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["8774", "8775"], name: "Mog / Madeen", cooldown: 30, isBurstCD: true),
        ],
        // Other Tanks
        "WAR": [
            TrackedOffenseCDSpec(ids: ["1CDD"], name: "Inner Release", cooldown: 60, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["1CDB"], name: "Upheaval", cooldown: 30, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["34"], name: "Infuriate", cooldown: 60, isBurstCD: false),
        ],
        "DRK": [
            TrackedOffenseCDSpec(ids: ["1CDE"], name: "Delirium", cooldown: 60, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["4058"], name: "Living Shadow", cooldown: 120, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["649D"], name: "Shadowbringer", cooldown: 60, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["E3B"], name: "Carve and Spit", cooldown: 60, isBurstCD: true),
        ],
        "GNB": [
            TrackedOffenseCDSpec(ids: ["3F0A"], name: "No Mercy", cooldown: 60, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["3F12"], name: "Gnashing Fang", cooldown: 30, isBurstCD: true, isGCD: true),
            TrackedOffenseCDSpec(ids: ["3F24"], name: "Bloodfest", cooldown: 120, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["3F1F"], name: "Bow Shock", cooldown: 60, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["3F25"], name: "Blasting Zone", cooldown: 30, isBurstCD: true),
        ],
        // Other Healers
        "WHM": [
            TrackedOffenseCDSpec(ids: ["DF3"], name: "Assize", cooldown: 40, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["88"], name: "Presence of Mind", cooldown: 120, isBurstCD: true),
        ],
        "SCH": [
            TrackedOffenseCDSpec(ids: ["A6"], name: "Aetherflow", cooldown: 60, isBurstCD: false),
            TrackedOffenseCDSpec(ids: ["1D0C"], name: "Chain Stratagem", cooldown: 120, isBurstCD: true),
        ],
        "AST": [
            TrackedOffenseCDSpec(ids: ["40A8"], name: "Divination", cooldown: 120, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["1D0F"], name: "Earthly Star", cooldown: 60, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["E16"], name: "Lightspeed", cooldown: 60, isBurstCD: false),
        ],
        // Melee DPS
        "MNK": [
            TrackedOffenseCDSpec(ids: ["1CE3"], name: "Riddle of Fire", cooldown: 60, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["1CE4"], name: "Brotherhood", cooldown: 120, isBurstCD: true),
        ],
        "DRG": [
            TrackedOffenseCDSpec(ids: ["55"], name: "Lance Charge", cooldown: 60, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["DE5"], name: "Battle Litany", cooldown: 120, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["405E"], name: "High Jump", cooldown: 30, isBurstCD: false),
            TrackedOffenseCDSpec(ids: ["DE3"], name: "Geirskogul", cooldown: 60, isBurstCD: true),
        ],
        "NIN": [
            TrackedOffenseCDSpec(ids: ["905E"], name: "Kunai's Bane", cooldown: 60, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["905D"], name: "Dokumori", cooldown: 120, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["DEE"], name: "Dream Within a Dream", cooldown: 60, isBurstCD: true),
        ],
        "SAM": [
            TrackedOffenseCDSpec(ids: ["1D4B"], name: "Meikyo Shisui", cooldown: 55, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["4062"], name: "Ikishoten", cooldown: 120, isBurstCD: true),
        ],
        "RPR": [
            TrackedOffenseCDSpec(ids: ["5F55"], name: "Arcane Circle", cooldown: 120, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["5F49"], name: "Gluttony", cooldown: 60, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["5F3C"], name: "Soul Slice", cooldown: 30, isBurstCD: false, isGCD: true),
        ],
        "VPR": [
            TrackedOffenseCDSpec(ids: ["8757"], name: "Serpent's Ire", cooldown: 120, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["873C"], name: "Vicewinder", cooldown: 40, isBurstCD: true, isGCD: true),
        ],
        // Physical Ranged
        "BRD": [
            TrackedOffenseCDSpec(ids: ["65"], name: "Raging Strikes", cooldown: 120, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["76"], name: "Battle Voice", cooldown: 120, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["64B9"], name: "Radiant Finale", cooldown: 110, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["DE6"], name: "Empyreal Arrow", cooldown: 15, isBurstCD: false),
        ],
        "MCH": [
            TrackedOffenseCDSpec(ids: ["B3E"], name: "Wildfire", cooldown: 120, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["1CF6"], name: "Barrel Stabilizer", cooldown: 120, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["4074"], name: "Air Anchor", cooldown: 40, isBurstCD: false, isGCD: true),
            TrackedOffenseCDSpec(ids: ["4072"], name: "Drill", cooldown: 20, isBurstCD: false, isGCD: true),
            TrackedOffenseCDSpec(ids: ["64BC"], name: "Chain Saw", cooldown: 60, isBurstCD: true, isGCD: true),
        ],
        "DNC": [
            TrackedOffenseCDSpec(ids: ["3E7D"], name: "Standard Step", cooldown: 30, isBurstCD: false, isGCD: true),
            TrackedOffenseCDSpec(ids: ["3E7E"], name: "Technical Step", cooldown: 120, isBurstCD: true, isGCD: true),
            TrackedOffenseCDSpec(ids: ["3E8B"], name: "Devilment", cooldown: 120, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["3E8D"], name: "Flourish", cooldown: 60, isBurstCD: true),
        ],
        // Casters
        "BLM": [
            TrackedOffenseCDSpec(ids: ["DF5"], name: "Ley Lines", cooldown: 120, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["9E"], name: "Manafont", cooldown: 100, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["64C4"], name: "Amplifier", cooldown: 120, isBurstCD: true),
        ],
        "SMN": [
            TrackedOffenseCDSpec(ids: ["64C9"], name: "Searing Light", cooldown: 120, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["407C"], name: "Energy Drain", cooldown: 60, isBurstCD: false),
        ],
        "RDM": [
            TrackedOffenseCDSpec(ids: ["1D60"], name: "Embolden", cooldown: 120, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["1D61"], name: "Manafication", cooldown: 110, isBurstCD: true),
            TrackedOffenseCDSpec(ids: ["1D5D"], name: "Fleche", cooldown: 25, isBurstCD: false),
            TrackedOffenseCDSpec(ids: ["1D5F"], name: "Contre Sixte", cooldown: 35, isBurstCD: false),
        ],
    ]

    /// Tracked DoTs & core upkeep self-buffs (XIVAPI v2 Status IDs).
    private static let jobDoTs: [String: [TrackedDoTSpec]] = [
        "SGE": [TrackedDoTSpec(ids: ["A38"], name: "Eukrasian Dosis III")],
        "WHM": [TrackedDoTSpec(ids: ["74F"], name: "Dia")],
        "SCH": [TrackedDoTSpec(ids: ["767"], name: "Biolysis")],
        "AST": [TrackedDoTSpec(ids: ["759"], name: "Combust III")],
        "WAR": [TrackedDoTSpec(ids: ["A75"], name: "Surging Tempest", isSelfBuff: true, refreshAt: 6.0, earlyClipAbove: 45.0)],
        "GNB": [TrackedDoTSpec(ids: ["72D"], name: "Sonic Break", refreshAt: 0.0, earlyClipAbove: 20.0)],
        "MNK": [TrackedDoTSpec(ids: ["BB9"], name: "Disciplined Fist", isSelfBuff: true, refreshAt: 4.0, earlyClipAbove: 10.0)],
        "DRG": [TrackedDoTSpec(ids: ["A9F"], name: "Chaotic Spring")],
        "SAM": [TrackedDoTSpec(ids: ["4CC"], name: "Higanbana", refreshAt: 4.0, earlyClipAbove: 10.0)],
        "RPR": [TrackedDoTSpec(ids: ["A1A"], name: "Death's Design", refreshAt: 5.0, earlyClipAbove: 45.0)],
        "VPR": [TrackedDoTSpec(ids: ["E53", "1003"], name: "Noxious Gnash", refreshAt: 5.0, earlyClipAbove: 30.0)],
        "BRD": [
            TrackedDoTSpec(ids: ["4B0"], name: "Caustic Bite", refreshAt: 4.0, earlyClipAbove: 8.0),
            TrackedDoTSpec(ids: ["4B1"], name: "Stormbite", refreshAt: 4.0, earlyClipAbove: 8.0),
        ],
        "BLM": [TrackedDoTSpec(ids: ["F1F", "F20"], name: "High Thunder", refreshAt: 3.5, earlyClipAbove: 6.0)],
    ]

    /// Tracked `Ready` procs: effectId -> (displayName, consumerAbilityIds).
    private static let trackedProcs: [String: (name: String, consumers: Set<String>)] = [
        "76E": ("Atonement Ready", ["404C"]),
        "EF3": ("Supplication Ready", ["9036"]),
        "EF4": ("Sepulchre Ready", ["9037"]),
        "A71": ("Divine Might", ["1CD8", "404A"]),
        "EF7": ("Blade of Honor Ready", ["903A"]),
        "F07": ("Goring Blade Ready", ["DD2"]),
        "E61": ("Starstruck", ["8779"]),
        "E5F": ("Rainbow Bright", ["8780"]),
        "E60": ("Hammer Time", ["8776", "8777", "8778"]),
        "E6A": ("Subtractive Spectrum", ["877B"]),
        "A5":  ("Firestarter", ["98"]),
        "4D2": ("Verfire Ready", ["1D56"]),
        "4D3": ("Verstone Ready", ["1D57"]),
    ]

    /// Non-standard GCD recast durations (e.g. PCT 3.3s Subtractive / 4.0s Motifs / 6.0s Rainbow Drip, SGE 1.0s Eukrasia).
    private static let specialGCDRecasts: [String: Double] = [
        "5EE2": 1.0,  // Eukrasia
        "5EFA": 1.5,  // Eukrasian Dosis III
        "875D": 3.3,  // Blizzard in Cyan
        "875E": 3.3,  // Stone in Yellow
        "875F": 3.3,  // Thunder in Magenta
        "8767": 3.3,  // Comet in Black
        "8768": 4.0, "8769": 4.0, "876A": 4.0, "876B": 4.0, "876C": 4.0, "876D": 4.0, // PCT Motifs
        "8780": 6.0,  // Hardcast Rainbow Drip (reduced to 2.5s when Rainbow Bright active)
    ]

    /// Known oGCD Ability IDs (never counted as GCDs for ABC uptime).
    private static let knownOGCDIds: Set<String> = {
        var set: Set<String> = [
            // Neutral utility, defensive mits, heals, movement, potions
            "1D8A", "1D89", "1D87", "1D88", "1D7D", "1D6F", "1D6D", "1D71", "1D72", "1D7F", "1D90",
            "1D6B", "1D6C", "1D6E", "1D70", "1D76", "1D77", "1D79", "1D7A", "1D7B", "1D7C", "1D7E",
            "3", "4", "34E", // Sprint, Return, Medicine/Gemdraught
            // SGE oGCDs
            "5EEA", "5EEB", "5EEC", "5EED", "5EEE", "5EEF", "5EF0", "5EF5", "5EF6", "5EF7", "5EFD", "90A9", "90AB", "5EE6", "5EDD",
            // PLD oGCDs
            "14", "17", "1C", "1E", "DD4", "1CD7", "1CD9", "404D", "6493", "9039", "903A", "11", "6492", "9038",
            // PCT oGCDs
            "876E", "876F", "8770", "8771", "8772", "8773", "8774", "8775", "877B", "877C", "877D", "877E",
        ]
        for list in jobOffenseCDs.values {
            for spec in list where !spec.isGCD {
                set.formUnion(spec.abilityIds)
            }
        }
        return set
    }()

    /// Neutral utility/mitigation/potion skills ignored by Opener Drills so defensive play never breaks a streak.
    private static let drillNeutralIds: Set<String> = [
        "7", "8", "3", "34E", // Auto-attacks, Sprint, Potion
        "1D8A", "1D89", "1D87", "1D88", "1D7D", "1D6F", "1D6D", "1D71", "1D72", "1D7F", "1D90",
        "1D6B", "1D6C", "1D6E", "1D70", "1D76", "1D77", "1D79", "1D7A", "1D7B", "1D7C", "1D7E",
        // SGE heals/mits/movement
        "5EEA", "5EEB", "5EEC", "5EED", "5EEE", "5EEF", "5EF0", "5EF5", "5EF6", "5EF7", "5EFD", "90AB", "5EE6", "5EDD",
        // PLD mits/utility
        "1C", "1E", "DD4", "1CD9", "11", "6492", "9038",
        // PCT defense/movement
        "877C", "877D", "877E",
    ]

    /// Expected 1-2-3 combo follow-ups for broken-combo detection.
    private static let comboRequires: [String: (requiredPrev: String, name: String)] = [
        // PLD: Fast Blade (9) -> Riot Blade (F) -> Royal Authority (DD3)
        "F":   ("9", "Riot Blade"),
        "DD3": ("F", "Royal Authority"),
    ]

    private static let comboStarters: Set<String> = ["9"]

    // MARK: Lifecycle & Controls

    func updatePrimaryPlayer(id: String, name: String, job: String) {
        if !id.isEmpty { primaryPlayerId = id.uppercased() }
        if !name.isEmpty { primaryPlayerName = name }
        if !job.isEmpty && job != "ADV" {
            let changed = (job != primaryPlayerJob)
            primaryPlayerJob = job
            if changed {
                rebuildJobTrackers()
                if activeOpener != nil && activeOpener?.job != job {
                    // Auto-switch opener if user switches between SGE/PLD/PCT
                    if let def = Self.openerDefinitions[job] {
                        startOpenerDrill(forJob: def.job)
                    } else {
                        stopOpenerDrill()
                    }
                }
                emitSnapshot()
            }
        }
    }

    func updateZoneName(_ name: String) {
        activeZoneName = name
    }

    /// Starts or resets a Guided Opener Drill for `job` (defaults to current job, or `SGE`/`PLD`/`PCT`).
    @discardableResult
    func startOpenerDrill(forJob jobOverride: String? = nil) -> Bool {
        let targetJob = (jobOverride ?? primaryPlayerJob).uppercased()
        guard let def = Self.openerDefinitions[targetJob] else {
            drillFeedbackText = "Opener drills ready for SGE, PLD, PCT (switch job or pick one)"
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
        resetPullCounters()
        emitSnapshot()
    }

    func resetForWipe(now: Date = Date()) {
        finalizePullIfNeeded(now: now)
        resetPullCounters()
        // If an opener drill is armed, auto-reset it for the next pull!
        if let def = activeOpener {
            _ = startOpenerDrill(forJob: def.job)
        } else {
            emitSnapshot()
        }
    }

    private func rebuildJobTrackers() {
        cdStates.removeAll()
        for spec in Self.jobOffenseCDs[primaryPlayerJob] ?? [] {
            cdStates[spec.name] = CDState(spec: spec)
        }
        dotStates.removeAll()
        for spec in Self.jobDoTs[primaryPlayerJob] ?? [] {
            dotStates[spec.name] = DoTState(spec: spec)
        }
    }

    private func resetPullCounters() {
        inCombat = false
        combatStartTime = nil
        lastEventTime = nil
        lastGCDTime = nil
        lastGCDAbilityId = ""
        lastGCDExpectedSlot = 2.50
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
        activeSelfBuffs.removeAll()
        pldBladeStage = 0
        sgePhlegmaCharges = 2.0
        sgePhlegmaUpdatedAt = nil
        pctHasCreatureCanvas = true
        pctHasWeaponCanvas = true
        pctHasLandscapeCanvas = true
        pctHammerStage = 0
        pctLastElementalStep = 0
        rebuildJobTrackers()
    }

    // MARK: ACT Log Line Ingestion

    func processLogFields(_ fields: [String], now: Date = Date()) {
        guard enabled, let code = fields.first else { return }

        switch code {
        case "260":
            // InCombat (`260|ts|inACTCombat|inGameCombat|...`)
            let nowInCombat = (fields.count > 2 && fields[2] == "1") || (fields.count > 3 && fields[3] == "1")
            if nowInCombat && !inCombat {
                startPullIfNeeded(now: now)
            } else if !nowInCombat && inCombat {
                finalizePullIfNeeded(now: now)
                inCombat = false
                emitSnapshot(now: now)
            }

        case "33":
            // ActorControl wipe (`40000005` / `40000010`)
            if fields.count > 3 && (fields[3] == "40000005" || fields[3] == "40000010") {
                resetForWipe(now: now)
            }

        case "20":
            // StartsUsing (`20|ts|srcId|src|aid|ability|tgtId|tgt|castTime`)
            guard fields.count > 8 else { return }
            guard isPrimaryPlayer(id: fields[2], name: fields[3]) else { return }
            let aid = fields[4].uppercased()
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
            let aid = fields[4].uppercased()
            let abilityName = fields[5]
            // Ignore auto-attacks (`7` attack, `8` shot)
            if aid == "7" || aid == "8" || aid == "07" || aid == "08" { return }
            // Deduplicate multi-target `22` AOE hits within 0.35s
            if let prev = recentCastDedup[aid], now.timeIntervalSince(prev) < 0.35 {
                return
            }
            recentCastDedup[aid] = now
            handleSelfAbility(aid: aid, abilityName: abilityName, now: now)

        case "26":
            // GainsEffect (`26|ts|effectId|effect|dur|srcId|src|tgtId|tgt|count`)
            guard fields.count > 8 else { return }
            let efId = fields[2].uppercased()
            let dur = Double(fields[4]) ?? 15.0
            let srcIsSelf = isPrimaryPlayer(id: fields[5], name: fields[6])
            let tgtIsSelf = isPrimaryPlayer(id: fields[7], name: fields[8])
            if srcIsSelf || tgtIsSelf {
                handleSelfGainsEffect(efId: efId, duration: dur, srcIsSelf: srcIsSelf, tgtIsSelf: tgtIsSelf, now: now)
            }

        case "30":
            // LosesEffect (`30|ts|effectId|effect|dur|srcId|src|tgtId|tgt|count`)
            guard fields.count > 7 else { return }
            let efId = fields[2].uppercased()
            let srcIsSelf = isPrimaryPlayer(id: fields[5], name: fields[6])
            let tgtIsSelf = isPrimaryPlayer(id: fields[7], name: fields.count > 8 ? fields[8] : "")
            if srcIsSelf || tgtIsSelf {
                handleSelfLosesEffect(efId: efId, srcIsSelf: srcIsSelf, tgtIsSelf: tgtIsSelf, now: now)
            }

        default:
            break
        }
    }

    // MARK: Core Handlers

    private func startPullIfNeeded(now: Date) {
        if !inCombat {
            resetPullCounters()
            inCombat = true
            combatStartTime = now
            lastEventTime = now
            // Seed initial ready time for CDs so we don't flag drift before opener finishes
            for (k, var st) in cdStates {
                st.readyAt = now.addingTimeInterval(8.0)
                cdStates[k] = st
            }
            emitSnapshot(now: now)
        }
    }

    private func handleSelfAbility(aid: String, abilityName: String, now: Date) {
        // Auto-start striking dummy / combat pull tracking on first offensive action
        if !inCombat && !Self.drillNeutralIds.contains(aid) {
            startPullIfNeeded(now: now)
        }
        lastEventTime = now
        recentPlayerActionTimes[aid] = now

        let isOGCD = Self.knownOGCDIds.contains(aid)

        // 1. ABC GCD Uptime & oGCD Weave Clip Detection
        var detectedClipDelta: Double = 0.0
        if isOGCD {
            weavesSinceLastGCD += 1
        } else {
            gcdCount += 1
            // Determine expected slot duration for this GCD
            var slot = Self.specialGCDRecasts[aid] ?? 2.50
            if aid == "8780", activeProcs["E5F"] != nil {
                // Instant Rainbow Bright Rainbow Drip uses a normal 2.5s recast
                slot = 2.50
            }
            if activeCastAbilityId == aid, activeCastDuration > 0 {
                slot = max(slot, activeCastDuration + 0.10)
            }

            if let prevTime = lastGCDTime {
                let actualGap = now.timeIntervalSince(prevTime)
                let expected = lastGCDExpectedSlot
                if actualGap > expected + 0.18 && actualGap < expected + 1.45 && weavesSinceLastGCD > 0 {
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
                } else if actualGap > expected + 0.25 {
                    let dead = actualGap - expected
                    deadGCDSeconds += dead
                    activeGCDSeconds += expected
                } else {
                    activeGCDSeconds += min(actualGap, expected)
                }
            } else {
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

        // 2. Cooldown Drift & 2-Minute Burst Alignment
        let burstState = queryPartyBurstState?()
        let inPartyBurst = !(burstState?.activeBuffs.isEmpty ?? true)
        for (name, var st) in cdStates {
            if st.spec.abilityIds.contains(aid) {
                if let readyAt = st.readyAt, now > readyAt {
                    let drift = now.timeIntervalSince(readyAt)
                    if drift > 1.0 && drift < 120.0 {
                        st.totalDrift += drift
                    }
                }
                st.uses += 1
                st.lastUsedAt = now
                st.readyAt = now.addingTimeInterval(st.spec.cooldown)
                if st.spec.isBurstCD {
                    burstTotalMajorCDs += 1
                    if inPartyBurst {
                        st.burstAlignedUses += 1
                        burstAlignedCount += 1
                    }
                }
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

    private func handleSelfGainsEffect(efId: String, duration: Double, srcIsSelf: Bool, tgtIsSelf: Bool, now: Date) {
        // Track DoTs (srcIsSelf) & upkeep self-buffs (tgtIsSelf)
        for (name, var st) in dotStates {
            guard st.spec.statusIds.contains(efId) else { continue }
            if st.spec.isSelfBuff ? tgtIsSelf : srcIsSelf {
                accountDoTUptime(state: &st, now: now)
                if let existingUntil = st.activeUntil, existingUntil > now {
                    let remaining = existingUntil.timeIntervalSince(now)
                    if remaining > st.spec.earlyClipThreshold {
                        st.earlyClips += 1
                        transientNudge = (
                            CoachNudge(tag: "DOT", message: String(format: "Early refresh on %@ (%.1fs left)", name, remaining), urgency: .warn),
                            now.addingTimeInterval(4.0)
                        )
                    }
                }
                st.activeUntil = now.addingTimeInterval(max(duration, 3.0))
                st.lastTickAccountedAt = now
                dotStates[name] = st
                emitSnapshot(now: now)
            }
        }

        // Track Ready procs on self
        if tgtIsSelf, let proc = Self.trackedProcs[efId] {
            activeProcs[efId] = (proc.name, now.addingTimeInterval(max(duration, 3.0)))
        }
        // Track live combat buffs for Mid-Fight Priority Advisor (FoF, Requiescat, Confiteor Ready, Eukrasia, PCT Subtractive/Aetherhues/Monochrome/Hyperphantasia)
        if tgtIsSelf {
            let trackedBuffIds: Set<String> = ["4C", "558", "559", "BCB", "A2E", "E5A", "E5B", "E5C", "E68", "E6B", "E60", "E61", "E5F", "E6A"]
            if trackedBuffIds.contains(efId) {
                activeSelfBuffs[efId] = now.addingTimeInterval(max(duration, 3.0))
                if efId == "BCB" && pldBladeStage == 0 { pldBladeStage = 1 }
                if efId == "E60" && pctHammerStage == 0 { pctHammerStage = 1 }
                if efId == "E5B" { pctLastElementalStep = 1 }
                if efId == "E5C" { pctLastElementalStep = 2 }
                emitSnapshot(now: now)
            }
        }
    }

    private func handleSelfLosesEffect(efId: String, srcIsSelf: Bool, tgtIsSelf: Bool, now: Date) {
        for (name, var st) in dotStates {
            guard st.spec.statusIds.contains(efId) else { continue }
            if st.spec.isSelfBuff ? tgtIsSelf : srcIsSelf {
                accountDoTUptime(state: &st, now: now)
                st.activeUntil = nil
                st.lastTickAccountedAt = now
                dotStates[name] = st
                emitSnapshot(now: now)
            }
        }

        if tgtIsSelf, activeSelfBuffs.removeValue(forKey: efId) != nil {
            if efId == "558" || efId == "559" {
                // Requiescat faded: clear blade chain if still pending
                if pldBladeStage > 0 { pldBladeStage = 0 }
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
        guard let start = combatStartTime, gcdCount >= 3 else { return nil }
        let duration = max(1.0, (lastEventTime ?? now).timeIntervalSince(start))
        let report = buildReport(now: lastEventTime ?? now, duration: duration)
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

    private func buildReport(now: Date, duration: Double) -> PullRotationReport {
        // Compute GCD Uptime %
        let denom = max(1.0, activeGCDSeconds + deadGCDSeconds)
        let uptimePct = min(100.0, (activeGCDSeconds / denom) * 100.0)

        // Cooldown efficiency table
        var cdRows: [CooldownReportRow] = []
        for (_, st) in cdStates.sorted(by: { $0.value.spec.cooldown > $1.value.spec.cooldown }) {
            let possible = max(1, Int(floor(duration / st.spec.cooldown)) + 1)
            // Account for currently-sitting drift at end of pull
            var finalDrift = st.totalDrift
            if let readyAt = st.readyAt, now > readyAt {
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
                String(format: "Keep your GCD rolling — %.1f%% ABC uptime (%.1fs dead time; target 98%%+)", uptimePct, deadGCDSeconds)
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
            deadGCDSeconds: deadGCDSeconds,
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
        let combatSecs = combatStartTime.map { max(0.0, now.timeIntervalSince($0)) } ?? 0.0
        let denom = max(1.0, activeGCDSeconds + deadGCDSeconds)
        let uptimePct = gcdCount > 0 ? min(100.0, (activeGCDSeconds / denom) * 100.0) : 100.0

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

            // 2. Cooldown Drift Nudges (> 2.5s off CD in combat)
            for (_, st) in cdStates.sorted(by: { $0.value.spec.cooldown > $1.value.spec.cooldown }) {
                if let readyAt = st.readyAt, now > readyAt {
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
        // SGE Phlegma 2-charge recharge tracker (40s/charge)
        if primaryPlayerJob == "SGE" {
            syncSgePhlegmaCharges(now: now)
            if aid == "5EF9" { // Phlegma III
                sgePhlegmaCharges = max(0.0, sgePhlegmaCharges - 1.0)
            } else if aid == "5EE2" { // Eukrasia
                activeSelfBuffs["A2E"] = now.addingTimeInterval(15.0)
            } else if aid == "5EFA" { // Eukrasian Dosis III consumes Eukrasia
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
    }

    private func syncSgePhlegmaCharges(now: Date) {
        if let prev = sgePhlegmaUpdatedAt {
            let dt = max(0.0, now.timeIntervalSince(prev))
            sgePhlegmaCharges = min(2.0, sgePhlegmaCharges + dt / 40.0)
        }
        sgePhlegmaUpdatedAt = now
    }

    private func cdRemaining(_ name: String, now: Date) -> Double {
        guard let st = cdStates[name], let readyAt = st.readyAt else { return 0.0 }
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
        case "PLD": return computePLDPriority(now: now, burstLive: burstLive)
        case "SGE": return computeSGEPriority(now: now, burstLive: burstLive, nextBurstIn: nextBurstIn)
        case "PCT": return computePCTPriority(now: now, burstLive: burstLive)
        default:    return computeUniversalPriority(now: now)
        }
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
        let dotRem = dotStates["Eukrasian Dosis III"]?.activeUntil.map { $0.timeIntervalSince(now) } ?? 0.0
        let psycheCD = cdRemaining("Psyche", now: now)
        let rhizoCD = cdRemaining("Rhizomata", now: now)
        let eukrasiaUp = hasActiveBuff("A2E", now: now)

        // 1. Weave priority
        var weave: String? = nil
        var weaveReason = ""
        if psycheCD <= 0.5 {
            weave = "Psyche"
            weaveReason = burstLive ? "Weave in 2m Buffs!" : "60s oGCD Ready!"
        } else if rhizoCD <= 0.5 {
            weave = "Rhizomata"
            weaveReason = "Free Addersgall!"
        }

        // 2. GCD priority
        let nextGCD: String
        let reason: String
        var urgent = false
        var followLabel = "Dosis III"
        var followHint = "Keep ABC Rolling"

        if eukrasiaUp {
            nextGCD = "Euk. Dosis III"
            reason = "Apply DoT Now!"
            urgent = true
        } else if dotRem <= 3.5 {
            nextGCD = "Eukrasia → DoT"
            reason = dotRem <= 0 ? "DoT Dropped!" : String(format: "DoT %.1fs left!", dotRem)
            urgent = true
        } else if sgePhlegmaCharges >= 1.0 && (burstLive || sgePhlegmaCharges >= 1.85) {
            nextGCD = "Phlegma III"
            reason = burstLive ? "Spend in 2m Burst!" : "Prevent 2-Charge Cap!"
            urgent = true
            followLabel = sgePhlegmaCharges >= 2.0 ? "Phlegma III" : "Dosis III"
            followHint = sgePhlegmaCharges >= 2.0 ? "2nd Charge" : "Filler"
        } else {
            nextGCD = "Dosis III"
            reason = String(format: "Filler · Phlegma %.1f chg", sgePhlegmaCharges)
            if dotRem > 3.5 && dotRem <= 12.0 {
                followLabel = "DoT in \(Int(ceil(dotRem)))s"
                followHint = "Refresh <3.5s"
            } else if let nb = nextBurstIn, nb > 0 && nb <= 20.0 {
                followLabel = "2m in \(Int(ceil(nb)))s"
                followHint = "Pool 2x Phlegma"
            } else if psycheCD > 0 && psycheCD <= 15.0 {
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
        } else if livingCD <= 0.5 && pctHasCreatureCanvas {
            weave = "Living Muse"
            weaveReason = "40s Muse Ready!"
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
        for (_, st) in cdStates.sorted(by: { $0.value.spec.cooldown > $1.value.spec.cooldown }) where !st.spec.isGCD {
            if let readyAt = st.readyAt, now >= readyAt {
                weave = st.spec.name
                weaveReason = st.spec.isBurstCD ? "Burst oGCD Ready!" : "Offensive CD Ready"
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
