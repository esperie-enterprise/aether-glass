import AppKit
import Foundation

// MARK: - Wire Models matching `proxy/src/crafting.rs` (`/craft/presets`, `/craft/solve`, `/craft/step`)

struct CraftStatsPayload: Codable {
    var level: Int
    var craftsmanship: Int
    var control: Int
    var cp: Int
    var manipulation: Bool
    var specialist: Bool
}

struct CraftRecipePayload: Codable {
    var name: String
    var rlvl: Int
    var jobLevel: Int
    var difficulty: Int
    var quality: Int
    var durability: Int
    var progressDiv: Int
    var qualityDiv: Int
    var progressMod: Int
    var qualityMod: Int
    var isExpert: Bool
    var initialQuality: Int
}

struct CraftPresetPayload: Codable {
    var id: String
    var category: String
    var recipe: CraftRecipePayload
}

struct CraftStatePayload: Codable {
    var step: Int
    var progress: Int
    var quality: Int
    var durability: Int
    var cp: Int
    var innerQuiet: Int
    var veneration: Int
    var innovation: Int
    var wasteNot: Int
    var greatStrides: Int
    var manipulation: Int
    var muscleMemory: Int
    var heartAndSoulActive: Bool
    var heartAndSoulUsed: Bool
    var trainedPerfectionActive: Bool
    var trainedPerfectionUsed: Bool
    var quickInnovationUsed: Bool
    var combo: String

    static func initial(stats: CraftStatsPayload, recipe: CraftRecipePayload) -> CraftStatePayload {
        CraftStatePayload(
            step: 0,
            progress: 0,
            quality: min(recipe.initialQuality, recipe.quality),
            durability: recipe.durability,
            cp: stats.cp,
            innerQuiet: 0,
            veneration: 0,
            innovation: 0,
            wasteNot: 0,
            greatStrides: 0,
            manipulation: 0,
            muscleMemory: 0,
            heartAndSoulActive: false,
            heartAndSoulUsed: false,
            trainedPerfectionActive: false,
            trainedPerfectionUsed: false,
            quickInnovationUsed: false,
            combo: "none"
        )
    }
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

struct CraftSolveResultPayload: Codable {
    var completed: Bool
    var hqChance: Int
    var finalProgress: Int
    var maxProgress: Int
    var finalQuality: Int
    var maxQuality: Int
    var remainingCp: Int
    var remainingDurability: Int
    var totalSteps: Int
    var totalWaitSecs: Int
    var baseProgress: Int
    var baseQuality: Int
    var nextAction: String?
    var nextActionName: String?
    var interventionReason: String
    var actions: [String]
    var steps: [CraftSolvedStepPayload]
    var macros: [String]
}

private struct CraftSolveRequestBody: Codable {
    var stats: CraftStatsPayload
    var recipe: CraftRecipePayload
    var state: CraftStatePayload?
    var condition: String
}

private struct CraftStepRequestBody: Codable {
    var stats: CraftStatsPayload
    var recipe: CraftRecipePayload
    var state: CraftStatePayload
    var action: String
    var condition: String
    var nextCondition: String
}

private struct CraftStepResponseBody: Codable {
    var ok: Bool
    var state: CraftStatePayload
    var hqChance: Int
    var advice: CraftSolveResultPayload
}

// MARK: - Native macOS Crafting Solver & Live Intervention Coach Window

@MainActor
final class NativeCraftingCoachWindowController: NSWindowController {
    private var proxyPort: Int
    private var presets: [CraftPresetPayload] = []
    private var liveState: CraftStatePayload?
    private var currentCondition: String = "normal"
    private var lastResult: CraftSolveResultPayload?
    private var onStatsChanged: ((Int, Int, Int, Int, Bool, Bool) -> Void)?

    // Stat inputs
    private let levelField = NSTextField(string: "100")
    private let craftField = NSTextField(string: "5300")
    private let controlField = NSTextField(string: "4950")
    private let cpField = NSTextField(string: "690")
    private let manipCheck = NSButton(checkboxWithTitle: "Manipulation", target: nil, action: nil)
    private let specCheck = NSButton(checkboxWithTitle: "Specialist", target: nil, action: nil)

