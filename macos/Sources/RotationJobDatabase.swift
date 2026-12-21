import Foundation

/// Complete Dawntrail 7.x verified database for ALL 21 FFXIV combat jobs:
/// - Authentic The Balance 7.x Opener Drills (all 21 jobs, starting with WAR, SGE, PLD, PCT)
/// - Core 30s/60s/120s Offensive Cooldowns, DoTs, Self-Buffs, Combos, and Ready Procs
/// - Continuous Mid-Fight Live Priority Advisors for all 21 jobs
///
/// Every Action & Status ID is verified directly against `https://v2.xivapi.com` (`IsPvP=false`).
enum RotationJobDatabase {
    /// Ordered list of all 21 combat jobs grouped by role (featured mains first for fast access).
    static let allJobsOrdered: [String] = [
        // Featured Mains
        "WAR", "SGE", "PLD", "PCT",
        // Tanks
        "DRK", "GNB",
        // Healers
        "WHM", "SCH", "AST",
        // Melee DPS
        "MNK", "DRG", "NIN", "SAM", "RPR", "VPR",
        // Physical Ranged
        "BRD", "MCH", "DNC",
        // Casters
        "BLM", "SMN", "RDM",
    ]

    // MARK: - 1. All 21 Dawntrail 7.x Opener Drills

