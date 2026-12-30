import AppKit
import Foundation

// MARK: - Wire Models matching `proxy/src/crafting.rs` (v1.6.1, raphael-rs backend)

struct CraftStatsPayload: Codable {
    var level: Int
    var craftsmanship: Int
    var control: Int
    var cp: Int
    var manipulation: Bool
    var heartAndSoul: Bool
    var quickInnovation: Bool
}

struct CraftRecipeSummary: Codable {
    var recipeId: Int
    var itemId: Int
    var name: String
    var job: String
    var rlvl: Int
    var jobLevel: Int
    var difficulty: Int
    var quality: Int
    var durability: Int
    var isExpert: Bool
    var reqCraftsmanship: Int
    var reqControl: Int
}

struct CraftConsumableSummary: Codable {
    var itemId: Int
    var hq: Bool
    var name: String
    var itemLevel: Int
    var craftRel: Int
    var craftMax: Int
    var controlRel: Int
    var controlMax: Int
    var cpRel: Int
    var cpMax: Int
}

struct CraftConsumablesCatalog: Codable {
    var meals: [CraftConsumableSummary]
    var potions: [CraftConsumableSummary]
}

private struct CraftCustomRecipeInput: Codable {
    var rlvl: Int
    var difficulty: Int
    var quality: Int
    var durability: Int
    var isExpert: Bool
}

private struct CraftSolveRequestBody: Codable {
    var stats: CraftStatsPayload
    var recipeId: Int?
    var customRecipe: CraftCustomRecipeInput?
    var foodItemId: Int?
    var foodHq: Bool
    var potionItemId: Int?
    var potionHq: Bool
    var initialQuality: Int
    var adversarial: Bool
    var backloadProgress: Bool
    var timeoutMs: Int
}

struct CraftSolvedStepPayload: Codable {
    var stepNum: Int
    var action: String
    var actionName: String
    var waitSecs: Int
    var progress: Int
    var quality: Int
    var durability: Int
    var cp: Int
    var innerQuiet: Int
}

struct CraftSolveResponsePayload: Codable {
    var ok: Bool
    var error: String?
    var recipeName: String?
    var isExpert: Bool?
    var completed: Bool?
    var hqChance: Int?
    var finalProgress: Int?
    var maxProgress: Int?
    var finalQuality: Int?
    var maxQuality: Int?
    var remainingCp: Int?
    var remainingDurability: Int?
    var totalSteps: Int?
    var totalWaitSecs: Int?
    var solveMs: Int?
    var baseProgress: Int?
    var baseQuality: Int?
    var effectiveCraftsmanship: Int?
    var effectiveControl: Int?
    var effectiveCp: Int?
    var steps: [CraftSolvedStepPayload]?
    var macros: [String]?
    var macroDisabledReason: String?
}

private struct CraftSimHistoryEntry: Codable {
    var action: String
    var condition: String
}

private struct CraftSimulateRequestBody: Codable {
    var stats: CraftStatsPayload
    var recipeId: Int?
    var customRecipe: CraftCustomRecipeInput?
    var foodItemId: Int?
    var foodHq: Bool
    var potionItemId: Int?
    var potionHq: Bool
    var initialQuality: Int
    var history: [CraftSimHistoryEntry]
}

private struct CraftSimulateResponsePayload: Codable {
    var ok: Bool
    var error: String?
    var completed: Bool?
    var failed: Bool?
    var hqChance: Int?
    var progress: Int?
    var maxProgress: Int?
    var quality: Int?
    var maxQuality: Int?
    var durability: Int?
    var maxDurability: Int?
    var cp: Int?
    var maxCp: Int?
    var innerQuiet: Int?
    var nextDeterministicCondition: String?
    var steps: [CraftSolvedStepPayload]?
}

// MARK: - Native macOS Optimal Crafting Planner & Macro Generator Window

@MainActor
final class NativeCraftingCoachWindowController: NSWindowController {
    private var proxyPort: Int
    private var recipes: [CraftRecipeSummary] = []
    private var meals: [CraftConsumableSummary] = []
    private var potions: [CraftConsumableSummary] = []
    private var lastResult: CraftSolveResponsePayload?
    private var simHistory: [CraftSimHistoryEntry] = []
    private var currentSimCondition: String = "normal"
    private var onStatsChanged: ((Int, Int, Int, Int, Bool, Bool) -> Void)?

    // Stat inputs
    private let levelField = NSTextField(string: "100")
    private let craftField = NSTextField(string: "5400")
    private let controlField = NSTextField(string: "5100")
    private let cpField = NSTextField(string: "710")
    private let manipCheck = NSButton(checkboxWithTitle: "Manipulation", target: nil, action: nil)
    private let specCheck = NSButton(checkboxWithTitle: "Specialist (H&S / QI)", target: nil, action: nil)

    // Consumables & Solver options
    private let mealPopup = NSPopUpButton()
    private let potionPopup = NSPopUpButton()
    private let adversarialCheck = NSButton(checkboxWithTitle: "Poor-Proof", target: nil, action: nil)
    private let initQualField = NSTextField(string: "0")