    // Recipe inputs
    private let presetPopup = NSPopUpButton()
    private let diffField = NSTextField(string: "10040")
    private let qualField = NSTextField(string: "21200")
    private let durField = NSTextField(string: "70")
    private let initQualField = NSTextField(string: "0")
    private let expertCheck = NSButton(checkboxWithTitle: "Expert", target: nil, action: nil)

    // Live Condition & Advisor UI
    private var conditionButtons: [(key: String, btn: NSButton)] = []
    private let nextActionLabel = NSTextField(labelWithString: "▶ NEXT ACTION: Click Solve Optimal Rotation")
    private let interventionLabel = NSTextField(labelWithString: "100% read-only Dawntrail 7.x solver — click any Condition proc for instant re-solve.")
    private let statsSummaryLabel = NSTextField(labelWithString: "Progress: 0 / 0 · Quality: 0 / 0 (1% HQ) · Dur: 70 · CP: 690 · IQ: 0/10")
    private let statusToastLabel = NSTextField(labelWithString: "")

    private let applyStepBtn = NSButton(title: "Apply Step (I Pressed It)", target: nil, action: nil)
    private let copyMacro1Btn = NSButton(title: "Copy Macro 1", target: nil, action: nil)
    private let copyMacro2Btn = NSButton(title: "Copy Macro 2", target: nil, action: nil)
    private let outputTextView = NSTextView()

    private let conditions: [(key: String, title: String)] = [
        ("normal", "Normal"),
        ("good", "Good"),
        ("excellent", "Excellent"),
        ("poor", "Poor"),
        ("centered", "Centered"),
        ("sturdy", "Sturdy"),
        ("pliant", "Pliant"),
        ("malleable", "Malleable"),
        ("primed", "Primed"),
        ("goodOmen", "Good Omen"),
        ("robust", "Robust"),
    ]

    init(
        proxyPort: Int,
        config: AppConfig,
        onStatsChanged: @escaping (Int, Int, Int, Int, Bool, Bool) -> Void
    ) {
        self.proxyPort = proxyPort
        self.onStatsChanged = onStatsChanged

        let panel = NSWindow(
            contentRect: NSRect(x: 240, y: 180, width: 680, height: 640),
            styleMask: [.titled, .closable, .miniaturizable, .resizable],
            backing: .buffered,
            defer: false
        )
        panel.title = "AetherGlass — Intelligent Crafting Solver & Live Coach"
        panel.isReleasedWhenClosed = false
        panel.appearance = NSAppearance(named: .darkAqua)
        panel.backgroundColor = NSColor(calibratedRed: 0.09, green: 0.11, blue: 0.15, alpha: 1.0)
        panel.minSize = NSSize(width: 620, height: 560)
        super.init(window: panel)

        levelField.stringValue = "\(config.crafterLevel ?? 100)"
        craftField.stringValue = "\(config.crafterCraftsmanship ?? 5300)"
        controlField.stringValue = "\(config.crafterControl ?? 4950)"
        cpField.stringValue = "\(config.crafterCP ?? 690)"
        manipCheck.state = (config.crafterManipulation ?? true) ? .on : .off
        specCheck.state = (config.crafterSpecialist ?? false) ? .on : .off

        buildUI(in: panel)
        loadPresetsFromProxy()
    }

    required init?(coder: NSCoder) { fatalError("init(coder:) not supported") }

    func updateProxyPort(_ port: Int) {
        self.proxyPort = port
    }

    func showWindowAndRefresh() {
        if presets.isEmpty {
            loadPresetsFromProxy()
        }
        window?.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
    }