    static let openerDefinitions: [String: OpenerDefinition] = [
        // ══════════════════════════════════════════════════════════════════
        // TANKS (WAR, PLD, DRK, GNB)
        // ══════════════════════════════════════════════════════════════════
        "WAR": OpenerDefinition(
            job: "WAR",
            title: "WAR 7.x Standard Opener",
            steps: [
                OpenerStep(index: 0, ids: ["2E"], label: "Tomahawk", isWeave: false, hint: "Pull / Ranged"),
                OpenerStep(index: 1, ids: ["34"], label: "Infuriate", isWeave: true, hint: "Weave Nascent Chaos", isOptional: true),
                OpenerStep(index: 2, ids: ["1F"], label: "Heavy Swing", isWeave: false, hint: "Combo 1/3"),
                OpenerStep(index: 3, ids: ["25"], label: "Maim", isWeave: false, hint: "Combo 2/3"),
                OpenerStep(index: 4, ids: ["2D"], label: "Storm's Eye", isWeave: false, hint: "Surging Tempest!"),
                OpenerStep(index: 5, ids: ["1CDD"], label: "Inner Release", isWeave: true, hint: "60s Burst!", isOptional: true),
                OpenerStep(index: 6, ids: ["4051"], label: "Inner Chaos", isWeave: false, hint: "Spend Nascent Chaos"),
                OpenerStep(index: 7, ids: ["1CDB"], label: "Upheaval", isWeave: true, hint: "Weave 1/2", isOptional: true),
                OpenerStep(index: 8, ids: ["1CDA"], label: "Onslaught", isWeave: true, hint: "Weave 2/2", isOptional: true),
                OpenerStep(index: 9, ids: ["6499"], label: "Primal Rend", isWeave: false, hint: "Big Crit GCD!"),
                OpenerStep(index: 10, ids: ["1CDA"], label: "Onslaught", isWeave: true, hint: "Weave Charge 2", isOptional: true),
                OpenerStep(index: 11, ids: ["903D"], label: "Primal Ruination", isWeave: false, hint: "Lv100 Finisher!"),
                OpenerStep(index: 12, ids: ["DDD"], label: "Fell Cleave", isWeave: false, hint: "IR Stack 1/3"),
                OpenerStep(index: 13, ids: ["DDD"], label: "Fell Cleave", isWeave: false, hint: "IR Stack 2/3"),
                OpenerStep(index: 14, ids: ["DDD"], label: "Fell Cleave", isWeave: false, hint: "IR Stack 3/3"),
                OpenerStep(index: 15, ids: ["903C"], label: "Primal Wrath", isWeave: true, hint: "Weave Wrathful!", isOptional: true),
                OpenerStep(index: 16, ids: ["34"], label: "Infuriate", isWeave: true, hint: "2nd Infuriate!", isOptional: true),
                OpenerStep(index: 17, ids: ["4051"], label: "Inner Chaos", isWeave: false, hint: "Burst Finisher!"),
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
        "DRK": OpenerDefinition(
            job: "DRK",
            title: "DRK 7.x Standard Opener",
            steps: [
                OpenerStep(index: 0, ids: ["E21"], label: "Hard Slash", isWeave: false, hint: "Combo 1/3"),
                OpenerStep(index: 1, ids: ["4056"], label: "Edge of Shadow", isWeave: true, hint: "Darkside Up!", isOptional: true),
                OpenerStep(index: 2, ids: ["4058"], label: "Living Shadow", isWeave: true, hint: "120s Esteem!", isOptional: true),
                OpenerStep(index: 3, ids: ["E27"], label: "Syphon Strike", isWeave: false, hint: "Combo 2/3"),
                OpenerStep(index: 4, ids: ["E30"], label: "Souleater", isWeave: false, hint: "Combo 3/3"),
                OpenerStep(index: 5, ids: ["1CDE"], label: "Delirium", isWeave: true, hint: "60s Burst!", isOptional: true),
                OpenerStep(index: 6, ids: ["E37"], label: "Salted Earth", isWeave: true, hint: "Weave Ground DoT", isOptional: true),
                OpenerStep(index: 7, ids: ["9040", "1CE0"], label: "Scarlet Delirium", isWeave: false, hint: "Delirium 1/3"),
                OpenerStep(index: 8, ids: ["649D"], label: "Shadowbringer", isWeave: true, hint: "Weave Charge 1", isOptional: true),
                OpenerStep(index: 9, ids: ["4056"], label: "Edge of Shadow", isWeave: true, hint: "MP Dump", isOptional: true),
                OpenerStep(index: 10, ids: ["9041", "1CE0"], label: "Comeuppance", isWeave: false, hint: "Delirium 2/3"),
                OpenerStep(index: 11, ids: ["E3B"], label: "Carve and Spit", isWeave: true, hint: "60s oGCD", isOptional: true),
                OpenerStep(index: 12, ids: ["4056"], label: "Edge of Shadow", isWeave: true, hint: "MP Dump", isOptional: true),
                OpenerStep(index: 13, ids: ["9042", "1CE0"], label: "Torcleaver", isWeave: false, hint: "Delirium 3/3"),
                OpenerStep(index: 14, ids: ["649D"], label: "Shadowbringer", isWeave: true, hint: "Weave Charge 2", isOptional: true),
                OpenerStep(index: 15, ids: ["649B"], label: "Salt & Darkness", isWeave: true, hint: "Detonate Salted!", isOptional: true),
                OpenerStep(index: 16, ids: ["9044"], label: "Disesteem", isWeave: false, hint: "Lv100 Finisher!"),
            ]
        ),
        "GNB": OpenerDefinition(
            job: "GNB",
            title: "GNB 7.x Standard Opener",
            steps: [
                OpenerStep(index: 0, ids: ["3F09"], label: "Keen Edge", isWeave: false, hint: "Combo 1/3"),
                OpenerStep(index: 1, ids: ["3F0B"], label: "Brutal Shell", isWeave: false, hint: "Combo 2/3"),
                OpenerStep(index: 2, ids: ["3F0A"], label: "No Mercy", isWeave: true, hint: "60s Burst!", isOptional: true),
                OpenerStep(index: 3, ids: ["3F24"], label: "Bloodfest", isWeave: true, hint: "+3 Carts & Reign!", isOptional: true),
                OpenerStep(index: 4, ids: ["3F12"], label: "Gnashing Fang", isWeave: false, hint: "Fang 1/3"),
                OpenerStep(index: 5, ids: ["3F1C"], label: "Jugular Rip", isWeave: true, hint: "Continuation!", isOptional: true),
                OpenerStep(index: 6, ids: ["3F1F"], label: "Bow Shock", isWeave: true, hint: "60s DoT oGCD", isOptional: true),
                OpenerStep(index: 7, ids: ["3F19"], label: "Sonic Break", isWeave: false, hint: "No Mercy DoT"),
                OpenerStep(index: 8, ids: ["3F25"], label: "Blasting Zone", isWeave: true, hint: "30s oGCD", isOptional: true),
                OpenerStep(index: 9, ids: ["64A0"], label: "Double Down", isWeave: false, hint: "Big Burst GCD!"),
                OpenerStep(index: 10, ids: ["3F13"], label: "Savage Claw", isWeave: false, hint: "Fang 2/3"),
                OpenerStep(index: 11, ids: ["3F1D"], label: "Abdomen Tear", isWeave: true, hint: "Continuation!", isOptional: true),
                OpenerStep(index: 12, ids: ["3F16"], label: "Wicked Talon", isWeave: false, hint: "Fang 3/3"),
                OpenerStep(index: 13, ids: ["3F1E"], label: "Eye Gouge", isWeave: true, hint: "Continuation!", isOptional: true),
                OpenerStep(index: 14, ids: ["9049"], label: "Reign of Beasts", isWeave: false, hint: "Lion Heart 1/3"),
                OpenerStep(index: 15, ids: ["904A"], label: "Noble Blood", isWeave: false, hint: "Lion Heart 2/3"),
                OpenerStep(index: 16, ids: ["904B"], label: "Lion Heart", isWeave: false, hint: "Lion Heart 3/3!"),
            ]
        ),

        // ══════════════════════════════════════════════════════════════════
        // HEALERS (SGE, WHM, SCH, AST)
        // ══════════════════════════════════════════════════════════════════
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
        "WHM": OpenerDefinition(
            job: "WHM",
            title: "WHM 7.x Standard Opener",
            steps: [
                OpenerStep(index: 0, ids: ["6503"], label: "Glare III", isWeave: false, hint: "Prepull -1.5s"),
                OpenerStep(index: 1, ids: ["4094"], label: "Dia", isWeave: false, hint: "Apply 30s DoT"),
                OpenerStep(index: 2, ids: ["6503"], label: "Glare III", isWeave: false, hint: "GCD 2"),
                OpenerStep(index: 3, ids: ["6503"], label: "Glare III", isWeave: false, hint: "GCD 3 -> PoM + Assize"),
                OpenerStep(index: 4, ids: ["88"], label: "Presence of Mind", isWeave: true, hint: "120s Haste + Glare IV", isOptional: true),
                OpenerStep(index: 5, ids: ["DF3"], label: "Assize", isWeave: true, hint: "40s Burst oGCD", isOptional: true),
                OpenerStep(index: 6, ids: ["9091"], label: "Glare IV", isWeave: false, hint: "Sacred Sight 1/3"),
                OpenerStep(index: 7, ids: ["9091"], label: "Glare IV", isWeave: false, hint: "Sacred Sight 2/3"),
                OpenerStep(index: 8, ids: ["9091"], label: "Glare IV", isWeave: false, hint: "Sacred Sight 3/3"),
                OpenerStep(index: 9, ids: ["6503"], label: "Glare III", isWeave: false, hint: "Continue ABC!"),
            ]
        ),
        "SCH": OpenerDefinition(
            job: "SCH",
            title: "SCH 7.x Standard Opener",
            steps: [
                OpenerStep(index: 0, ids: ["6509"], label: "Broil IV", isWeave: false, hint: "Prepull -1.5s"),
                OpenerStep(index: 1, ids: ["409C"], label: "Biolysis", isWeave: false, hint: "Apply 30s DoT"),
                OpenerStep(index: 2, ids: ["A6"], label: "Aetherflow", isWeave: true, hint: "+3 Aetherflow", isOptional: true),
                OpenerStep(index: 3, ids: ["6509"], label: "Broil IV", isWeave: false, hint: "GCD 2"),
                OpenerStep(index: 4, ids: ["6509"], label: "Broil IV", isWeave: false, hint: "GCD 3 -> Chain!"),
                OpenerStep(index: 5, ids: ["1D0C"], label: "Chain Stratagem", isWeave: true, hint: "2m Raid Buff!", isOptional: true),
                OpenerStep(index: 6, ids: ["A7"], label: "Energy Drain", isWeave: true, hint: "Weave ED 1/3", isOptional: true),
                OpenerStep(index: 7, ids: ["6509"], label: "Broil IV", isWeave: false, hint: "GCD 4 -> Baneful"),
                OpenerStep(index: 8, ids: ["9094"], label: "Baneful Impaction", isWeave: true, hint: "Lv92 DoT oGCD!", isOptional: true),
                OpenerStep(index: 9, ids: ["A7"], label: "Energy Drain", isWeave: true, hint: "Weave ED 2/3", isOptional: true),
                OpenerStep(index: 10, ids: ["6509"], label: "Broil IV", isWeave: false, hint: "GCD 5"),
                OpenerStep(index: 11, ids: ["A7"], label: "Energy Drain", isWeave: true, hint: "Weave ED 3/3", isOptional: true),
            ]
        ),
        "AST": OpenerDefinition(
            job: "AST",
            title: "AST 7.x Standard Opener",
            steps: [
                OpenerStep(index: 0, ids: ["650F"], label: "Fall Malefic", isWeave: false, hint: "Prepull -1.5s"),
                OpenerStep(index: 1, ids: ["40AA"], label: "Combust III", isWeave: false, hint: "Apply 30s DoT"),
                OpenerStep(index: 2, ids: ["E16"], label: "Lightspeed", isWeave: true, hint: "Weave Window!", isOptional: true),
                OpenerStep(index: 3, ids: ["650F"], label: "Fall Malefic", isWeave: false, hint: "GCD 2"),
                OpenerStep(index: 4, ids: ["650F"], label: "Fall Malefic", isWeave: false, hint: "GCD 3 -> Divination!"),
                OpenerStep(index: 5, ids: ["40A8"], label: "Divination", isWeave: true, hint: "2m Raid Buff!", isOptional: true),
                OpenerStep(index: 6, ids: ["1D14"], label: "Lord of Crowns", isWeave: true, hint: "Burst Card oGCD", isOptional: true),
                OpenerStep(index: 7, ids: ["650F"], label: "Fall Malefic", isWeave: false, hint: "GCD 4 -> Oracle!"),
                OpenerStep(index: 8, ids: ["90A5"], label: "Oracle", isWeave: true, hint: "Lv92 Finisher!", isOptional: true),
                OpenerStep(index: 9, ids: ["1D0F"], label: "Earthly Star", isWeave: true, hint: "60s Star", isOptional: true),
                OpenerStep(index: 10, ids: ["650F"], label: "Fall Malefic", isWeave: false, hint: "Continue ABC!"),
            ]
        ),

        // ══════════════════════════════════════════════════════════════════
        // MELEE DPS (MNK, DRG, NIN, SAM, RPR, VPR)
        // ══════════════════════════════════════════════════════════════════
        "MNK": OpenerDefinition(
            job: "MNK",
            title: "MNK 7.x Solar-Lunar Opener",
            steps: [
                OpenerStep(index: 0, ids: ["4A"], label: "Dragon Kick", isWeave: false, hint: "Opo Fury"),
                OpenerStep(index: 1, ids: ["3D", "9052"], label: "Twin Snakes", isWeave: false, hint: "Raptor Fury -> Buffs"),
                OpenerStep(index: 2, ids: ["1CE3"], label: "Riddle of Fire", isWeave: true, hint: "60s Burst!", isOptional: true),
                OpenerStep(index: 3, ids: ["1CE4"], label: "Brotherhood", isWeave: true, hint: "2m Raid Buff!", isOptional: true),
                OpenerStep(index: 4, ids: ["42", "9053"], label: "Demolish", isWeave: false, hint: "Coeurl Fury"),
                OpenerStep(index: 5, ids: ["45"], label: "Perfect Balance", isWeave: true, hint: "Enter Lunar PB!", isOptional: true),
                OpenerStep(index: 6, ids: ["9051"], label: "Leaping Opo", isWeave: false, hint: "PB 1/3"),
                OpenerStep(index: 7, ids: ["DDB"], label: "Forbidden Chakra", isWeave: true, hint: "Spend 5 Chakra!", isOptional: true),
                OpenerStep(index: 8, ids: ["4A"], label: "Dragon Kick", isWeave: false, hint: "PB 2/3"),
                OpenerStep(index: 9, ids: ["64A6"], label: "Riddle of Wind", isWeave: true, hint: "90s Auto-Haste", isOptional: true),
                OpenerStep(index: 10, ids: ["9051"], label: "Leaping Opo", isWeave: false, hint: "PB 3/3"),
                OpenerStep(index: 11, ids: ["9054", "64A8"], label: "Elixir Burst", isWeave: false, hint: "Lunar Nadi!"),
                OpenerStep(index: 12, ids: ["9056"], label: "Fire's Reply", isWeave: false, hint: "Lv100 Finisher!"),
                OpenerStep(index: 13, ids: ["9055"], label: "Wind's Reply", isWeave: false, hint: "Lv96 Finisher!"),
            ]
        ),
        "DRG": OpenerDefinition(
            job: "DRG",
            title: "DRG 7.x Standard Opener",
            steps: [
                OpenerStep(index: 0, ids: ["4B", "405F"], label: "True Thrust", isWeave: false, hint: "Combo 1/5"),
                OpenerStep(index: 1, ids: ["905B"], label: "Spiral Blow", isWeave: false, hint: "Power Surge -> Buffs"),
                OpenerStep(index: 2, ids: ["55"], label: "Lance Charge", isWeave: true, hint: "60s Buff!", isOptional: true),
                OpenerStep(index: 3, ids: ["DE5"], label: "Battle Litany", isWeave: true, hint: "2m Raid Buff!", isOptional: true),
                OpenerStep(index: 4, ids: ["64AC"], label: "Chaotic Spring", isWeave: false, hint: "Apply DoT!"),
                OpenerStep(index: 5, ids: ["DE3"], label: "Geirskogul", isWeave: true, hint: "Enter Life of Dragon!", isOptional: true),
                OpenerStep(index: 6, ids: ["DE4"], label: "Wheeling Thrust", isWeave: false, hint: "Combo 4/5"),
                OpenerStep(index: 7, ids: ["405E"], label: "High Jump", isWeave: true, hint: "Weave 1/2", isOptional: true),
                OpenerStep(index: 8, ids: ["60"], label: "Dragonfire Dive", isWeave: true, hint: "Weave 2/2", isOptional: true),
                OpenerStep(index: 9, ids: ["9058"], label: "Drakesbane", isWeave: false, hint: "Combo 5/5"),
                OpenerStep(index: 10, ids: ["1CE8"], label: "Nastrond", isWeave: true, hint: "Life oGCD", isOptional: true),
                OpenerStep(index: 11, ids: ["9059"], label: "Rise of Dragon", isWeave: true, hint: "Lv92 oGCD", isOptional: true),
                OpenerStep(index: 12, ids: ["405F"], label: "Raiden Thrust", isWeave: false, hint: "Heavens Combo 1"),
                OpenerStep(index: 13, ids: ["4060"], label: "Stardiver", isWeave: true, hint: "Big Dive!", isOptional: true),
                OpenerStep(index: 14, ids: ["905A"], label: "Lance Barrage", isWeave: false, hint: "Heavens Combo 2"),
                OpenerStep(index: 15, ids: ["905C"], label: "Starcross", isWeave: true, hint: "Lv100 Weave!", isOptional: true),
                OpenerStep(index: 16, ids: ["1CE7"], label: "Mirage Dive", isWeave: true, hint: "Spend Dive Ready", isOptional: true),
                OpenerStep(index: 17, ids: ["64AB"], label: "Heavens' Thrust", isWeave: false, hint: "Big Combo Hit!"),
                OpenerStep(index: 18, ids: ["DE2"], label: "Fang and Claw", isWeave: false, hint: "Combo 4/5"),
                OpenerStep(index: 19, ids: ["9058"], label: "Drakesbane", isWeave: false, hint: "Opener Complete!"),
            ]
        ),
        "NIN": OpenerDefinition(
            job: "NIN",
            title: "NIN 7.x Standard Opener",
            steps: [
                OpenerStep(index: 0, ids: ["8DF"], label: "Suiton", isWeave: false, hint: "Prepull Shadow Walker"),
                OpenerStep(index: 1, ids: ["8C0"], label: "Spinning Edge", isWeave: false, hint: "Combo 1/3"),
                OpenerStep(index: 2, ids: ["8C2"], label: "Gust Slash", isWeave: false, hint: "Combo 2/3 -> Buffs"),
                OpenerStep(index: 3, ids: ["905D", "8C8"], label: "Dokumori", isWeave: true, hint: "2m Raid Buff!", isOptional: true),
                OpenerStep(index: 4, ids: ["406D"], label: "Bunshin", isWeave: true, hint: "90s Shadow Clone", isOptional: true),
                OpenerStep(index: 5, ids: ["64AE"], label: "Phantom Kamaitachi", isWeave: false, hint: "Spend Bunshin Proc"),
                OpenerStep(index: 6, ids: ["905E"], label: "Kunai's Bane", isWeave: true, hint: "60s Personal Vuln!", isOptional: true),
                OpenerStep(index: 7, ids: ["8D8"], label: "Kassatsu", isWeave: true, hint: "Prep Hyosho!", isOptional: true),
                OpenerStep(index: 8, ids: ["8CF"], label: "Aeolian Edge", isWeave: false, hint: "Combo 3/3"),
                OpenerStep(index: 9, ids: ["DEE"], label: "Dream Within Dream", isWeave: true, hint: "60s oGCD", isOptional: true),
                OpenerStep(index: 10, ids: ["406C"], label: "Hyosho Ranryu", isWeave: false, hint: "Huge Burst Ninjutsu!"),
                OpenerStep(index: 11, ids: ["1CEB"], label: "Ten Chi Jin", isWeave: true, hint: "120s TCJ!", isOptional: true),
                OpenerStep(index: 12, ids: ["9061"], label: "Tenri Jindo", isWeave: true, hint: "Lv100 TCJ Finisher!", isOptional: true),
                OpenerStep(index: 13, ids: ["8DB"], label: "Raiton", isWeave: false, hint: "Procs Raiju"),
                OpenerStep(index: 14, ids: ["64B2", "64B1"], label: "Fleeting Raiju", isWeave: false, hint: "Spend Raiju!"),
                OpenerStep(index: 15, ids: ["9060", "1CEA"], label: "Zesho Meppo", isWeave: true, hint: "Spend Ninki!", isOptional: true),
            ]
        ),
        "SAM": OpenerDefinition(
            job: "SAM",
            title: "SAM 7.x Standard Opener",
            steps: [
                OpenerStep(index: 0, ids: ["1D4B"], label: "Meikyo Shisui", isWeave: true, hint: "Prepull -10s", isOptional: true),
                OpenerStep(index: 1, ids: ["1D39"], label: "Gekko", isWeave: false, hint: "Fugetsu +13% Dmg"),
                OpenerStep(index: 2, ids: ["1D3A"], label: "Kasha", isWeave: false, hint: "Fuka Haste!"),
                OpenerStep(index: 3, ids: ["4062"], label: "Ikishoten", isWeave: true, hint: "120s +50 Kenki & Ogi", isOptional: true),
                OpenerStep(index: 4, ids: ["1D38"], label: "Yukikaze", isWeave: false, hint: "3rd Sen!"),
                OpenerStep(index: 5, ids: ["9066", "1D3F"], label: "Tendo Setsugekka", isWeave: false, hint: "Big Burst Iaijutsu!"),
                OpenerStep(index: 6, ids: ["4061"], label: "Hissatsu: Senei", isWeave: true, hint: "120s oGCD!", isOptional: true),
                OpenerStep(index: 7, ids: ["9068", "4066"], label: "Tendo Kaeshi", isWeave: false, hint: "Double Midare!"),
                OpenerStep(index: 8, ids: ["9064"], label: "Zanshin", isWeave: true, hint: "Lv96 Burst oGCD!", isOptional: true),
                OpenerStep(index: 9, ids: ["64B5"], label: "Ogi Namikiri", isWeave: false, hint: "Burst Finisher 1/2"),
                OpenerStep(index: 10, ids: ["64B6"], label: "Kaeshi: Namikiri", isWeave: false, hint: "Burst Finisher 2/2"),
                OpenerStep(index: 11, ids: ["9063"], label: "Gyofu", isWeave: false, hint: "Prep 1-Sen DoT"),
                OpenerStep(index: 12, ids: ["1D38"], label: "Yukikaze", isWeave: false, hint: "1 Sen Ready"),
                OpenerStep(index: 13, ids: ["1D41"], label: "Higanbana", isWeave: false, hint: "60s Boss DoT!"),
            ]
        ),
        "RPR": OpenerDefinition(
            job: "RPR",
            title: "RPR 7.x Standard Opener",
            steps: [
                OpenerStep(index: 0, ids: ["5F3A"], label: "Shadow of Death", isWeave: false, hint: "Death's Design +10%"),
                OpenerStep(index: 1, ids: ["5F3C"], label: "Soul Slice", isWeave: false, hint: "+50 Soul Gauge"),
                OpenerStep(index: 2, ids: ["5F55"], label: "Arcane Circle", isWeave: true, hint: "2m Raid Buff!", isOptional: true),
                OpenerStep(index: 3, ids: ["5F49"], label: "Gluttony", isWeave: true, hint: "60s Executioner!", isOptional: true),
                OpenerStep(index: 4, ids: ["906A", "5F3E"], label: "Exec. Gibbet", isWeave: false, hint: "Flank Executioner"),
                OpenerStep(index: 5, ids: ["906B", "5F3F"], label: "Exec. Gallows", isWeave: false, hint: "Rear Executioner"),
                OpenerStep(index: 6, ids: ["5F41"], label: "Plentiful Harvest", isWeave: false, hint: "+50 Shroud!"),
                OpenerStep(index: 7, ids: ["5F4A"], label: "Enshroud", isWeave: true, hint: "Enter Burst Shroud!", isOptional: true),
                OpenerStep(index: 8, ids: ["5F4B"], label: "Void Reaping", isWeave: false, hint: "Shroud 1/4"),
                OpenerStep(index: 9, ids: ["5F4C"], label: "Cross Reaping", isWeave: false, hint: "Shroud 2/4"),
                OpenerStep(index: 10, ids: ["5F4F"], label: "Lemure's Slice", isWeave: true, hint: "Weave 2 Stacks", isOptional: true),
                OpenerStep(index: 11, ids: ["5F4B"], label: "Void Reaping", isWeave: false, hint: "Shroud 3/4"),
                OpenerStep(index: 12, ids: ["9069"], label: "Sacrificium", isWeave: true, hint: "Lv92 Oblatio oGCD!", isOptional: true),
                OpenerStep(index: 13, ids: ["5F4C"], label: "Cross Reaping", isWeave: false, hint: "Shroud 4/4"),
                OpenerStep(index: 14, ids: ["5F4F"], label: "Lemure's Slice", isWeave: true, hint: "Weave 2 Stacks", isOptional: true),
                OpenerStep(index: 15, ids: ["5F4E"], label: "Communio", isWeave: false, hint: "Shroud Capstone!"),
                OpenerStep(index: 16, ids: ["906D"], label: "Perfectio", isWeave: false, hint: "Lv100 Finisher!"),
            ]
        ),
        "VPR": OpenerDefinition(
            job: "VPR",
            title: "VPR 7.x Standard Opener",
            steps: [
                OpenerStep(index: 0, ids: ["872F", "872E"], label: "Reaving Fangs", isWeave: false, hint: "Combo 1/3"),
                OpenerStep(index: 1, ids: ["8757"], label: "Serpent's Ire", isWeave: true, hint: "120s Ready to Reawaken", isOptional: true),
                OpenerStep(index: 2, ids: ["8731", "8730"], label: "Swiftskin's Sting", isWeave: false, hint: "Haste Buff!"),
                OpenerStep(index: 3, ids: ["8734", "8735", "8732", "8733"], label: "Hindsting / Flank", isWeave: false, hint: "Combo 3/3"),
                OpenerStep(index: 4, ids: ["873C"], label: "Vicewinder", isWeave: false, hint: "40s Coil Builder"),
                OpenerStep(index: 5, ids: ["873D"], label: "Hunter's Coil", isWeave: false, hint: "+10% Dmg -> Weave!"),
                OpenerStep(index: 6, ids: ["874C", "874D"], label: "Twinfang Bite", isWeave: true, hint: "Weave 1/2", isOptional: true),
                OpenerStep(index: 7, ids: ["874D", "874C"], label: "Twinblood Bite", isWeave: true, hint: "Weave 2/2", isOptional: true),
                OpenerStep(index: 8, ids: ["873E"], label: "Swiftskin's Coil", isWeave: false, hint: "Coil 2 -> Weave!"),
                OpenerStep(index: 9, ids: ["874D", "874C"], label: "Twinblood Bite", isWeave: true, hint: "Weave 1/2", isOptional: true),
                OpenerStep(index: 10, ids: ["874C", "874D"], label: "Twinfang Bite", isWeave: true, hint: "Weave 2/2", isOptional: true),
                OpenerStep(index: 11, ids: ["8742"], label: "Reawaken", isWeave: false, hint: "Enter Burst!"),
                OpenerStep(index: 12, ids: ["8743"], label: "First Generation", isWeave: false, hint: "Gen 1/4"),
                OpenerStep(index: 13, ids: ["8750"], label: "First Legacy", isWeave: true, hint: "Legacy 1", isOptional: true),
                OpenerStep(index: 14, ids: ["8744"], label: "Second Generation", isWeave: false, hint: "Gen 2/4"),
                OpenerStep(index: 15, ids: ["8751"], label: "Second Legacy", isWeave: true, hint: "Legacy 2", isOptional: true),
                OpenerStep(index: 16, ids: ["8745"], label: "Third Generation", isWeave: false, hint: "Gen 3/4"),
                OpenerStep(index: 17, ids: ["8752"], label: "Third Legacy", isWeave: true, hint: "Legacy 3", isOptional: true),
                OpenerStep(index: 18, ids: ["8746"], label: "Fourth Generation", isWeave: false, hint: "Gen 4/4"),
                OpenerStep(index: 19, ids: ["8753"], label: "Fourth Legacy", isWeave: true, hint: "Legacy 4", isOptional: true),
                OpenerStep(index: 20, ids: ["8747"], label: "Ouroboros", isWeave: false, hint: "Burst Capstone!"),
            ]
        ),

        // ══════════════════════════════════════════════════════════════════
        // PHYSICAL RANGED (BRD, MCH, DNC)
        // ══════════════════════════════════════════════════════════════════
        "BRD": OpenerDefinition(
            job: "BRD",
            title: "BRD 7.x Standard Opener",
            steps: [
                OpenerStep(index: 0, ids: ["1CEF"], label: "Stormbite", isWeave: false, hint: "Wind DoT -> Song!"),
                OpenerStep(index: 1, ids: ["DE7"], label: "Wanderer's Minuet", isWeave: true, hint: "Start WM Song", isOptional: true),
                OpenerStep(index: 2, ids: ["65"], label: "Raging Strikes", isWeave: true, hint: "120s Self Buff", isOptional: true),
                OpenerStep(index: 3, ids: ["1CEE"], label: "Caustic Bite", isWeave: false, hint: "Poison DoT -> Buffs!"),
                OpenerStep(index: 4, ids: ["76"], label: "Battle Voice", isWeave: true, hint: "2m Raid Buff 1/2", isOptional: true),
                OpenerStep(index: 5, ids: ["64B9"], label: "Radiant Finale", isWeave: true, hint: "2m Raid Buff 2/2", isOptional: true),
                OpenerStep(index: 6, ids: ["406F", "1CF1"], label: "Burst / Refulgent", isWeave: false, hint: "GCD 3"),
                OpenerStep(index: 7, ids: ["DE6"], label: "Empyreal Arrow", isWeave: true, hint: "15s Repertoire", isOptional: true),
                OpenerStep(index: 8, ids: ["6B"], label: "Barrage", isWeave: true, hint: "Triple Refulgent!", isOptional: true),
                OpenerStep(index: 9, ids: ["1CF1"], label: "Refulgent Arrow", isWeave: false, hint: "Barrage Burst!"),
                OpenerStep(index: 10, ids: ["DEA"], label: "Sidewinder", isWeave: true, hint: "60s oGCD", isOptional: true),
                OpenerStep(index: 11, ids: ["9070"], label: "Resonant Arrow", isWeave: false, hint: "Lv96 Barrage Proc!"),
                OpenerStep(index: 12, ids: ["9071"], label: "Radiant Encore", isWeave: false, hint: "Lv100 Finale Proc!"),
            ]
        ),
        "MCH": OpenerDefinition(
            job: "MCH",
            title: "MCH 7.x Standard Opener",
            steps: [
                OpenerStep(index: 0, ids: ["B3C"], label: "Reassemble", isWeave: true, hint: "Prepull Crit", isOptional: true),
                OpenerStep(index: 1, ids: ["4074"], label: "Air Anchor", isWeave: false, hint: "Pull +20 Battery"),
                OpenerStep(index: 2, ids: ["1CF6"], label: "Barrel Stabilizer", isWeave: true, hint: "120s Hyper + FMF!", isOptional: true),
                OpenerStep(index: 3, ids: ["4072"], label: "Drill", isWeave: false, hint: "20s Big GCD"),
                OpenerStep(index: 4, ids: ["9074", "9073"], label: "Checkmate / D.Chk", isWeave: true, hint: "Weave oGCD", isOptional: true),
                OpenerStep(index: 5, ids: ["64BC"], label: "Chain Saw", isWeave: false, hint: "60s +20 Battery"),
                OpenerStep(index: 6, ids: ["B3E"], label: "Wildfire", isWeave: true, hint: "120s Wildfire!", isOptional: true),
                OpenerStep(index: 7, ids: ["4339"], label: "Hypercharge", isWeave: true, hint: "1.5s Overheat!", isOptional: true),
                OpenerStep(index: 8, ids: ["9072"], label: "Blazing Shot", isWeave: false, hint: "Heat 1/5"),
                OpenerStep(index: 9, ids: ["9072"], label: "Blazing Shot", isWeave: false, hint: "Heat 2/5"),
                OpenerStep(index: 10, ids: ["9072"], label: "Blazing Shot", isWeave: false, hint: "Heat 3/5"),
                OpenerStep(index: 11, ids: ["9072"], label: "Blazing Shot", isWeave: false, hint: "Heat 4/5"),
                OpenerStep(index: 12, ids: ["9072"], label: "Blazing Shot", isWeave: false, hint: "Heat 5/5"),
                OpenerStep(index: 13, ids: ["9076"], label: "Full Metal Field", isWeave: false, hint: "Lv100 Auto-Crit!"),
                OpenerStep(index: 14, ids: ["9075"], label: "Excavator", isWeave: false, hint: "Lv96 Chain Saw Proc!"),
            ]
        ),
        "DNC": OpenerDefinition(
            job: "DNC",
            title: "DNC 7.x Standard Opener",
            steps: [
                OpenerStep(index: 0, ids: ["3E83"], label: "Standard Finish", isWeave: false, hint: "Pull Prepped Dance!"),
                OpenerStep(index: 1, ids: ["3E7E"], label: "Technical Step", isWeave: false, hint: "4-Step 2m Dance"),
                OpenerStep(index: 2, ids: ["3E84", "3F44"], label: "Technical Finish", isWeave: false, hint: "2m Raid Buff!"),
                OpenerStep(index: 3, ids: ["3E8B"], label: "Devilment", isWeave: true, hint: "Crit/DH Burst!", isOptional: true),
                OpenerStep(index: 4, ids: ["3E8D"], label: "Flourish", isWeave: true, hint: "Grant All Procs!", isOptional: true),
                OpenerStep(index: 5, ids: ["9079"], label: "Dance of the Dawn", isWeave: false, hint: "Lv100 Burst GCD!"),
                OpenerStep(index: 6, ids: ["64BF"], label: "Fan Dance IV", isWeave: true, hint: "Weave Fourfold!", isOptional: true),
                OpenerStep(index: 7, ids: ["64C0"], label: "Starfall Dance", isWeave: false, hint: "Auto-Crit Burst!"),
                OpenerStep(index: 8, ids: ["3E89"], label: "Fan Dance III", isWeave: true, hint: "Weave Threefold!", isOptional: true),
                OpenerStep(index: 9, ids: ["64BE"], label: "Tillana", isWeave: false, hint: "+50 Esprit!"),
                OpenerStep(index: 10, ids: ["9078"], label: "Finishing Move", isWeave: false, hint: "Lv96 Instant Std!"),
                OpenerStep(index: 11, ids: ["9077"], label: "Last Dance", isWeave: false, hint: "Lv92 Finisher!"),
            ]
        ),

        // ══════════════════════════════════════════════════════════════════
        // CASTERS (PCT, BLM, SMN, RDM)
        // ══════════════════════════════════════════════════════════════════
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
        "BLM": OpenerDefinition(
            job: "BLM",
            title: "BLM 7.x Standard Fire Opener",
            steps: [
                OpenerStep(index: 0, ids: ["98"], label: "Fire III", isWeave: false, hint: "Prepull -3.5s AF3"),
                OpenerStep(index: 1, ids: ["907A"], label: "High Thunder", isWeave: false, hint: "Apply DoT"),
                OpenerStep(index: 2, ids: ["DF9"], label: "Fire IV", isWeave: false, hint: "Astral Soul 1/6"),
                OpenerStep(index: 3, ids: ["DF9"], label: "Fire IV", isWeave: false, hint: "Astral Soul 2/6"),
                OpenerStep(index: 4, ids: ["DF9"], label: "Fire IV", isWeave: false, hint: "Astral Soul 3/6"),
                OpenerStep(index: 5, ids: ["1CFD"], label: "Triplecast", isWeave: true, hint: "Instant Weaves!", isOptional: true),
                OpenerStep(index: 6, ids: ["DF5"], label: "Ley Lines", isWeave: true, hint: "120s Haste Circle!", isOptional: true),
                OpenerStep(index: 7, ids: ["DF9"], label: "Fire IV", isWeave: false, hint: "Astral Soul 4/6"),
                OpenerStep(index: 8, ids: ["64C4"], label: "Amplifier", isWeave: true, hint: "+1 Polyglot!", isOptional: true),
                OpenerStep(index: 9, ids: ["DF9"], label: "Fire IV", isWeave: false, hint: "Astral Soul 5/6"),
                OpenerStep(index: 10, ids: ["DF9"], label: "Fire IV", isWeave: false, hint: "Astral Soul 6/6"),
                OpenerStep(index: 11, ids: ["907D"], label: "Flare Star", isWeave: false, hint: "Lv100 Finisher!"),
                OpenerStep(index: 12, ids: ["4079"], label: "Despair", isWeave: false, hint: "Drain MP -> Manafont"),
                OpenerStep(index: 13, ids: ["9E"], label: "Manafont", isWeave: true, hint: "Full MP + AF3!", isOptional: true),
                OpenerStep(index: 14, ids: ["DF9"], label: "Fire IV", isWeave: false, hint: "2nd Fire Phase!"),
            ]
        ),
        "SMN": OpenerDefinition(
            job: "SMN",
            title: "SMN 7.x Solar Bahamut Opener",
            steps: [
                OpenerStep(index: 0, ids: ["DFB"], label: "Ruin III", isWeave: false, hint: "Prepull -1.5s"),
                OpenerStep(index: 1, ids: ["9080", "1D03"], label: "Solar Bahamut", isWeave: false, hint: "120s Demi Summon!"),
                OpenerStep(index: 2, ids: ["64C9"], label: "Searing Light", isWeave: true, hint: "2m Raid Buff!", isOptional: true),
                OpenerStep(index: 3, ids: ["407C"], label: "Energy Drain", isWeave: true, hint: "+2 Aetherflow", isOptional: true),
                OpenerStep(index: 4, ids: ["9082", "64DC"], label: "Umbral Impulse", isWeave: false, hint: "Demi GCD 1"),
                OpenerStep(index: 5, ids: ["9086"], label: "Enkindle Solar", isWeave: true, hint: "Exodus!", isOptional: true),
                OpenerStep(index: 6, ids: ["9084"], label: "Sunflare", isWeave: true, hint: "Demi oGCD!", isOptional: true),
                OpenerStep(index: 7, ids: ["9082", "64DC"], label: "Umbral Impulse", isWeave: false, hint: "Demi GCD 2"),
                OpenerStep(index: 8, ids: ["907E", "B5"], label: "Necrotize", isWeave: true, hint: "Spend Flow 1/2", isOptional: true),
                OpenerStep(index: 9, ids: ["907F"], label: "Searing Flash", isWeave: true, hint: "Lv96 Burst oGCD!", isOptional: true),
                OpenerStep(index: 10, ids: ["9082", "64DC"], label: "Umbral Impulse", isWeave: false, hint: "Demi GCD 3"),
                OpenerStep(index: 11, ids: ["907E", "B5"], label: "Necrotize", isWeave: true, hint: "Spend Flow 2/2", isOptional: true),
                OpenerStep(index: 12, ids: ["9082", "64DC"], label: "Umbral Impulse", isWeave: false, hint: "Demi GCD 4"),
                OpenerStep(index: 13, ids: ["64EF"], label: "Summon Titan II", isWeave: false, hint: "Start Gem Phase!"),
            ]
        ),
        "RDM": OpenerDefinition(
            job: "RDM",
            title: "RDM 7.x Standard Opener",
            steps: [
                OpenerStep(index: 0, ids: ["64FF", "6500"], label: "Verthunder III", isWeave: false, hint: "Prepull -5s"),
                OpenerStep(index: 1, ids: ["6500", "64FF"], label: "Veraero III", isWeave: false, hint: "Dualcast Pull!"),
                OpenerStep(index: 2, ids: ["1D5D"], label: "Fleche", isWeave: true, hint: "25s oGCD!", isOptional: true),
                OpenerStep(index: 3, ids: ["1D5F"], label: "Contre Sixte", isWeave: true, hint: "35s oGCD!", isOptional: true),
                OpenerStep(index: 4, ids: ["1D5E"], label: "Acceleration", isWeave: true, hint: "Instant + Grand Impact", isOptional: true),
                OpenerStep(index: 5, ids: ["64FF", "6500"], label: "Verthunder III", isWeave: false, hint: "Accel Instant!"),
                OpenerStep(index: 6, ids: ["1D60"], label: "Embolden", isWeave: true, hint: "2m Raid Buff!", isOptional: true),
                OpenerStep(index: 7, ids: ["1D61"], label: "Manafication", isWeave: true, hint: "Free Melee Combo!", isOptional: true),
                OpenerStep(index: 8, ids: ["1D67"], label: "Ench. Riposte", isWeave: false, hint: "Melee 1/3"),
                OpenerStep(index: 9, ids: ["908D"], label: "Vice of Thorns", isWeave: true, hint: "Lv92 Embolden oGCD!", isOptional: true),
                OpenerStep(index: 10, ids: ["1D68"], label: "Ench. Zwerchhau", isWeave: false, hint: "Melee 2/3"),
                OpenerStep(index: 11, ids: ["1D69"], label: "Ench. Redoublement", isWeave: false, hint: "Melee 3/3"),
                OpenerStep(index: 12, ids: ["1D65", "1D66"], label: "Verflare / Verholy", isWeave: false, hint: "Finisher 1/3"),
                OpenerStep(index: 13, ids: ["4092"], label: "Scorch", isWeave: false, hint: "Finisher 2/3"),
                OpenerStep(index: 14, ids: ["6502"], label: "Resolution", isWeave: false, hint: "Finisher 3/3"),
                OpenerStep(index: 15, ids: ["908F"], label: "Prefulgence", isWeave: true, hint: "Lv100 Burst oGCD!", isOptional: true),
                OpenerStep(index: 16, ids: ["908E"], label: "Grand Impact", isWeave: false, hint: "Spend Accel Proc!"),
            ]
        ),
    ]

    // MARK: - 2. Expanded Verified Tables (Combos, Procs, Special Recasts, oGCDs)

    /// 1-2-3 melee/ranged combo prerequisites across all combo jobs.
    static let comboRequires: [String: (requiredPrev: String, name: String)] = [
        // WAR: Heavy Swing (1F) -> Maim (25) -> Storm's Eye (2D) / Storm's Path (2A)
        "25":   ("1F", "Maim"),
        "2D":   ("25", "Storm's Eye"),
        "2A":   ("25", "Storm's Path"),
        // PLD: Fast Blade (9) -> Riot Blade (F) -> Royal Authority (DD3)
        "F":    ("9", "Riot Blade"),
        "DD3":  ("F", "Royal Authority"),
        // DRK: Hard Slash (E21) -> Syphon Strike (E27) -> Souleater (E30)
        "E27":  ("E21", "Syphon Strike"),
        "E30":  ("E27", "Souleater"),
        // GNB: Keen Edge (3F09) -> Brutal Shell (3F0B) -> Solid Barrel (3F11)
        "3F0B": ("3F09", "Brutal Shell"),
        "3F11": ("3F0B", "Solid Barrel"),
        // NIN: Spinning Edge (8C0) -> Gust Slash (8C2) -> Aeolian Edge (8CF) / Armor Crush (DEB)
        "8C2":  ("8C0", "Gust Slash"),
        "8CF":  ("8C2", "Aeolian Edge"),
        "DEB":  ("8C2", "Armor Crush"),
        // RPR: Slice (5F35) -> Waxing Slice (5F36) -> Infernal Slice (5F37)
        "5F36": ("5F35", "Waxing Slice"),
        "5F37": ("5F36", "Infernal Slice"),
        // MCH: Heated Split Shot (1CF3) -> Heated Slug Shot (1CF4) -> Heated Clean Shot (1CF5)
        "1CF4": ("1CF3", "Heated Slug Shot"),
        "1CF5": ("1CF4", "Heated Clean Shot"),
        // DNC: Cascade (3E75) -> Fountain (3E76)
        "3E76": ("3E75", "Fountain"),
    ]

    static let comboStarters: Set<String> = [
        "1F", "9", "E21", "3F09", "8C0", "5F35", "1CF3", "3E75",
        "4B", "405F", "9063", "872E", "872F",
    ]

    /// Tracked `Ready` procs across ALL 21 jobs (XIVAPI v2 Status ID -> (Display Name, Consumer Action IDs)).
    static let trackedProcs: [String: (name: String, consumers: Set<String>)] = [
        // WAR
        "769":  ("Nascent Chaos", ["4051"]),
        "A40":  ("Primal Rend Ready", ["6499"]),
        "EFA":  ("Primal Ruination Ready", ["903D"]),
        "F3D":  ("Wrathful", ["903C"]),
        // PLD
        "76E":  ("Atonement Ready", ["404C"]),
        "EF3":  ("Supplication Ready", ["9036"]),
        "EF4":  ("Sepulchre Ready", ["9037"]),
        "A71":  ("Divine Might", ["1CD8", "404A"]),
        "EF7":  ("Blade of Honor Ready", ["903A"]),
        "F07":  ("Goring Blade Ready", ["DD2"]),
        // DRK & GNB
        "EFD":  ("Scorn (Disesteem)", ["9044"]),
        "732":  ("Ready to Rip", ["3F1C"]),
        "733":  ("Ready to Tear", ["3F1D"]),
        "734":  ("Ready to Gouge", ["3F1E"]),
        "A7E":  ("Ready to Blast", ["649F"]),
        "F00":  ("Ready to Reign", ["9049"]),
        "F2E":  ("Ready to Break", ["3F19"]),
        // Healers
        "F27":  ("Sacred Sight", ["9091"]),
        "F2A":  ("Impact Imminent", ["9094"]),
        "F35":  ("Divining (Oracle)", ["90A5"]),
        // Melee
        "F03":  ("Fire's Rumination", ["9056"]),
        "F02":  ("Wind's Rumination", ["9055"]),
        "4DB":  ("Dive Ready", ["1CE7"]),
        "F04":  ("Nastrond Ready", ["1CE8"]),
        "F06":  ("Starcross Ready", ["905C"]),
        "F05":  ("Dragon's Flight", ["9059"]),
        "A82":  ("Raiju Ready", ["64B2", "64B1"]),
        "F0B":  ("Tenri Jindo Ready", ["9061"]),
        "AA3":  ("Phantom Kamaitachi", ["64AE"]),
        "B8F":  ("Ogi Namikiri Ready", ["64B5"]),
        "F0F":  ("Zanshin Ready", ["9064"]),
        "F11":  ("Oblatio (Sacrificium)", ["9069"]),
        "F14":  ("Perfectio Parata", ["906D"]),
        // Ranged
        "F15":  ("Hawk's Eye", ["1CF1"]),
        "A84":  ("Blast Arrow Ready", ["64B8"]),
        "F16":  ("Resonant Arrow Ready", ["9070"]),
        "F17":  ("Radiant Encore Ready", ["9071"]),
        "F19":  ("Excavator Ready", ["9075"]),
        "F1A":  ("Full Metal Machinist", ["9076"]),
        "A85":  ("Silken Symmetry", ["3E77"]),
        "A86":  ("Silken Flow", ["3E78"]),
        "A8A":  ("Flourishing Finish", ["64BE"]),
        "A8C":  ("Flourishing Starfall", ["64C0"]),
        "71C":  ("Threefold Fan Dance", ["3E89"]),
        "A8B":  ("Fourfold Fan Dance", ["64BF"]),
        "F1B":  ("Last Dance Ready", ["9077"]),
        "F1D":  ("Dance of Dawn Ready", ["9079"]),
        "F1C":  ("Finishing Move Ready", ["9078"]),
        // Casters
        "E61":  ("Starstruck", ["8779"]),
        "E5F":  ("Rainbow Bright", ["8780"]),
        "E60":  ("Hammer Time", ["8776", "8777", "8778"]),
        "E6A":  ("Subtractive Spectrum", ["877B"]),
        "A5":   ("Firestarter", ["98"]),
        "F1E":  ("Thunderhead", ["907A"]),
        "A8D":  ("Further Ruin", ["1D02"]),
        "4D2":  ("Verfire Ready", ["1D56"]),
        "4D3":  ("Verstone Ready", ["1D57"]),
        "F25":  ("Grand Impact Ready", ["908E"]),
        "F26":  ("Prefulgence Ready", ["908F"]),
        "F24":  ("Thorned Flourish", ["908D"]),
    ]

    /// Non-standard GCD recast durations across all 21 jobs (prevents false clip/dead-time flags!).
    static let specialGCDRecasts: [String: Double] = [
        // SGE
        "5EE2": 1.0, "5EFA": 1.5,
        // PCT
        "875D": 3.3, "875E": 3.3, "875F": 3.3, "8767": 3.3,
        "8768": 4.0, "8769": 4.0, "876A": 4.0, "876B": 4.0, "876C": 4.0, "876D": 4.0,
        "8780": 6.0,
        // RPR Enshroud 1.5s GCDs
        "5F4B": 1.5, "5F4C": 1.5,
        // VPR Coils (3.0s), Uncoiled (3.5s), Reawaken (2.2s), Generations (2.0s), Ouroboros (3.0s)
        "873D": 3.0, "873E": 3.0, "8749": 3.5, "8742": 2.2,
        "8743": 2.0, "8744": 2.0, "8745": 2.0, "8746": 2.0, "8747": 3.0,
        // MCH Overheat 1.5s Blazing Shot
        "9072": 1.5,
        // NIN Mudras/Ninjutsu 1.5s
        "8DB": 1.5, "8DF": 1.5, "406C": 1.5,
        // SMN Ruby (3.0s), Emerald (1.5s), Slipstream (3.5s)
        "64DF": 3.0, "64E1": 1.5, "64ED": 3.5,
        // RDM Enchanted melee (1.5s / 2.2s)
        "1D67": 1.5, "1D68": 1.5, "1D69": 2.2,
    ]

    /// Extra job-specific oGCD ability IDs (beyond `jobOffenseCDs`) so ABC uptime never confuses oGCDs for GCDs.
    static let extraJobOGCDIds: Set<String> = [
        // WAR (Onslaught, Primal Wrath, Orogeny, Bloodwhetting, Nascent Flash, Equilibrium, Shake It Off, Vengeance, Damnation, Thrill, Holmgang, Defiance)
        "1CDA", "903C", "6498", "6497", "4052", "4050", "1CDC", "2C", "903B", "28", "2B", "30",
        // DRK (oGCDs & mits)
        "4056", "E37", "649B", "903E", "E2D", "E34", "4057", "1CE1",
        // GNB (Continuation & mits)
        "3F1C", "3F1D", "3F1E", "649F", "3F0E", "3F20", "64A1",
        // Healers
        "9094", "90A5", "1D14", "9099", "909A", "4098", "6506", "BC", "650C", "E01", "E1D", "40AF", "90A7",
        // MNK, DRG, NIN, SAM, RPR, VPR
        "45", "DDB", "64A6",
        "1CE7", "1CE8", "4060", "905C", "64AD", "9059", "60",
        "8D8", "1CEB", "4069", "1CEA", "9060", "9061", "406D",
        "4061", "1D42", "9064", "4067",
        "5F4A", "5F4F", "9069",
        "874C", "874D", "8750", "8751", "8752", "8753", "8754", "8755",
        // BRD, MCH, DNC
        "DE7", "72", "74", "1CEC", "906F", "DEA",
        "B3C", "4339", "9073", "9074", "4075",
        "3E87", "3E89", "64BF",
        // BLM, SMN, RDM
        "1CFD",
        "9084", "9086", "9085", "B5", "907E", "907F", "64EC",
        "908F", "908D", "1D5E", "1D52", "408F",
        // Variant Dungeon utility oGCDs (Variant Cure / Rampart / Ultimatum / Raise — Spirit Dart B75C is a real GCD)
        "7451", "7452", "7453", "7454", "7455", "B75B", "B75D", "B75E", "B75F",
    ]

    /// Live self-buffs tracked for Mid-Fight Priority Advisors across all 21 jobs.
    static let trackedLiveBuffIds: Set<String> = [
        // PLD / SGE / PCT
        "4C", "558", "559", "BCB", "A2E", "E5A", "E5B", "E5C", "E68", "E6B", "E60", "E61", "E5F", "E6A",
        // WAR
        "499", "769", "A40", "EFA", "F3D", "A75",
        // DRK & GNB
        "7B4", "7CC", "EFD", "727", "732", "733", "734", "A7E", "F00", "F2E",
        // Healers
        "F27", "F2A", "F35",
        // Melee
        "6E", "F03", "F02", "4DB", "F04", "F06", "F05", "A82", "1F1", "F0B", "AA3",
        "B8F", "F0F", "F10", "A1B", "F12", "F11", "F14", "F41", "E56", "E51", "E52", "E58", "EBC",
        // Ranged & Casters
        "F15", "A84", "F16", "F17", "F19", "F1A", "F18",
        "A85", "A86", "A8A", "A8C", "71C", "A8B", "F1B", "F1D", "F1C",
        "F1E", "A8D", "F22", "4E1", "F25", "F26", "F24",
    ]
}