    // Recipe search & selection
    private let searchField = NSTextField(string: "")
    private let recipePopup = NSPopUpButton()
    private let customToggle = NSButton(checkboxWithTitle: "Custom", target: nil, action: nil)
    private let rlvlField = NSTextField(string: "740")
    private let diffField = NSTextField(string: "9000")
    private let qualField = NSTextField(string: "18700")
    private let durField = NSTextField(string: "70")
    private let expertCheck = NSButton(checkboxWithTitle: "Expert", target: nil, action: nil)

    // Results & Macro Copy buttons
    private let summaryTitleLabel = NSTextField(labelWithString: "Click Solve Optimal Rotation (powered by Apache-2.0 raphael-rs)")
    private let summaryDetailLabel = NSTextField(labelWithString: "100% read-only planner: searches real ARR–DT 7.5 recipes, computes optimal macros, zero game automation.")
    private let simStateLabel = NSTextField(labelWithString: "Manual Simulator: Step 0 · Select Condition and click Simulate Next Step to test reactions.")
    private let statusToastLabel = NSTextField(labelWithString: "")

    private let solveBtn = NSButton(title: "Solve Optimal Rotation", target: nil, action: nil)
    private let copyMacro1Btn = NSButton(title: "Copy Macro 1", target: nil, action: nil)
    private let copyMacro2Btn = NSButton(title: "Copy Macro 2", target: nil, action: nil)
    private let copyMacro3Btn = NSButton(title: "Copy Macro 3", target: nil, action: nil)
    private let copyAllMacrosBtn = NSButton(title: "Copy All", target: nil, action: nil)

    // Manual Simulator Controls
    private var conditionButtons: [(key: String, btn: NSButton)] = []
    private let simNextBtn = NSButton(title: "Simulate Next Step", target: nil, action: nil)
    private let simUndoBtn = NSButton(title: "Undo", target: nil, action: nil)
    private let simResetBtn = NSButton(title: "Reset Sim", target: nil, action: nil)

    private let outputTextView = NSTextView()

    private let simConditions: [(key: String, title: String)] = [
        ("normal", "Normal"),
        ("good", "Good"),
        ("excellent", "Excellent"),
        ("poor", "Poor"),
    ]

    init(
        proxyPort: Int,
        config: AppConfig,
        onStatsChanged: @escaping (Int, Int, Int, Int, Bool, Bool) -> Void
    ) {
        self.proxyPort = proxyPort
        self.onStatsChanged = onStatsChanged

        let panel = NSWindow(
            contentRect: NSRect(x: 220, y: 140, width: 740, height: 700),
            styleMask: [.titled, .closable, .miniaturizable, .resizable],
            backing: .buffered,
            defer: false
        )
        panel.title = "AetherGlass — Optimal Crafting Planner & Macro Generator"
        panel.isReleasedWhenClosed = false
        panel.appearance = NSAppearance(named: .darkAqua)
        panel.backgroundColor = NSColor(calibratedRed: 0.09, green: 0.11, blue: 0.15, alpha: 1.0)
        panel.minSize = NSSize(width: 660, height: 600)
        super.init(window: panel)

        levelField.stringValue = "\(config.crafterLevel ?? 100)"
        craftField.stringValue = "\(config.crafterCraftsmanship ?? 5400)"
        controlField.stringValue = "\(config.crafterControl ?? 5100)"
        cpField.stringValue = "\(config.crafterCP ?? 710)"
        manipCheck.state = (config.crafterManipulation ?? true) ? .on : .off
        specCheck.state = (config.crafterSpecialist ?? false) ? .on : .off

        buildUI(in: panel)
        loadInitialDataFromProxy()
    }

    required init?(coder: NSCoder) { fatalError("init(coder:) not supported") }

    func updateProxyPort(_ port: Int) {
        self.proxyPort = port
    }

    func showWindowAndRefresh() {
        if recipes.isEmpty || meals.isEmpty {
            loadInitialDataFromProxy()
        }
        window?.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
    }