    private func buildUI(in win: NSWindow) {
        guard let content = win.contentView else { return }

        let root = NSStackView()
        root.orientation = .vertical
        root.alignment = .leading
        root.spacing = 10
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
        let statsHdr = makeSectionLabel("CRAFTER STATS (DAWNTRAIL 7.x)")
        root.addArrangedSubview(statsHdr)

        let statsRow = NSStackView()
        statsRow.orientation = .horizontal
        statsRow.alignment = .centerY
        statsRow.spacing = 8

        configureNumField(levelField, width: 42)
        configureNumField(craftField, width: 64)
        configureNumField(controlField, width: 64)
        configureNumField(cpField, width: 54)
        manipCheck.controlSize = .small
        specCheck.controlSize = .small

        for (lbl, fld) in [("Lv", levelField), ("Craft", craftField), ("Control", controlField), ("CP", cpField)] {
            let t = NSTextField(labelWithString: lbl)
            t.font = .systemFont(ofSize: 11, weight: .semibold)
            t.textColor = .secondaryLabelColor
            statsRow.addArrangedSubview(t)
            statsRow.addArrangedSubview(fld)
        }
        statsRow.addArrangedSubview(manipCheck)
        statsRow.addArrangedSubview(specCheck)
        root.addArrangedSubview(statsRow)

        // 2. Recipe Preset & Overrides Row
        root.addArrangedSubview(makeSectionLabel("RECIPE PRESET & PARAMETERS"))

        let presetRow = NSStackView()
        presetRow.orientation = .horizontal
        presetRow.alignment = .centerY
        presetRow.spacing = 8
        presetPopup.controlSize = .small
        presetPopup.target = self
        presetPopup.action = #selector(handlePresetChanged)
        presetRow.addArrangedSubview(presetPopup)
        expertCheck.controlSize = .small
        presetRow.addArrangedSubview(expertCheck)
        root.addArrangedSubview(presetRow)

        let recipeRow = NSStackView()
        recipeRow.orientation = .horizontal
        recipeRow.alignment = .centerY
        recipeRow.spacing = 8
        configureNumField(diffField, width: 68)
        configureNumField(qualField, width: 68)
        configureNumField(durField, width: 44)
        configureNumField(initQualField, width: 62)

        for (lbl, fld) in [("Difficulty", diffField), ("Quality", qualField), ("Dur", durField), ("Start Qual", initQualField)] {
            let t = NSTextField(labelWithString: lbl)
            t.font = .systemFont(ofSize: 11, weight: .semibold)
            t.textColor = .secondaryLabelColor
            recipeRow.addArrangedSubview(t)
            recipeRow.addArrangedSubview(fld)
        }
        root.addArrangedSubview(recipeRow)

        // 3. Action Buttons Row
        let btnRow = NSStackView()
        btnRow.orientation = .horizontal
        btnRow.alignment = .centerY
        btnRow.spacing = 8

        let solveBtn = NSButton(title: "Solve Optimal Rotation", target: self, action: #selector(handleSolveFresh))
        solveBtn.bezelStyle = .rounded
        solveBtn.keyEquivalent = "\r"
        btnRow.addArrangedSubview(solveBtn)

        let resetBtn = NSButton(title: "Reset Live Craft", target: self, action: #selector(handleResetLive))
        resetBtn.bezelStyle = .rounded
        btnRow.addArrangedSubview(resetBtn)

        copyMacro1Btn.bezelStyle = .rounded
        copyMacro1Btn.target = self
        copyMacro1Btn.action = #selector(handleCopyMacro1)
        copyMacro1Btn.isEnabled = false
        btnRow.addArrangedSubview(copyMacro1Btn)

        copyMacro2Btn.bezelStyle = .rounded
        copyMacro2Btn.target = self
        copyMacro2Btn.action = #selector(handleCopyMacro2)
        copyMacro2Btn.isEnabled = false
        btnRow.addArrangedSubview(copyMacro2Btn)

        statusToastLabel.font = .systemFont(ofSize: 11, weight: .semibold)
        statusToastLabel.textColor = .systemGreen
        btnRow.addArrangedSubview(statusToastLabel)
        root.addArrangedSubview(btnRow)

        // 4. Live Condition Intervention Pills (2 neat rows)
        root.addArrangedSubview(makeSectionLabel("LIVE CONDITION INTERVENTION (CLICK PROC TO RE-SOLVE INSTANTLY)"))
        let condRow1 = NSStackView()
        condRow1.orientation = .horizontal
        condRow1.spacing = 5
        let condRow2 = NSStackView()
        condRow2.orientation = .horizontal
        condRow2.spacing = 5

        for (idx, item) in conditions.enumerated() {
            let b = NSButton(title: item.title, target: self, action: #selector(handleConditionPill(_:)))
            b.bezelStyle = .rounded
            b.controlSize = .small
            b.tag = idx
            conditionButtons.append((item.key, b))
            if idx < 6 {
                condRow1.addArrangedSubview(b)
            } else {
                condRow2.addArrangedSubview(b)
            }
        }
        root.addArrangedSubview(condRow1)
        root.addArrangedSubview(condRow2)
        refreshConditionButtons()

        // 5. Advisor Highlight Card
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

        let nextRow = NSStackView()
        nextRow.orientation = .horizontal
        nextRow.alignment = .centerY
        nextRow.spacing = 10

        nextActionLabel.font = .systemFont(ofSize: 16, weight: .bold)
        nextActionLabel.textColor = NSColor(calibratedRed: 0.48, green: 0.85, blue: 1.0, alpha: 1.0)
        nextRow.addArrangedSubview(nextActionLabel)

        applyStepBtn.bezelStyle = .rounded
        applyStepBtn.target = self
        applyStepBtn.action = #selector(handleApplyStep)
        applyStepBtn.isEnabled = false
        nextRow.addArrangedSubview(applyStepBtn)
        cardStack.addArrangedSubview(nextRow)

        interventionLabel.font = .systemFont(ofSize: 12, weight: .medium)
        interventionLabel.textColor = NSColor(calibratedRed: 1.0, green: 0.86, blue: 0.42, alpha: 1.0)
        cardStack.addArrangedSubview(interventionLabel)

        statsSummaryLabel.font = .monospacedDigitSystemFont(ofSize: 11.5, weight: .semibold)
        statsSummaryLabel.textColor = .labelColor
        cardStack.addArrangedSubview(statsSummaryLabel)

        root.addArrangedSubview(card)
        card.widthAnchor.constraint(equalTo: root.widthAnchor, constant: -32).isActive = true

        // 6. Rotation Steps & Official Macro Output
        root.addArrangedSubview(makeSectionLabel("OPTIMAL ROTATION & OFFICIAL IN-GAME /ac MACROS"))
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
        scroll.heightAnchor.constraint(greaterThanOrEqualToConstant: 210).isActive = true
    }

    private func makeSectionLabel(_ text: String) -> NSTextField {
        let lbl = NSTextField(labelWithString: text)
        lbl.font = .systemFont(ofSize: 10.5, weight: .bold)
        lbl.textColor = NSColor(calibratedRed: 0.56, green: 0.68, blue: 0.88, alpha: 1.0)
        return lbl
    }

    private func configureNumField(_ fld: NSTextField, width: CGFloat) {
        fld.controlSize = .small
        fld.font = .monospacedDigitSystemFont(ofSize: 11.5, weight: .medium)
        fld.translatesAutoresizingMaskIntoConstraints = false
        fld.widthAnchor.constraint(equalToConstant: width).isActive = true
    }

    private func currentStats() -> CraftStatsPayload {
        let lvl = max(1, min(100, Int(levelField.stringValue) ?? 100))
        let cr = max(1, Int(craftField.stringValue) ?? 5300)
        let co = max(1, Int(controlField.stringValue) ?? 4950)
        let cp = max(100, Int(cpField.stringValue) ?? 690)
        let manip = manipCheck.state == .on
        let spec = specCheck.state == .on
        onStatsChanged?(lvl, cr, co, cp, manip, spec)
        return CraftStatsPayload(level: lvl, craftsmanship: cr, control: co, cp: cp, manipulation: manip, specialist: spec)
    }

    private func currentRecipe() -> CraftRecipePayload {
        let base = presets.indices.contains(presetPopup.indexOfSelectedItem)
            ? presets[presetPopup.indexOfSelectedItem].recipe
            : CraftRecipePayload(
                name: "Custom Dawntrail Recipe",
                rlvl: 740,
                jobLevel: 100,
                difficulty: 9000,
                quality: 18700,
                durability: 70,
                progressDiv: 170,
                qualityDiv: 150,
                progressMod: 90,
                qualityMod: 75,
                isExpert: false,
                initialQuality: 0
            )
        return CraftRecipePayload(
            name: base.name,
            rlvl: base.rlvl,
            jobLevel: base.jobLevel,
            difficulty: max(1, Int(diffField.stringValue) ?? base.difficulty),
            quality: max(1, Int(qualField.stringValue) ?? base.quality),
            durability: max(10, Int(durField.stringValue) ?? base.durability),
            progressDiv: base.progressDiv,
            qualityDiv: base.qualityDiv,
            progressMod: base.progressMod,
            qualityMod: base.qualityMod,
            isExpert: expertCheck.state == .on,
            initialQuality: max(0, Int(initQualField.stringValue) ?? 0)
        )
    }

    private func refreshConditionButtons() {
        for (key, btn) in conditionButtons {
            btn.contentTintColor = (key == currentCondition) ? .systemBlue : nil
        }
    }

    private func loadPresetsFromProxy() {
        guard let url = URL(string: "http://127.0.0.1:\(proxyPort)/craft/presets") else { return }
        Task {
            do {
                let (data, _) = try await URLSession.shared.data(from: url)
                let decoded = try JSONDecoder().decode([CraftPresetPayload].self, from: data)
                await MainActor.run {
                    self.presets = decoded
                    self.presetPopup.removeAllItems()
                    for p in decoded {
                        self.presetPopup.addItem(withTitle: "[\(p.category)] \(p.recipe.name)")
                    }
                    if !decoded.isEmpty {
                        self.applySelectedPresetToFields()
                    }
                }
            } catch {
                await MainActor.run {
                    self.interventionLabel.stringValue = "Waiting for Rust aether-proxy on :\(self.proxyPort) (/craft/presets)."
                }
            }
        }
    }

    private func applySelectedPresetToFields() {
        let idx = presetPopup.indexOfSelectedItem
        guard presets.indices.contains(idx) else { return }
        let r = presets[idx].recipe
        diffField.stringValue = "\(r.difficulty)"
        qualField.stringValue = "\(r.quality)"
        durField.stringValue = "\(r.durability)"
        initQualField.stringValue = "\(r.initialQuality)"
        expertCheck.state = r.isExpert ? .on : .off
        liveState = nil
    }

    @objc private func handlePresetChanged() {
        applySelectedPresetToFields()
        handleSolveFresh()
    }

    @objc private func handleResetLive() {
        liveState = CraftStatePayload.initial(stats: currentStats(), recipe: currentRecipe())
        currentCondition = "normal"
        refreshConditionButtons()
        runSolve(usingState: liveState)
    }

    @objc private func handleSolveFresh() {
        liveState = CraftStatePayload.initial(stats: currentStats(), recipe: currentRecipe())
        runSolve(usingState: liveState)
    }

    @objc private func handleConditionPill(_ sender: NSButton) {
        guard conditions.indices.contains(sender.tag) else { return }
        currentCondition = conditions[sender.tag].key
        refreshConditionButtons()
        if liveState == nil {
            liveState = CraftStatePayload.initial(stats: currentStats(), recipe: currentRecipe())
        }
        runSolve(usingState: liveState)
    }

    @objc private func handleApplyStep() {
        guard let nextAct = lastResult?.nextAction, let st = liveState else { return }
        let reqBody = CraftStepRequestBody(
            stats: currentStats(),
            recipe: currentRecipe(),
            state: st,
            action: nextAct,
            condition: currentCondition,
            nextCondition: "normal"
        )
        guard let url = URL(string: "http://127.0.0.1:\(proxyPort)/craft/step"),
              let payload = try? JSONEncoder().encode(reqBody) else { return }
        var req = URLRequest(url: url)
        req.httpMethod = "POST"
        req.setValue("application/json", forHTTPHeaderField: "Content-Type")
        req.httpBody = payload

        Task {
            do {
                let (data, _) = try await URLSession.shared.data(for: req)
                let resp = try JSONDecoder().decode(CraftStepResponseBody.self, from: data)
                await MainActor.run {
                    self.liveState = resp.state
                    self.currentCondition = "normal"
                    self.refreshConditionButtons()
                    self.renderResult(resp.advice, live: resp.state)
                }
            } catch {
                await MainActor.run {
                    self.statusToastLabel.stringValue = "Step failed: \(error.localizedDescription)"
                }
            }
        }
    }

    private func runSolve(usingState state: CraftStatePayload?) {
        let stats = currentStats()
        let recipe = currentRecipe()
        let reqBody = CraftSolveRequestBody(
            stats: stats,
            recipe: recipe,
            state: state,
            condition: currentCondition
        )
        guard let url = URL(string: "http://127.0.0.1:\(proxyPort)/craft/solve"),
              let payload = try? JSONEncoder().encode(reqBody) else { return }
        var req = URLRequest(url: url)
        req.httpMethod = "POST"
        req.setValue("application/json", forHTTPHeaderField: "Content-Type")
        req.httpBody = payload

        nextActionLabel.stringValue = "▶ Solving optimal Dawntrail 7.x rotation..."
        Task {
            do {
                let (data, _) = try await URLSession.shared.data(for: req)
                let res = try JSONDecoder().decode(CraftSolveResultPayload.self, from: data)
                await MainActor.run {
                    self.renderResult(res, live: state ?? CraftStatePayload.initial(stats: stats, recipe: recipe))
                }
            } catch {
                await MainActor.run {
                    self.nextActionLabel.stringValue = "▶ Rust aether-proxy solver unavailable"
                    self.interventionLabel.stringValue = "Ensure Rust aether-proxy is running on :\(self.proxyPort) (\(error.localizedDescription))."
                }
            }
        }
    }

    private func renderResult(_ res: CraftSolveResultPayload, live: CraftStatePayload) {
        self.lastResult = res
        let statusTag = res.completed ? "100% DONE · \(res.hqChance)% HQ" : "INCOMPLETE (\(res.finalProgress)/\(res.maxProgress))"
        if let nextName = res.nextActionName {
            nextActionLabel.stringValue = "▶ NEXT ACTION: \(nextName)   [\(statusTag) · \(res.totalSteps) steps · \(res.totalWaitSecs)s]"
            applyStepBtn.isEnabled = true
        } else {
            nextActionLabel.stringValue = "✓ CRAFT COMPLETE!   [\(res.hqChance)% HQ]"
            applyStepBtn.isEnabled = false
        }
        interventionLabel.stringValue = "⚡ \(res.interventionReason)"
        statsSummaryLabel.stringValue =
            "Live: Step \(live.step) · Prog \(live.progress)/\(res.maxProgress) · Qual \(live.quality)/\(res.maxQuality) · Dur \(live.durability) · CP \(live.cp) · IQ \(live.innerQuiet)/10   |   Base P:\(res.baseProgress) Q:\(res.baseQuality)"

        copyMacro1Btn.isEnabled = !res.macros.isEmpty
        copyMacro2Btn.isEnabled = res.macros.count >= 2

        var lines: [String] = []
        lines.append("=== SOLVED ROTATION (\(res.totalSteps) steps · \(res.totalWaitSecs)s · Final \(res.hqChance)% HQ · Rem CP \(res.remainingCp) · Rem Dur \(res.remainingDurability)) ===")
        for s in res.steps {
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
        for (i, m) in res.macros.enumerated() {
            lines.append("")
            lines.append("=== OFFICIAL FFXIV MACRO PART \(i + 1)/\(res.macros.count) (Paste into User Macros) ===")
            lines.append(m)
        }
        outputTextView.string = lines.joined(separator: "\n")
    }

    @objc private func handleCopyMacro1() {
        copyMacro(index: 0)
    }

    @objc private func handleCopyMacro2() {
        copyMacro(index: 1)
    }

    private func copyMacro(index: Int) {
        guard let macros = lastResult?.macros, macros.indices.contains(index) else { return }
        let pb = NSPasteboard.general
        pb.clearContents()
        pb.setString(macros[index], forType: .string)
        statusToastLabel.stringValue = "Copied Macro \(index + 1) to clipboard!"
    }
}