    private func buildUI(in win: NSWindow) {
        guard let content = win.contentView else { return }

        let root = NSStackView()
        root.orientation = .vertical
        root.alignment = .leading
        root.spacing = 9
        root.edgeInsets = NSEdgeInsets(top: 14, left: 16, bottom: 14, right: 16)
        root.translatesAutoresizingMaskIntoConstraints = false
        content.addSubview(root)
        NSLayoutConstraint.activate([
            root.topAnchor.constraint(equalTo: content.topAnchor),
            root.bottomAnchor.constraint(equalTo: content.bottomAnchor),
            root.leadingAnchor.constraint(equalTo: content.leadingAnchor),
            root.trailingAnchor.constraint(equalTo: content.trailingAnchor),
        ])

        // 1. Crafter Stats Row
        root.addArrangedSubview(makeSectionLabel("CRAFTER STATS & CONSUMABLES (ARR → DAWNTRAIL 7.5)"))

        let statsRow = NSStackView()
        statsRow.orientation = .horizontal
        statsRow.alignment = .centerY
        statsRow.spacing = 7

        configureNumField(levelField, width: 42)
        configureNumField(craftField, width: 62)
        configureNumField(controlField, width: 62)
        configureNumField(cpField, width: 52)
        manipCheck.controlSize = .small
        specCheck.controlSize = .small

        for (lbl, fld) in [("Lv", levelField), ("Craft", craftField), ("Control", controlField), ("CP", cpField)] {
            statsRow.addArrangedSubview(makeFieldLabel(lbl))
            statsRow.addArrangedSubview(fld)
        }
        statsRow.addArrangedSubview(manipCheck)
        statsRow.addArrangedSubview(specCheck)
        root.addArrangedSubview(statsRow)

        // 2. Consumables & Options Row
        let consRow = NSStackView()
        consRow.orientation = .horizontal
        consRow.alignment = .centerY
        consRow.spacing = 7

        mealPopup.controlSize = .small
        mealPopup.addItem(withTitle: "Meal: None")
        mealPopup.translatesAutoresizingMaskIntoConstraints = false
        mealPopup.widthAnchor.constraint(equalToConstant: 195).isActive = true

        potionPopup.controlSize = .small
        potionPopup.addItem(withTitle: "Potion: None")
        potionPopup.translatesAutoresizingMaskIntoConstraints = false
        potionPopup.widthAnchor.constraint(equalToConstant: 180).isActive = true

        configureNumField(initQualField, width: 58)
        adversarialCheck.controlSize = .small
        adversarialCheck.toolTip = "Guarantees 100% completion & quality even under worst-case Poor procs."

        consRow.addArrangedSubview(mealPopup)
        consRow.addArrangedSubview(potionPopup)
        consRow.addArrangedSubview(makeFieldLabel("Start Q"))
        consRow.addArrangedSubview(initQualField)
        consRow.addArrangedSubview(adversarialCheck)
        root.addArrangedSubview(consRow)

        // 3. Real Recipe Search & Selection
        root.addArrangedSubview(makeSectionLabel("REAL IN-GAME RECIPE DATABASE (RAPHAEL-DATA)"))

        let searchRow = NSStackView()
        searchRow.orientation = .horizontal
        searchRow.alignment = .centerY
        searchRow.spacing = 6

        searchField.placeholderString = "Search any recipe (e.g. Rroneek, Ceremonial, Tacos, Grade 3)..."
        searchField.controlSize = .small
        searchField.target = self
        searchField.action = #selector(handleSearchRecipes)
        searchField.translatesAutoresizingMaskIntoConstraints = false
        searchField.widthAnchor.constraint(equalToConstant: 360).isActive = true
        searchRow.addArrangedSubview(searchField)

        let searchBtn = NSButton(title: "Search", target: self, action: #selector(handleSearchRecipes))
        searchBtn.bezelStyle = .rounded
        searchBtn.controlSize = .small
        searchRow.addArrangedSubview(searchBtn)

        let curatedBtn = NSButton(title: "Curated Tiers", target: self, action: #selector(handleLoadCurated))
        curatedBtn.bezelStyle = .rounded
        curatedBtn.controlSize = .small
        searchRow.addArrangedSubview(curatedBtn)
        root.addArrangedSubview(searchRow)

        let recipePickRow = NSStackView()
        recipePickRow.orientation = .horizontal
        recipePickRow.alignment = .centerY
        recipePickRow.spacing = 8
        recipePopup.controlSize = .small
        recipePopup.target = self
        recipePopup.action = #selector(handleRecipeSelectionChanged)
        recipePopup.translatesAutoresizingMaskIntoConstraints = false
        recipePopup.widthAnchor.constraint(equalToConstant: 560).isActive = true
        recipePickRow.addArrangedSubview(recipePopup)

        customToggle.controlSize = .small
        customToggle.target = self
        customToggle.action = #selector(handleCustomToggleChanged)
        customToggle.toolTip = "Enable to solve custom Difficulty / Quality / Durability numbers instead of the selected recipe ID."
        recipePickRow.addArrangedSubview(customToggle)
        root.addArrangedSubview(recipePickRow)

        let customRow = NSStackView()
        customRow.orientation = .horizontal
        customRow.alignment = .centerY
        customRow.spacing = 7
        configureNumField(rlvlField, width: 46)
        configureNumField(diffField, width: 64)
        configureNumField(qualField, width: 66)
        configureNumField(durField, width: 42)
        expertCheck.controlSize = .small

        for (lbl, fld) in [("rlvl", rlvlField), ("Diff", diffField), ("Quality", qualField), ("Dur", durField)] {
            customRow.addArrangedSubview(makeFieldLabel(lbl))
            customRow.addArrangedSubview(fld)
        }
        customRow.addArrangedSubview(expertCheck)
        updateCustomFieldsEnabled()
        root.addArrangedSubview(customRow)

        // 4. Solve & Strictly Gated Macro Buttons Row
        let btnRow = NSStackView()
        btnRow.orientation = .horizontal
        btnRow.alignment = .centerY
        btnRow.spacing = 6

        solveBtn.bezelStyle = .rounded
        solveBtn.target = self
        solveBtn.action = #selector(handleSolve)
        solveBtn.keyEquivalent = "\r"
        btnRow.addArrangedSubview(solveBtn)

        for (idx, btn) in [(0, copyMacro1Btn), (1, copyMacro2Btn), (2, copyMacro3Btn)] {
            btn.bezelStyle = .rounded
            btn.controlSize = .small
            btn.tag = idx
            btn.target = self
            btn.action = #selector(handleCopyMacroButton(_:))
            btn.isEnabled = false
            btnRow.addArrangedSubview(btn)
        }

        copyAllMacrosBtn.bezelStyle = .rounded
        copyAllMacrosBtn.controlSize = .small
        copyAllMacrosBtn.target = self
        copyAllMacrosBtn.action = #selector(handleCopyAllMacros)
        copyAllMacrosBtn.isEnabled = false
        btnRow.addArrangedSubview(copyAllMacrosBtn)

        statusToastLabel.font = .systemFont(ofSize: 11, weight: .semibold)
        statusToastLabel.textColor = .systemGreen
        btnRow.addArrangedSubview(statusToastLabel)
        root.addArrangedSubview(btnRow)

        // 5. Solver Summary & Manual Step Simulator Card
        let card = NSView()
        card.wantsLayer = true
        card.layer?.backgroundColor = NSColor(calibratedRed: 0.13, green: 0.17, blue: 0.25, alpha: 1.0).cgColor
        card.layer?.cornerRadius = 8
        card.layer?.borderWidth = 1
        card.layer?.borderColor = NSColor(calibratedRed: 0.25, green: 0.45, blue: 0.85, alpha: 0.7).cgColor
        card.translatesAutoresizingMaskIntoConstraints = false

        let cardStack = NSStackView()
        cardStack.orientation = .vertical
        cardStack.alignment = .leading
        cardStack.spacing = 6
        cardStack.edgeInsets = NSEdgeInsets(top: 10, left: 12, bottom: 10, right: 12)
        cardStack.translatesAutoresizingMaskIntoConstraints = false
        card.addSubview(cardStack)
        NSLayoutConstraint.activate([
            cardStack.topAnchor.constraint(equalTo: card.topAnchor),
            cardStack.bottomAnchor.constraint(equalTo: card.bottomAnchor),
            cardStack.leadingAnchor.constraint(equalTo: card.leadingAnchor),
            cardStack.trailingAnchor.constraint(equalTo: card.trailingAnchor),
        ])

        summaryTitleLabel.font = .systemFont(ofSize: 14.5, weight: .bold)
        summaryTitleLabel.textColor = NSColor(calibratedRed: 0.48, green: 0.85, blue: 1.0, alpha: 1.0)
        summaryTitleLabel.lineBreakMode = .byTruncatingTail
        cardStack.addArrangedSubview(summaryTitleLabel)

        summaryDetailLabel.font = .systemFont(ofSize: 11.5, weight: .medium)
        summaryDetailLabel.textColor = NSColor(calibratedRed: 1.0, green: 0.86, blue: 0.42, alpha: 1.0)
        summaryDetailLabel.lineBreakMode = .byWordWrapping
        summaryDetailLabel.maximumNumberOfLines = 2
        cardStack.addArrangedSubview(summaryDetailLabel)

        // Manual Step Simulator strip
        let simRow = NSStackView()
        simRow.orientation = .horizontal
        simRow.alignment = .centerY
        simRow.spacing = 5

        let simLbl = makeFieldLabel("Manual Sandbox:")
        simRow.addArrangedSubview(simLbl)

        for (idx, item) in simConditions.enumerated() {
            let b = NSButton(title: item.title, target: self, action: #selector(handleSimCondition(_:)))
            b.bezelStyle = .rounded
            b.controlSize = .mini
            b.tag = idx
            conditionButtons.append((item.key, b))
            simRow.addArrangedSubview(b)
        }

        simNextBtn.bezelStyle = .rounded
        simNextBtn.controlSize = .small
        simNextBtn.target = self
        simNextBtn.action = #selector(handleSimulateNextStep)
        simNextBtn.isEnabled = false
        simRow.addArrangedSubview(simNextBtn)

        simUndoBtn.bezelStyle = .rounded
        simUndoBtn.controlSize = .small
        simUndoBtn.target = self
        simUndoBtn.action = #selector(handleSimUndo)
        simUndoBtn.isEnabled = false
        simRow.addArrangedSubview(simUndoBtn)

        simResetBtn.bezelStyle = .rounded
        simResetBtn.controlSize = .small
        simResetBtn.target = self
        simResetBtn.action = #selector(handleSimReset)
        simResetBtn.isEnabled = false
        simRow.addArrangedSubview(simResetBtn)

        cardStack.addArrangedSubview(simRow)
        refreshSimConditionButtons()

        simStateLabel.font = .monospacedDigitSystemFont(ofSize: 11, weight: .semibold)
        simStateLabel.textColor = .labelColor
        cardStack.addArrangedSubview(simStateLabel)

        root.addArrangedSubview(card)
        card.widthAnchor.constraint(equalTo: root.widthAnchor, constant: -32).isActive = true

        // 6. Rotation Steps & Standard In-Game /ac Macro Output
        root.addArrangedSubview(makeSectionLabel("OPTIMAL ROTATION & STANDARD FFXIV /ac MACROS (MANUAL COPY/PASTE)"))
        let scroll = NSScrollView()
        scroll.hasVerticalScroller = true
        scroll.borderType = .bezelBorder
        scroll.translatesAutoresizingMaskIntoConstraints = false
        outputTextView.isEditable = false
        outputTextView.font = .monospacedSystemFont(ofSize: 11.5, weight: .regular)
        outputTextView.backgroundColor = NSColor(calibratedRed: 0.07, green: 0.09, blue: 0.12, alpha: 1.0)
        outputTextView.textColor = NSColor(calibratedWhite: 0.92, alpha: 1.0)
        outputTextView.isVerticallyResizable = true
        outputTextView.autoresizingMask = [.width]
        scroll.documentView = outputTextView
        root.addArrangedSubview(scroll)
        scroll.widthAnchor.constraint(equalTo: root.widthAnchor, constant: -32).isActive = true
        scroll.heightAnchor.constraint(greaterThanOrEqualToConstant: 215).isActive = true
    }

    private func makeSectionLabel(_ text: String) -> NSTextField {
        let lbl = NSTextField(labelWithString: text)
        lbl.font = .systemFont(ofSize: 10.5, weight: .bold)
        lbl.textColor = NSColor(calibratedRed: 0.56, green: 0.68, blue: 0.88, alpha: 1.0)
        return lbl
    }

    private func makeFieldLabel(_ text: String) -> NSTextField {
        let lbl = NSTextField(labelWithString: text)
        lbl.font = .systemFont(ofSize: 11, weight: .semibold)
        lbl.textColor = .secondaryLabelColor
        return lbl
    }

    private func configureNumField(_ fld: NSTextField, width: CGFloat) {
        fld.controlSize = .small
        fld.font = .monospacedDigitSystemFont(ofSize: 11.5, weight: .medium)
        fld.translatesAutoresizingMaskIntoConstraints = false
        fld.widthAnchor.constraint(equalToConstant: width).isActive = true
    }

    private func updateCustomFieldsEnabled() {
        let enabled = customToggle.state == .on
        rlvlField.isEnabled = enabled
        diffField.isEnabled = enabled
        qualField.isEnabled = enabled
        durField.isEnabled = enabled
        expertCheck.isEnabled = enabled
    }

    private func currentStats() -> CraftStatsPayload {
        let lvl = max(1, min(100, Int(levelField.stringValue) ?? 100))
        let cr = max(1, min(20_000, Int(craftField.stringValue) ?? 5400))
        let co = max(0, min(20_000, Int(controlField.stringValue) ?? 5100))
        let cp = max(100, min(2_000, Int(cpField.stringValue) ?? 710))
        let manip = manipCheck.state == .on
        let spec = specCheck.state == .on
        onStatsChanged?(lvl, cr, co, cp, manip, spec)
        return CraftStatsPayload(
            level: lvl,
            craftsmanship: cr,
            control: co,
            cp: cp,
            manipulation: manip,
            heartAndSoul: spec,
            quickInnovation: spec
        )
    }

    private func selectedMealId() -> Int? {
        let idx = mealPopup.indexOfSelectedItem - 1
        guard idx >= 0, meals.indices.contains(idx) else { return nil }
        return meals[idx].itemId
    }

    private func selectedPotionId() -> Int? {
        let idx = potionPopup.indexOfSelectedItem - 1
        guard idx >= 0, potions.indices.contains(idx) else { return nil }
        return potions[idx].itemId
    }

    private func selectedRecipeIdAndCustom() -> (Int?, CraftCustomRecipeInput?) {
        if customToggle.state == .on {
            let custom = CraftCustomRecipeInput(
                rlvl: max(1, min(1000, Int(rlvlField.stringValue) ?? 740)),
                difficulty: max(1, min(65000, Int(diffField.stringValue) ?? 9000)),
                quality: max(0, min(65000, Int(qualField.stringValue) ?? 18700)),
                durability: max(10, min(100, Int(durField.stringValue) ?? 70)),
                isExpert: expertCheck.state == .on
            )
            return (nil, custom)
        }
        let idx = recipePopup.indexOfSelectedItem
        if recipes.indices.contains(idx) {
            return (recipes[idx].recipeId, nil)
        }
        return (nil, nil)
    }

    private func refreshSimConditionButtons() {
        for (key, btn) in conditionButtons {
            btn.contentTintColor = (key == currentSimCondition) ? .systemBlue : nil
        }
    }

    private func loadInitialDataFromProxy() {
        loadPresetsFromProxy()
        loadConsumablesFromProxy()
    }

    private func loadPresetsFromProxy() {
        guard let url = URL(string: "http://127.0.0.1:\(proxyPort)/craft/presets") else { return }
        Task {
            do {
                let (data, _) = try await URLSession.shared.data(from: url)
                let decoded = try JSONDecoder().decode([CraftRecipeSummary].self, from: data)
                await MainActor.run {
                    self.applyRecipeList(decoded)
                }
            } catch {
                await MainActor.run {
                    self.summaryDetailLabel.stringValue = "Waiting for Rust aether-proxy on :\(self.proxyPort) (/craft/presets)."
                }
            }
        }
    }

    private func loadConsumablesFromProxy() {
        guard let url = URL(string: "http://127.0.0.1:\(proxyPort)/craft/consumables") else { return }
        Task {
            do {
                let (data, _) = try await URLSession.shared.data(from: url)
                let catalog = try JSONDecoder().decode(CraftConsumablesCatalog.self, from: data)
                await MainActor.run {
                    self.meals = catalog.meals
                    self.potions = catalog.potions
                    self.mealPopup.removeAllItems()
                    self.mealPopup.addItem(withTitle: "Meal: None")
                    for m in catalog.meals {
                        self.mealPopup.addItem(withTitle: "\(m.name) (i\(m.itemLevel))")
                    }
                    self.potionPopup.removeAllItems()
                    self.potionPopup.addItem(withTitle: "Potion: None")
                    for p in catalog.potions {
                        self.potionPopup.addItem(withTitle: "\(p.name) (i\(p.itemLevel))")
                    }
                }
            } catch {
                // Non-fatal: consumables remain empty ("None")
            }
        }
    }

    private func applyRecipeList(_ list: [CraftRecipeSummary]) {
        self.recipes = list
        self.recipePopup.removeAllItems()
        for r in list {
            let expTag = r.isExpert ? " [EXPERT]" : ""
            self.recipePopup.addItem(withTitle: "[\(r.job) Lv\(r.jobLevel) r\(r.rlvl)] \(r.name) (\(r.difficulty)/\(r.quality)/\(r.durability))\(expTag)")
        }
        if !list.isEmpty {
            applySelectedRecipeFields()
        }
    }

    private func applySelectedRecipeFields() {
        let idx = recipePopup.indexOfSelectedItem
        guard recipes.indices.contains(idx) else { return }
        let r = recipes[idx]
        rlvlField.stringValue = "\(r.rlvl)"
        diffField.stringValue = "\(r.difficulty)"
        qualField.stringValue = "\(r.quality)"
        durField.stringValue = "\(r.durability)"
        expertCheck.state = r.isExpert ? .on : .off
        resetSimHistoryState()
    }

    private func resetSimHistoryState() {
        simHistory = []
        currentSimCondition = "normal"
        refreshSimConditionButtons()
        simUndoBtn.isEnabled = false
        simResetBtn.isEnabled = false
        simStateLabel.stringValue = "Manual Simulator: Step 0 · Select Condition and click Simulate Next Step."
    }

    @objc private func handleCustomToggleChanged() {
        updateCustomFieldsEnabled()
        resetSimHistoryState()
    }

    @objc private func handleLoadCurated() {
        searchField.stringValue = ""
        loadPresetsFromProxy()
    }

    @objc private func handleSearchRecipes() {
        let q = searchField.stringValue.trimmingCharacters(in: .whitespacesAndNewlines)
        if q.isEmpty {
            loadPresetsFromProxy()
            return
        }
        var comps = URLComponents(string: "http://127.0.0.1:\(proxyPort)/craft/search")
        comps?.queryItems = [
            URLQueryItem(name: "q", value: q),
            URLQueryItem(name: "limit", value: "30"),
        ]
        guard let url = comps?.url else { return }
        Task {
            do {
                let (data, _) = try await URLSession.shared.data(from: url)
                let decoded = try JSONDecoder().decode([CraftRecipeSummary].self, from: data)
                await MainActor.run {
                    if decoded.isEmpty {
                        self.statusToastLabel.textColor = .systemOrange
                        self.statusToastLabel.stringValue = "No recipes matched \"\(q)\""
                    } else {
                        self.customToggle.state = .off
                        self.updateCustomFieldsEnabled()
                        self.applyRecipeList(decoded)
                        self.statusToastLabel.textColor = .systemGreen
                        self.statusToastLabel.stringValue = "Found \(decoded.count) recipes"
                    }
                }
            } catch {
                await MainActor.run {
                    self.statusToastLabel.textColor = .systemOrange
                    self.statusToastLabel.stringValue = "Search error"
                }
            }
        }
    }

    @objc private func handleRecipeSelectionChanged() {
        applySelectedRecipeFields()
    }

    @objc private func handleSolve() {
        let stats = currentStats()
        let (rid, custom) = selectedRecipeIdAndCustom()
        let initQ = max(0, min(65000, Int(initQualField.stringValue) ?? 0))

        let reqBody = CraftSolveRequestBody(
            stats: stats,
            recipeId: rid,
            customRecipe: custom,
            foodItemId: selectedMealId(),
            foodHq: true,
            potionItemId: selectedPotionId(),
            potionHq: true,
            initialQuality: initQ,
            adversarial: adversarialCheck.state == .on,
            backloadProgress: true,
            timeoutMs: 10000
        )

        guard let url = URL(string: "http://127.0.0.1:\(proxyPort)/craft/solve"),
              let payload = try? JSONEncoder().encode(reqBody) else { return }

        var req = URLRequest(url: url)
        req.httpMethod = "POST"
        req.setValue("application/json", forHTTPHeaderField: "Content-Type")
        req.httpBody = payload

        solveBtn.isEnabled = false
        statusToastLabel.stringValue = ""
        summaryTitleLabel.stringValue = "Solving optimal rotation with raphael-solver..."
        summaryDetailLabel.stringValue = "Running branch-and-bound / Pareto solver (up to 8s timeout)..."

        Task {
            do {
                let (data, _) = try await URLSession.shared.data(for: req)
                let res = try JSONDecoder().decode(CraftSolveResponsePayload.self, from: data)
                await MainActor.run {
                    self.solveBtn.isEnabled = true
                    self.renderSolveResponse(res)
                }
            } catch {
                await MainActor.run {
                    self.solveBtn.isEnabled = true
                    self.summaryTitleLabel.stringValue = "Rust aether-proxy solver unavailable"
                    self.summaryDetailLabel.stringValue = "Ensure Rust aether-proxy is running on :\(self.proxyPort) (\(error.localizedDescription))."
                }
            }
        }
    }

    private func renderSolveResponse(_ res: CraftSolveResponsePayload) {
        self.lastResult = res
        resetSimHistoryState()

        guard res.ok else {
            summaryTitleLabel.stringValue = "Solve Failed"
            summaryDetailLabel.stringValue = res.error ?? "Unknown solver error."
            setMacroButtons(macros: [], disabledReason: res.error)
            simNextBtn.isEnabled = false
            outputTextView.string = "Error: \(res.error ?? "Unknown error")"
            return
        }

        let name = res.recipeName ?? "Recipe"
        let completed = res.completed ?? false
        let hq = res.hqChance ?? 0
        let totalSteps = res.totalSteps ?? 0
        let waitSecs = res.totalWaitSecs ?? 0
        let solveMs = res.solveMs ?? 0
        let macros = res.macros ?? []
        let steps = res.steps ?? []

        let statusTag = completed ? "COMPLETE · \(hq)% HQ" : "INCOMPLETE (\(res.finalProgress ?? 0)/\(res.maxProgress ?? 0))"
        summaryTitleLabel.stringValue = "\(name)  —  \(statusTag) · \(totalSteps) steps · \(waitSecs)s (\(solveMs) ms)"

        if let reason = res.macroDisabledReason {
            summaryDetailLabel.textColor = NSColor(calibratedRed: 1.0, green: 0.72, blue: 0.35, alpha: 1.0)
            summaryDetailLabel.stringValue = "Macro export disabled: \(reason)"
        } else {
            summaryDetailLabel.textColor = NSColor(calibratedRed: 0.55, green: 0.94, blue: 0.65, alpha: 1.0)
            let effC = res.effectiveCraftsmanship ?? 0
            let effCtrl = res.effectiveControl ?? 0
            let effCp = res.effectiveCp ?? 0
            summaryDetailLabel.stringValue =
                "Effective Stats: \(effC)/\(effCtrl)/\(effCp) CP · Base P:\(res.baseProgress ?? 0) Q:\(res.baseQuality ?? 0) · \(macros.count) macro part(s) ready to copy."
        }

        setMacroButtons(macros: macros, disabledReason: res.macroDisabledReason)
        simNextBtn.isEnabled = !steps.isEmpty

        var lines: [String] = []
        lines.append("=== OPTIMAL ROTATION: \(name) ===")
        lines.append("Result: \(statusTag) | Prog \(res.finalProgress ?? 0)/\(res.maxProgress ?? 0) | Qual \(res.finalQuality ?? 0)/\(res.maxQuality ?? 0) | Rem CP \(res.remainingCp ?? 0) | Rem Dur \(res.remainingDurability ?? 0) | Solve \(solveMs) ms")
        lines.append("")
        for s in steps {
            lines.append(String(
                format: "%2d. %-22s (%ds)  | Prog %5d  Qual %5d  Dur %2d  CP %3d  IQ %2d",
                s.stepNum,
                (s.actionName as NSString).utf8String!,
                s.waitSecs,
                s.progress,
                s.quality,
                s.durability,
                s.cp,
                s.innerQuiet
            ))
        }
        if macros.isEmpty {
            lines.append("")
            lines.append("=== MACRO EXPORT DISABLED ===")
            lines.append(res.macroDisabledReason ?? "Rotation did not pass macro safety gate.")
        } else {
            for (i, m) in macros.enumerated() {
                lines.append("")
                lines.append("=== FFXIV MACRO PART \(i + 1)/\(macros.count) (Manual paste into User Macros) ===")
                lines.append(m)
            }
        }
        outputTextView.string = lines.joined(separator: "\n")
    }

    private func setMacroButtons(macros: [String], disabledReason: String?) {
        let buttons = [copyMacro1Btn, copyMacro2Btn, copyMacro3Btn]
        for (i, btn) in buttons.enumerated() {
            btn.isEnabled = macros.indices.contains(i)
            btn.toolTip = btn.isEnabled ? "Copy Macro Part \(i + 1) of \(macros.count)" : (disabledReason ?? "Not available")
        }
        copyAllMacrosBtn.isEnabled = !macros.isEmpty
        copyAllMacrosBtn.title = macros.count > 3 ? "Copy All (\(macros.count))" : "Copy All"
        copyAllMacrosBtn.toolTip = macros.isEmpty ? (disabledReason ?? "Not available") : "Copy all \(macros.count) macro parts separated by headers"
    }

    @objc private func handleCopyMacroButton(_ sender: NSButton) {
        guard let macros = lastResult?.macros, macros.indices.contains(sender.tag) else { return }
        let pb = NSPasteboard.general
        pb.clearContents()
        pb.setString(macros[sender.tag], forType: .string)
        statusToastLabel.textColor = .systemGreen
        statusToastLabel.stringValue = "Copied Macro \(sender.tag + 1)!"
    }

    @objc private func handleCopyAllMacros() {
        guard let macros = lastResult?.macros, !macros.isEmpty else { return }
        let joined = macros.enumerated().map { idx, m in
            "// --- Macro \(idx + 1)/\(macros.count) ---\n\(m)"
        }.joined(separator: "\n\n")
        let pb = NSPasteboard.general
        pb.clearContents()
        pb.setString(joined, forType: .string)
        statusToastLabel.textColor = .systemGreen
        statusToastLabel.stringValue = "Copied all \(macros.count) macros!"
    }

    // MARK: - Manual Step Simulator (Sandbox via /craft/simulate)

    @objc private func handleSimCondition(_ sender: NSButton) {
        guard simConditions.indices.contains(sender.tag) else { return }
        currentSimCondition = simConditions[sender.tag].key
        refreshSimConditionButtons()
    }

    @objc private func handleSimulateNextStep() {
        guard let steps = lastResult?.steps else { return }
        let nextIdx = simHistory.count
        guard steps.indices.contains(nextIdx) else {
            simStateLabel.stringValue = "Manual Simulator: Reached end of planned rotation (\(steps.count) steps)."
            return
        }
        let nextAction = steps[nextIdx].action
        var trial = simHistory
        trial.append(CraftSimHistoryEntry(action: nextAction, condition: currentSimCondition))
        runSimulate(history: trial, commitOnSuccess: true)
    }

    @objc private func handleSimUndo() {
        guard !simHistory.isEmpty else { return }
        var trial = simHistory
        trial.removeLast()
        runSimulate(history: trial, commitOnSuccess: true)
    }

    @objc private func handleSimReset() {
        resetSimHistoryState()
    }

    private func runSimulate(history: [CraftSimHistoryEntry], commitOnSuccess: Bool) {
        let stats = currentStats()
        let (rid, custom) = selectedRecipeIdAndCustom()
        let initQ = max(0, min(65000, Int(initQualField.stringValue) ?? 0))

        let reqBody = CraftSimulateRequestBody(
            stats: stats,
            recipeId: rid,
            customRecipe: custom,
            foodItemId: selectedMealId(),
            foodHq: true,
            potionItemId: selectedPotionId(),
            potionHq: true,
            initialQuality: initQ,
            history: history
        )
        guard let url = URL(string: "http://127.0.0.1:\(proxyPort)/craft/simulate"),
              let payload = try? JSONEncoder().encode(reqBody) else { return }

        var req = URLRequest(url: url)
        req.httpMethod = "POST"
        req.setValue("application/json", forHTTPHeaderField: "Content-Type")
        req.httpBody = payload

        Task {
            do {
                let (data, _) = try await URLSession.shared.data(for: req)
                let resp = try JSONDecoder().decode(CraftSimulateResponsePayload.self, from: data)
                await MainActor.run {
                    if !resp.ok {
                        self.simStateLabel.textColor = .systemOrange
                        self.simStateLabel.stringValue = "Illegal step rejected: \(resp.error ?? "Invalid action")"
                        return
                    }
                    if commitOnSuccess {
                        self.simHistory = history
                    }
                    if let nextCond = resp.nextDeterministicCondition {
                        self.currentSimCondition = nextCond
                        self.refreshSimConditionButtons()
                    }
                    self.simUndoBtn.isEnabled = !self.simHistory.isEmpty
                    self.simResetBtn.isEnabled = !self.simHistory.isEmpty
                    self.simStateLabel.textColor = .labelColor

                    let doneTag = (resp.completed ?? false)
                        ? " [DONE]"
                        : ((resp.failed ?? false) ? " [FAILED]" : "")
                    self.simStateLabel.stringValue =
                        "Manual Sim Step \(self.simHistory.count)\(doneTag) · Prog \(resp.progress ?? 0)/\(resp.maxProgress ?? 0) · Qual \(resp.quality ?? 0)/\(resp.maxQuality ?? 0) (\(resp.hqChance ?? 0)% HQ) · Dur \(resp.durability ?? 0)/\(resp.maxDurability ?? 0) · CP \(resp.cp ?? 0)/\(resp.maxCp ?? 0) · IQ \(resp.innerQuiet ?? 0)/10"
                }
            } catch {
                await MainActor.run {
                    self.simStateLabel.textColor = .systemOrange
                    self.simStateLabel.stringValue = "Simulation error: \(error.localizedDescription)"
                }
            }
        }
    }
}
