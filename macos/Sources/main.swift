import AppKit
import CoreGraphics
import ServiceManagement

struct OverlayPreset {
    let name: String
    let id: String
    let urlTemplate: (Int) -> String
    let width: Double
    let height: Double
}

private let builtInPresets: [OverlayPreset] = [
    OverlayPreset(
        name: "Cactbot Raidboss",
        id: "cactbot-raidboss",
        urlTemplate: { port in "https://overlayplugin.github.io/cactbot/ui/raidboss/raidboss.html?OVERLAY_WS=ws://127.0.0.1:\(port)/ws" },
        width: 680, height: 520
    ),
    OverlayPreset(
        name: "Cactbot Jobs",
        id: "cactbot-jobs",
        urlTemplate: { port in "https://overlayplugin.github.io/cactbot/ui/jobs/jobs.html?OVERLAY_WS=ws://127.0.0.1:\(port)/ws" },
        width: 480, height: 220
    ),
    OverlayPreset(
        name: "Cactbot Oopsy (Mistakes)",
        id: "cactbot-oopsy",
        urlTemplate: { port in "https://overlayplugin.github.io/cactbot/ui/oopsyraidsy/oopsyraidsy.html?OVERLAY_WS=ws://127.0.0.1:\(port)/ws" },
        width: 460, height: 260
    ),
    OverlayPreset(
        name: "DPS Meter (Kagerou)",
        id: "kagerou-dps",
        urlTemplate: { port in "https://hibiyasleep.github.io/kagerou/overlay/?HOST_PORT=ws://127.0.0.1:\(port)" },
        width: 340, height: 260
    ),
    OverlayPreset(
        name: "DPS Meter (Horizon)",
        id: "horizon-dps",
        urlTemplate: { port in "https://bsides.github.io/horizoverlay/?HOST_PORT=ws://127.0.0.1:\(port)" },
        width: 380, height: 260
    ),
]

@MainActor
final class ControlWindowController: NSWindowController, NSWindowDelegate {
    private let statusLabel = NSTextField(labelWithString: "Starting proxy...")
    private let statsLabel = NSTextField(labelWithString: "Overlays Connected: 0 · Dropped: 0 / 0 (0.0%)")
    private let lockButton = NSButton(title: "Unlock Overlays (⌃⌥⌘L)", target: nil, action: nil)
    private let autoHideCheck = NSButton(checkboxWithTitle: "Auto-Hide When FFXIV Inactive", target: nil, action: nil)
    private let loginCheck = NSButton(checkboxWithTitle: "Launch at Login", target: nil, action: nil)
    private let nativeTTSCheck = NSButton(checkboxWithTitle: "Native macOS TTS", target: nil, action: nil)
    private let nativeChimesCheck = NSButton(checkboxWithTitle: "Audio Chimes (Alarm/Alert/Info)", target: nil, action: nil)
    private let nativeDPSCheck = NSButton(checkboxWithTitle: "Native DPS Meter", target: nil, action: nil)
    private let dpsAutoHideCheck = NSButton(checkboxWithTitle: "Hide Out of Combat", target: nil, action: nil)
    private let dpsShowHPSCheck = NSButton(checkboxWithTitle: "DH% / HPS", target: nil, action: nil)
    private let bossCastbarCheck = NSButton(checkboxWithTitle: "Boss Castbar", target: nil, action: nil)
    private let raidSuiteCheck = NSButton(checkboxWithTitle: "Raid Suite", target: nil, action: nil)
    private let stanceWatchdogCheck = NSButton(checkboxWithTitle: "Stance Watchdog", target: nil, action: nil)
    private let rotationCoachCheck = NSButton(checkboxWithTitle: "Rotation Coach", target: nil, action: nil)
    private let openerJobPopup = NSPopUpButton(frame: .zero, pullsDown: false)
    private let voicePopup = NSPopUpButton(frame: .zero, pullsDown: false)
    private let raidbossModePopup = NSPopUpButton(frame: .zero, pullsDown: false)
    private let engineStatusLabel = NSTextField(labelWithString: "Native Engine: 0 zones loaded")
    private let staticDirLabel = NSTextField(labelWithString: "Offline Cactbot: Disabled (GitHub Pages via local proxy)")
    private let overlaysStack = NSStackView()
    private let rootStack = NSStackView()
    private var voiceOptions: [VoiceOption] = []
    private var voicesLoaded = false
    private var selectedVoiceId: String?

    var onToggleLock: (() -> Void)?
    var onToggleAutoHide: (() -> Void)?
    var onToggleLogin: ((Bool) -> Void)?
    var onToggleOverlay: ((Int) -> Void)?
    var onChangeOpacity: ((Int, Double) -> Void)?
    var onChangeZoom: ((Int, Double) -> Void)?
    var onRemoveOverlay: ((Int) -> Void)?
    var onAddOverlay: ((OverlayConfig) -> Void)?
    var onOpenCactbotSettings: (() -> Void)?
    var onChangeRaidbossMode: ((String) -> Void)?
    var onToggleNativeDPS: ((Bool) -> Void)?
    var onToggleDPSAutoHide: ((Bool) -> Void)?
    var onToggleDPSShowHPS: ((Bool) -> Void)?
    var onResetDPS: (() -> Void)?
    var onToggleBossCastbar: ((Bool) -> Void)?
    var onToggleRaidSuite: ((Bool) -> Void)?
    var onToggleStanceWatchdog: ((Bool) -> Void)?
    var onOpenPullRecap: (() -> Void)?
    var onToggleRotationCoach: ((Bool) -> Void)?
    var onStartOpenerDrill: ((String?) -> Void)?
    var onStopOpenerDrill: (() -> Void)?
    var onOpenRotationReport: (() -> Void)?
    var onOpenCraftingCoach: (() -> Void)?
    var onReplayTestFight: (() -> Void)?
    var onRebuildIR: (() -> Void)?
    var onToggleNativeTTS: ((Bool) -> Void)?
    var onToggleNativeChimes: ((Bool) -> Void)?
    var onSelectVoice: ((String?) -> Void)?
    var onTestVoice: (() -> Void)?
    var onPickStaticDir: (() -> Void)?
    var onClearStaticDir: (() -> Void)?
    var onReloadAll: (() -> Void)?
    var onOpenConfig: (() -> Void)?
    var onQuit: (() -> Void)?
    var onWindowVisibilityChanged: ((Bool) -> Void)?
    var onPositionChanged: ((NSPoint) -> Void)?

    private var currentProxyPort: Int = 10502

    init(initialOrigin: NSPoint? = nil) {
        let win = NSWindow(
            contentRect: NSRect(x: 0, y: 0, width: 560, height: 460),
            styleMask: [.titled, .closable, .miniaturizable],
            backing: .buffered,
            defer: false
        )
        win.title = "AetherGlass"
        win.isReleasedWhenClosed = false
        // Normal window level so placing the Control Panel on Display 2 never floats over Display 1 gameplay
        win.level = .normal
        if let origin = initialOrigin {
            let candidate = NSRect(origin: origin, size: win.frame.size)
            let visibleOnAnyScreen = NSScreen.screens.contains { $0.visibleFrame.intersects(candidate) }
            if visibleOnAnyScreen {
                win.setFrameOrigin(origin)
            } else {
                win.center()
            }
        } else {
            win.center()
        }
        super.init(window: win)
        win.delegate = self
        buildUI()
    }

    func windowWillClose(_ notification: Notification) {
        onWindowVisibilityChanged?(false)
    }

    func windowDidMove(_ notification: Notification) {
        guard let origin = window?.frame.origin else { return }
        onPositionChanged?(origin)
    }

    required init?(coder: NSCoder) { fatalError() }

    private static let contentWidth: CGFloat = 520

    private func makeSeparator(in root: NSStackView) {
        let sep = NSBox()
        sep.boxType = .separator
        sep.translatesAutoresizingMaskIntoConstraints = false
        root.addArrangedSubview(sep)
        sep.widthAnchor.constraint(equalToConstant: Self.contentWidth).isActive = true
    }

    private func makeSpacer() -> NSView {
        let s = NSView()
        s.translatesAutoresizingMaskIntoConstraints = false
        s.setContentHuggingPriority(.defaultLow, for: .horizontal)
        s.setContentCompressionResistancePriority(.defaultLow, for: .horizontal)
        return s
    }

    private func pinRowWidth(_ row: NSStackView) {
        row.translatesAutoresizingMaskIntoConstraints = false
        row.widthAnchor.constraint(equalToConstant: Self.contentWidth).isActive = true
    }

    private func buildUI() {
        guard let contentView = window?.contentView else { return }

        let root = rootStack
        root.orientation = .vertical
        root.alignment = .leading
        root.spacing = 10
        root.edgeInsets = NSEdgeInsets(top: 16, left: 20, bottom: 16, right: 20)
        root.translatesAutoresizingMaskIntoConstraints = false
        contentView.addSubview(root)

        NSLayoutConstraint.activate([
            root.topAnchor.constraint(equalTo: contentView.topAnchor),
            root.bottomAnchor.constraint(equalTo: contentView.bottomAnchor),
            root.leadingAnchor.constraint(equalTo: contentView.leadingAnchor),
            root.trailingAnchor.constraint(equalTo: contentView.trailingAnchor),
            root.widthAnchor.constraint(equalToConstant: Self.contentWidth + 40),
        ])

        let header = NSTextField(labelWithString: "AetherGlass — Native macOS FFXIV Overlays")
        header.font = NSFont.systemFont(ofSize: 14, weight: .semibold)
        root.addArrangedSubview(header)

        statusLabel.font = NSFont.systemFont(ofSize: 12, weight: .medium)
        statusLabel.textColor = .secondaryLabelColor
        root.addArrangedSubview(statusLabel)

        statsLabel.font = NSFont.monospacedDigitSystemFont(ofSize: 11, weight: .regular)
        statsLabel.textColor = .tertiaryLabelColor
        root.addArrangedSubview(statsLabel)

        makeSeparator(in: root)

        // Primary actions row (flushed right: + Add Overlay)
        let actionRow = NSStackView()
        actionRow.orientation = .horizontal
        actionRow.alignment = .centerY
        actionRow.spacing = 8

        lockButton.bezelStyle = .rounded
        lockButton.target = self
        lockButton.action = #selector(handleLock)
        actionRow.addArrangedSubview(lockButton)

        let cactbotCfgBtn = NSButton(title: "Cactbot Settings", target: self, action: #selector(handleCactbotSettings))
        cactbotCfgBtn.bezelStyle = .rounded
        actionRow.addArrangedSubview(cactbotCfgBtn)

        actionRow.addArrangedSubview(makeSpacer())

        let addBtn = NSButton(title: "+ Add Overlay", target: self, action: #selector(handleAddOverlay))
        addBtn.bezelStyle = .rounded
        actionRow.addArrangedSubview(addBtn)

        root.addArrangedSubview(actionRow)
        pinRowWidth(actionRow)

        // Overlays list
        let ovTitle = NSTextField(labelWithString: "Overlays (Opacity · Zoom)")
        ovTitle.font = NSFont.systemFont(ofSize: 11, weight: .semibold)
        ovTitle.textColor = .secondaryLabelColor
        root.addArrangedSubview(ovTitle)

        overlaysStack.orientation = .vertical
        overlaysStack.alignment = .leading
        overlaysStack.spacing = 6
        overlaysStack.translatesAutoresizingMaskIntoConstraints = false
        root.addArrangedSubview(overlaysStack)
        overlaysStack.widthAnchor.constraint(equalToConstant: Self.contentWidth).isActive = true

        makeSeparator(in: root)

        // Phase 3/4 Native Engine & HUD section (flushed right: Replay Test Fight)
        let engineRow = NSStackView()
        engineRow.orientation = .horizontal
        engineRow.alignment = .centerY
        engineRow.spacing = 8

        let modeLbl = NSTextField(labelWithString: "Raidboss Engine:")
        modeLbl.font = NSFont.systemFont(ofSize: 11.5, weight: .semibold)
        modeLbl.textColor = .secondaryLabelColor
        modeLbl.setContentHuggingPriority(.required, for: .horizontal)
        engineRow.addArrangedSubview(modeLbl)

        raidbossModePopup.addItems(withTitles: [
            "Hybrid (Native + Fallback)",
            "Native Only (Zero WebKit)",
            "WebView Only (Classic)",
        ])
        raidbossModePopup.target = self
        raidbossModePopup.action = #selector(handleRaidbossModeChange)
        raidbossModePopup.translatesAutoresizingMaskIntoConstraints = false
        raidbossModePopup.widthAnchor.constraint(equalToConstant: 230).isActive = true
        engineRow.addArrangedSubview(raidbossModePopup)

        engineRow.addArrangedSubview(makeSpacer())

        let replayBtn = NSButton(title: "Replay Test Fight", target: self, action: #selector(handleReplayTestFight))
        replayBtn.bezelStyle = .rounded
        engineRow.addArrangedSubview(replayBtn)
        root.addArrangedSubview(engineRow)
        pinRowWidth(engineRow)

        // Native DPS row (flushed right: Reset DPS)
        let dpsRow = NSStackView()
        dpsRow.orientation = .horizontal
        dpsRow.alignment = .centerY
        dpsRow.spacing = 12

        nativeDPSCheck.target = self
        nativeDPSCheck.action = #selector(handleNativeDPSToggle)
        dpsRow.addArrangedSubview(nativeDPSCheck)

        dpsAutoHideCheck.target = self
        dpsAutoHideCheck.action = #selector(handleDPSAutoHideToggle)
        dpsRow.addArrangedSubview(dpsAutoHideCheck)

        dpsShowHPSCheck.target = self
        dpsShowHPSCheck.action = #selector(handleDPSShowHPSToggle)
        dpsRow.addArrangedSubview(dpsShowHPSCheck)

        dpsRow.addArrangedSubview(makeSpacer())

        let resetDpsBtn = NSButton(title: "Reset DPS", target: self, action: #selector(handleResetDPS))
        resetDpsBtn.bezelStyle = .rounded
        resetDpsBtn.controlSize = .small
        dpsRow.addArrangedSubview(resetDpsBtn)
        root.addArrangedSubview(dpsRow)
        pinRowWidth(dpsRow)

        // Combat Suite row (Boss Castbar, Raid Suite, Stance Watchdog, Death & Oopsy Recap)
        let suiteRow = NSStackView()
        suiteRow.orientation = .horizontal
        suiteRow.alignment = .centerY
        suiteRow.spacing = 12

        bossCastbarCheck.target = self
        bossCastbarCheck.action = #selector(handleBossCastbarToggle)
        bossCastbarCheck.setContentCompressionResistancePriority(.required, for: .horizontal)
        suiteRow.addArrangedSubview(bossCastbarCheck)

        raidSuiteCheck.target = self
        raidSuiteCheck.action = #selector(handleRaidSuiteToggle)
        raidSuiteCheck.toolTip = "Party Mitigations, 2-Min Raid Buffs, and Esuna & Rez Triage HUD"
        raidSuiteCheck.setContentCompressionResistancePriority(.required, for: .horizontal)
        suiteRow.addArrangedSubview(raidSuiteCheck)

        stanceWatchdogCheck.target = self
        stanceWatchdogCheck.action = #selector(handleStanceWatchdogToggle)
        stanceWatchdogCheck.toolTip = "Alerts on pull if missing Tank Stance, Kardia, or Closed Position"
        stanceWatchdogCheck.setContentCompressionResistancePriority(.required, for: .horizontal)
        suiteRow.addArrangedSubview(stanceWatchdogCheck)

        suiteRow.addArrangedSubview(makeSpacer())

        let recapBtn = NSButton(title: "Death & Oopsy", target: self, action: #selector(handleOpenPullRecap))
        recapBtn.bezelStyle = .rounded
        recapBtn.controlSize = .small
        recapBtn.setContentCompressionResistancePriority(.required, for: .horizontal)
        suiteRow.addArrangedSubview(recapBtn)
        root.addArrangedSubview(suiteRow)
        pinRowWidth(suiteRow)

        // Rotation Coach row (ABC/DoTs/Drift HUD, Opener Drill for SGE/PLD/PCT, Local XIVAnalysis Lite Report Card)
        let coachRow = NSStackView()
        coachRow.orientation = .horizontal
        coachRow.alignment = .centerY
        coachRow.spacing = 8

        rotationCoachCheck.target = self
        rotationCoachCheck.action = #selector(handleRotationCoachToggle)
        rotationCoachCheck.setContentCompressionResistancePriority(.required, for: .horizontal)
        coachRow.addArrangedSubview(rotationCoachCheck)

        openerJobPopup.controlSize = .small
        openerJobPopup.font = NSFont.systemFont(ofSize: 11)
        var drillItems = ["Drill: Auto"]
        drillItems.append(contentsOf: RotationJobDatabase.allJobsOrdered.map { "Drill: \($0)" })
        drillItems.append("Drill: Off")
        openerJobPopup.addItems(withTitles: drillItems)
        openerJobPopup.target = self
        openerJobPopup.action = #selector(handleOpenerJobChange)
        openerJobPopup.setContentCompressionResistancePriority(.required, for: .horizontal)
        coachRow.addArrangedSubview(openerJobPopup)

        let drillBtn = NSButton(title: "Start Drill", target: self, action: #selector(handleStartOpenerDrill))
        drillBtn.bezelStyle = .rounded
        drillBtn.controlSize = .small
        drillBtn.toolTip = "Start or reset guided 7.x opener drill"
        drillBtn.setContentCompressionResistancePriority(.required, for: .horizontal)
        coachRow.addArrangedSubview(drillBtn)

        coachRow.addArrangedSubview(makeSpacer())

        let craftBtn = NSButton(title: "Crafting Planner", target: self, action: #selector(handleOpenCraftingCoach))
        craftBtn.bezelStyle = .rounded
        craftBtn.controlSize = .small
        craftBtn.toolTip = "Open Optimal Crafting Planner, Macro Generator & Manual Step Simulator (raphael-rs)"
        craftBtn.setContentCompressionResistancePriority(.required, for: .horizontal)
        coachRow.addArrangedSubview(craftBtn)

        let reportBtn = NSButton(title: "Report Card", target: self, action: #selector(handleOpenRotationReport))
        reportBtn.bezelStyle = .rounded
        reportBtn.controlSize = .small
        reportBtn.setContentCompressionResistancePriority(.required, for: .horizontal)
        coachRow.addArrangedSubview(reportBtn)
        root.addArrangedSubview(coachRow)
        pinRowWidth(coachRow)

        // Engine IR status row (flushed right: Rebuild IR)
        let engineStatusRow = NSStackView()
        engineStatusRow.orientation = .horizontal
        engineStatusRow.alignment = .centerY
        engineStatusRow.spacing = 8

        engineStatusLabel.font = NSFont.monospacedDigitSystemFont(ofSize: 11, weight: .regular)
        engineStatusLabel.textColor = .tertiaryLabelColor
        engineStatusLabel.lineBreakMode = .byTruncatingTail
        engineStatusLabel.setContentCompressionResistancePriority(.defaultLow, for: .horizontal)
        engineStatusRow.addArrangedSubview(engineStatusLabel)

        engineStatusRow.addArrangedSubview(makeSpacer())

        let rebuildIRBtn = NSButton(title: "Rebuild IR", target: self, action: #selector(handleRebuildIR))
        rebuildIRBtn.bezelStyle = .rounded
        rebuildIRBtn.controlSize = .small
        engineStatusRow.addArrangedSubview(rebuildIRBtn)
        root.addArrangedSubview(engineStatusRow)
        pinRowWidth(engineStatusRow)

        makeSeparator(in: root)

        // Native TTS & Audio Chimes section (voices loaded lazily on popup click -> saves ~40 MB boot RAM!)
        let audioChecksRow = NSStackView()
        audioChecksRow.orientation = .horizontal
        audioChecksRow.spacing = 16

        nativeTTSCheck.target = self
        nativeTTSCheck.action = #selector(handleNativeTTS)
        audioChecksRow.addArrangedSubview(nativeTTSCheck)

        nativeChimesCheck.target = self
        nativeChimesCheck.action = #selector(handleNativeChimes)
        audioChecksRow.addArrangedSubview(nativeChimesCheck)
        root.addArrangedSubview(audioChecksRow)

        // Voice row (flushed right: Test Voice)
        let ttsRow = NSStackView()
        ttsRow.orientation = .horizontal
        ttsRow.alignment = .centerY
        ttsRow.spacing = 8

        voicePopup.addItem(withTitle: "System Default Voice")
        voicePopup.target = self
        voicePopup.action = #selector(handleVoiceChange)
        voicePopup.translatesAutoresizingMaskIntoConstraints = false
        voicePopup.setContentHuggingPriority(.defaultLow, for: .horizontal)
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(handleVoicePopupWillOpen),
            name: NSPopUpButton.willPopUpNotification,
            object: voicePopup
        )
        ttsRow.addArrangedSubview(voicePopup)

        let testBtn = NSButton(title: "Test Voice", target: self, action: #selector(handleTestVoice))
        testBtn.bezelStyle = .rounded
        testBtn.setContentHuggingPriority(.required, for: .horizontal)
        ttsRow.addArrangedSubview(testBtn)
        root.addArrangedSubview(ttsRow)
        pinRowWidth(ttsRow)

        // Offline local cactbot row (flushed right: Local Cactbot... + Clear)
        let staticRow = NSStackView()
        staticRow.orientation = .horizontal
        staticRow.alignment = .centerY
        staticRow.spacing = 8

        staticDirLabel.font = NSFont.systemFont(ofSize: 11)
        staticDirLabel.textColor = .secondaryLabelColor
        staticDirLabel.lineBreakMode = .byTruncatingMiddle
        staticDirLabel.setContentCompressionResistancePriority(.defaultLow, for: .horizontal)
        staticRow.addArrangedSubview(staticDirLabel)

        staticRow.addArrangedSubview(makeSpacer())

        let pickDirBtn = NSButton(title: "Local Cactbot...", target: self, action: #selector(handlePickStaticDir))
        pickDirBtn.bezelStyle = .rounded
        pickDirBtn.setContentHuggingPriority(.required, for: .horizontal)
        staticRow.addArrangedSubview(pickDirBtn)

        let clearDirBtn = NSButton(title: "Clear", target: self, action: #selector(handleClearStaticDir))
        clearDirBtn.bezelStyle = .rounded
        clearDirBtn.setContentHuggingPriority(.required, for: .horizontal)
        staticRow.addArrangedSubview(clearDirBtn)
        root.addArrangedSubview(staticRow)
        pinRowWidth(staticRow)

        makeSeparator(in: root)

        // Behavior toggles
        let behaviorRow = NSStackView()
        behaviorRow.orientation = .horizontal
        behaviorRow.spacing = 16

        autoHideCheck.target = self
        autoHideCheck.action = #selector(handleAutoHide)
        behaviorRow.addArrangedSubview(autoHideCheck)

        loginCheck.target = self
        loginCheck.action = #selector(handleLoginToggle)
        behaviorRow.addArrangedSubview(loginCheck)
        root.addArrangedSubview(behaviorRow)

        // Footer buttons (flushed right: Quit)
        let btnRow = NSStackView()
        btnRow.orientation = .horizontal
        btnRow.alignment = .centerY
        btnRow.spacing = 8

        let reloadBtn = NSButton(title: "Reload", target: self, action: #selector(handleReload))
        reloadBtn.bezelStyle = .rounded
        let cfgBtn = NSButton(title: "Open config.json", target: self, action: #selector(handleOpenConfig))
        cfgBtn.bezelStyle = .rounded
        let quitBtn = NSButton(title: "Quit", target: self, action: #selector(handleQuit))
        quitBtn.bezelStyle = .rounded

        btnRow.addArrangedSubview(reloadBtn)
        btnRow.addArrangedSubview(cfgBtn)
        btnRow.addArrangedSubview(makeSpacer())
        btnRow.addArrangedSubview(quitBtn)
        root.addArrangedSubview(btnRow)
        pinRowWidth(btnRow)

        let hint = NSTextField(labelWithString: "Tip: Press ⌃⌥⌘L anytime to Unlock/Lock overlays. Closing this window keeps ✨ in the menu bar.")
        hint.font = NSFont.systemFont(ofSize: 10)
        hint.textColor = .tertiaryLabelColor
        root.addArrangedSubview(hint)
    }

    func sync(config: AppConfig, isLocked: Bool, loadedZones: Int = 0, activeZoneLabel: String = "") {
        currentProxyPort = config.proxyPort
        lockButton.title = isLocked
            ? "Unlock Overlays (⌃⌥⌘L)"
            : "Lock Overlays (⌃⌥⌘L)"
        autoHideCheck.state = config.autoHideWhenInactive ? .on : .off
        loginCheck.state = (SMAppService.mainApp.status == .enabled) ? .on : .off
        nativeTTSCheck.state = config.resolvedNativeTTS ? .on : .off
        nativeChimesCheck.state = config.resolvedNativeChimes ? .on : .off
        nativeDPSCheck.state = config.resolvedNativeDPSEnabled ? .on : .off
        dpsAutoHideCheck.state = config.resolvedDPSAutoHideOutOfCombat ? .on : .off
        dpsShowHPSCheck.state = config.resolvedDPSShowHPS ? .on : .off
        bossCastbarCheck.state = config.resolvedBossCastbarEnabled ? .on : .off
        raidSuiteCheck.state = config.resolvedRaidSuiteEnabled ? .on : .off
        stanceWatchdogCheck.state = config.resolvedStanceWatchdogEnabled ? .on : .off
        rotationCoachCheck.state = config.resolvedRotationCoachEnabled ? .on : .off
        selectedVoiceId = config.ttsVoice

        switch config.resolvedRaidbossMode {
        case "native": raidbossModePopup.selectItem(at: 1)
        case "webview": raidbossModePopup.selectItem(at: 2)
        default: raidbossModePopup.selectItem(at: 0)
        }
        if activeZoneLabel.isEmpty {
            engineStatusLabel.stringValue = "Native IR: \(loadedZones) zones (ARR–DT) ready"
        } else {
            engineStatusLabel.stringValue = "Native IR: \(loadedZones) zones · \(activeZoneLabel)"
        }

        if voicesLoaded {
            if let voiceId = config.ttsVoice,
               let idx = voiceOptions.prefix(40).firstIndex(where: { $0.identifier == voiceId }) {
                voicePopup.selectItem(at: idx + 1)
            } else {
                voicePopup.selectItem(at: 0)
            }
        } else {
            voicePopup.removeAllItems()
            if let voiceId = config.ttsVoice, !voiceId.isEmpty {
                let shortName = voiceId.split(separator: ".").last.map(String.init) ?? voiceId
                voicePopup.addItem(withTitle: "Saved Voice: \(shortName) (Click to change)")
            } else {
                voicePopup.addItem(withTitle: "System Default Voice (Click to choose)")
            }
            voicePopup.selectItem(at: 0)
        }

        if let dir = config.staticCactbotDir, !dir.isEmpty {
            staticDirLabel.stringValue = "Offline Cactbot: \(dir)"
        } else {
            staticDirLabel.stringValue = "Offline Cactbot: Off (GitHub Pages via local proxy)"
        }

        for view in overlaysStack.arrangedSubviews {
            overlaysStack.removeArrangedSubview(view)
            view.removeFromSuperview()
        }

        let zoomSteps: [(String, Double)] = [("75%", 0.75), ("90%", 0.9), ("100%", 1.0), ("115%", 1.15), ("130%", 1.3), ("150%", 1.5)]

        for (idx, ov) in config.overlays.enumerated() {
            let row = NSStackView()
            row.orientation = .horizontal
            row.alignment = .centerY
            row.spacing = 8

            let cb = NSButton(checkboxWithTitle: ov.name, target: self, action: #selector(handleOverlayToggle(_:)))
            cb.tag = idx
            cb.state = ov.enabled ? .on : .off
            cb.setContentCompressionResistancePriority(.defaultLow, for: .horizontal)
            row.addArrangedSubview(cb)

            row.addArrangedSubview(makeSpacer())

            let slider = NSSlider(value: ov.resolvedOpacity, minValue: 0.2, maxValue: 1.0, target: self, action: #selector(handleOpacitySlider(_:)))
            slider.tag = idx
            slider.isContinuous = true
            slider.toolTip = "Opacity"
            slider.translatesAutoresizingMaskIntoConstraints = false
            slider.widthAnchor.constraint(equalToConstant: 140).isActive = true
            row.addArrangedSubview(slider)

            let zoomPop = NSPopUpButton(frame: .zero, pullsDown: false)
            zoomPop.tag = idx
            zoomPop.controlSize = .small
            zoomPop.font = NSFont.systemFont(ofSize: 11)
            for (label, _) in zoomSteps { zoomPop.addItem(withTitle: label) }
            let bestIdx = zoomSteps.enumerated().min(by: { abs($0.element.1 - ov.zoom) < abs($1.element.1 - ov.zoom) })?.offset ?? 2
            zoomPop.selectItem(at: bestIdx)
            zoomPop.target = self
            zoomPop.action = #selector(handleZoomPopup(_:))
            row.addArrangedSubview(zoomPop)

            let delBtn = NSButton(title: "✕", target: self, action: #selector(handleRemoveOverlay(_:)))
            delBtn.tag = idx
            delBtn.bezelStyle = .inline
            delBtn.toolTip = "Remove Overlay"
            row.addArrangedSubview(delBtn)

            overlaysStack.addArrangedSubview(row)
            pinRowWidth(row)
        }

        // Fit window height snugly to content so there is never empty blank space.
        rootStack.layoutSubtreeIfNeeded()
        let fit = rootStack.fittingSize
        if let win = window, fit.height > 200 {
            win.setContentSize(NSSize(width: 560, height: fit.height))
        }
    }

    func updateStats(_ stats: ProxyStats?, config: AppConfig, usingRustProxy: Bool) {
        let engineTag = usingRustProxy ? "Rust aether-proxy" : "Swift BuiltInProxy"
        guard let stats else {
            statusLabel.stringValue = "Proxy: Starting \(engineTag) on 127.0.0.1:\(config.proxyPort)..."
            statusLabel.textColor = .systemOrange
            statsLabel.stringValue = "Waiting for local pre-filter proxy..."
            return
        }
        if stats.upstream_reachable {
            statusLabel.stringValue = "IINACT: Connected · \(engineTag) (:\(config.proxyPort))"
            statusLabel.textColor = .systemGreen
        } else {
            statusLabel.stringValue = "IINACT: Waiting for \(config.upstreamWS) · \(engineTag)"
            statusLabel.textColor = .systemOrange
        }
        statsLabel.stringValue = String(
            format: "Overlays Connected: %d · Dropped: %llu / %llu (%.1f%%)",
            stats.active_clients,
            stats.dropped_log_lines,
            stats.total_log_lines,
            stats.drop_ratio_pct
        )
    }

    func showAndFocus() {
        window?.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
        onWindowVisibilityChanged?(true)
    }

    /// Shows the Control Panel at its saved screen/position without stealing focus from FFXIV.
    func showWithoutStealingFocus() {
        window?.orderFront(nil)
        onWindowVisibilityChanged?(true)
    }

    func restoreOriginIfValid(_ origin: NSPoint) {
        guard let win = window else { return }
        let candidate = NSRect(origin: origin, size: win.frame.size)
        if NSScreen.screens.contains(where: { $0.visibleFrame.intersects(candidate) }) {
            win.setFrameOrigin(origin)
        }
    }

    @objc private func handleVoicePopupWillOpen() {
        guard !voicesLoaded else { return }
        voicesLoaded = true
        voiceOptions = TTSManager.availableVoices()
        voicePopup.removeAllItems()
        voicePopup.addItem(withTitle: "System Default Voice")
        for opt in voiceOptions.prefix(40) {
            voicePopup.addItem(withTitle: opt.displayName)
        }
        if let voiceId = selectedVoiceId,
           let idx = voiceOptions.prefix(40).firstIndex(where: { $0.identifier == voiceId }) {
            voicePopup.selectItem(at: idx + 1)
        } else {
            voicePopup.selectItem(at: 0)
        }
    }

    @objc private func handleLock() { onToggleLock?() }
    @objc private func handleAutoHide() { onToggleAutoHide?() }
    @objc private func handleLoginToggle() { onToggleLogin?(loginCheck.state == .on) }
    @objc private func handleOverlayToggle(_ sender: NSButton) { onToggleOverlay?(sender.tag) }
    @objc private func handleOpacitySlider(_ sender: NSSlider) { onChangeOpacity?(sender.tag, sender.doubleValue) }
    @objc private func handleZoomPopup(_ sender: NSPopUpButton) {
        let zooms: [Double] = [0.75, 0.9, 1.0, 1.15, 1.3, 1.5]
        let idx = sender.indexOfSelectedItem
        if idx >= 0 && idx < zooms.count {
            onChangeZoom?(sender.tag, zooms[idx])
        }
    }
    @objc private func handleRemoveOverlay(_ sender: NSButton) { onRemoveOverlay?(sender.tag) }
    @objc private func handleCactbotSettings() { onOpenCactbotSettings?() }
    @objc private func handleRaidbossModeChange() {
        let modes = ["hybrid", "native", "webview"]
        let idx = raidbossModePopup.indexOfSelectedItem
        if idx >= 0 && idx < modes.count {
            onChangeRaidbossMode?(modes[idx])
        }
    }
    @objc private func handleReplayTestFight() { onReplayTestFight?() }
    @objc private func handleRebuildIR() { onRebuildIR?() }
    @objc private func handleNativeDPSToggle() { onToggleNativeDPS?(nativeDPSCheck.state == .on) }
    @objc private func handleDPSAutoHideToggle() { onToggleDPSAutoHide?(dpsAutoHideCheck.state == .on) }
    @objc private func handleDPSShowHPSToggle() { onToggleDPSShowHPS?(dpsShowHPSCheck.state == .on) }
    @objc private func handleResetDPS() { onResetDPS?() }
    @objc private func handleBossCastbarToggle() { onToggleBossCastbar?(bossCastbarCheck.state == .on) }
    @objc private func handleRaidSuiteToggle() { onToggleRaidSuite?(raidSuiteCheck.state == .on) }
    @objc private func handleStanceWatchdogToggle() { onToggleStanceWatchdog?(stanceWatchdogCheck.state == .on) }
    @objc private func handleOpenPullRecap() { onOpenPullRecap?() }
    @objc private func handleRotationCoachToggle() { onToggleRotationCoach?(rotationCoachCheck.state == .on) }
    @objc private func handleOpenerJobChange() {
        applySelectedOpenerDrill()
    }
    @objc private func handleStartOpenerDrill() {
        applySelectedOpenerDrill()
    }
    private func applySelectedOpenerDrill() {
        let idx = openerJobPopup.indexOfSelectedItem
        let jobs = RotationJobDatabase.allJobsOrdered
        if idx == 0 {
            onStartOpenerDrill?(nil)
        } else if idx >= 1 && idx <= jobs.count {
            onStartOpenerDrill?(jobs[idx - 1])
        } else {
            onStopOpenerDrill?()
        }
    }
    @objc private func handleOpenRotationReport() { onOpenRotationReport?() }
    @objc private func handleOpenCraftingCoach() { onOpenCraftingCoach?() }
    @objc private func handleNativeTTS() { onToggleNativeTTS?(nativeTTSCheck.state == .on) }
    @objc private func handleNativeChimes() { onToggleNativeChimes?(nativeChimesCheck.state == .on) }
    @objc private func handleVoiceChange() {
        let idx = voicePopup.indexOfSelectedItem
        if idx <= 0 {
            onSelectVoice?(nil)
        } else if idx - 1 < voiceOptions.count {
            onSelectVoice?(voiceOptions[idx - 1].identifier)
        }
    }
    @objc private func handleTestVoice() { onTestVoice?() }
    @objc private func handlePickStaticDir() { onPickStaticDir?() }
    @objc private func handleClearStaticDir() { onClearStaticDir?() }
    @objc private func handleReload() { onReloadAll?() }
    @objc private func handleOpenConfig() { onOpenConfig?() }
    @objc private func handleQuit() { onQuit?() }

    @objc private func handleAddOverlay() {
        let alert = NSAlert()
        alert.messageText = "Add Overlay"
        alert.informativeText = "Pick a preset or enter a custom overlay URL."
        alert.addButton(withTitle: "Add")
        alert.addButton(withTitle: "Cancel")

        let accessory = NSStackView(frame: NSRect(x: 0, y: 0, width: 380, height: 96))
        accessory.orientation = .vertical
        accessory.alignment = .leading
        accessory.spacing = 6

        let presetPop = NSPopUpButton(frame: NSRect(x: 0, y: 0, width: 380, height: 24), pullsDown: false)
        for p in builtInPresets { presetPop.addItem(withTitle: p.name) }
        presetPop.addItem(withTitle: "Custom URL...")
        accessory.addArrangedSubview(presetPop)

        let nameField = NSTextField(frame: NSRect(x: 0, y: 0, width: 380, height: 24))
        nameField.placeholderString = "Overlay Name"
        nameField.stringValue = builtInPresets[0].name
        accessory.addArrangedSubview(nameField)

        let urlField = NSTextField(frame: NSRect(x: 0, y: 0, width: 380, height: 24))
        urlField.placeholderString = "https://... or http://127.0.0.1:..."
        urlField.stringValue = builtInPresets[0].urlTemplate(currentProxyPort)
        accessory.addArrangedSubview(urlField)

        class PresetHelper: NSObject {
            let pop: NSPopUpButton
            let nameField: NSTextField
            let urlField: NSTextField
            let port: Int
            init(pop: NSPopUpButton, nameField: NSTextField, urlField: NSTextField, port: Int) {
                self.pop = pop; self.nameField = nameField; self.urlField = urlField; self.port = port
            }
            @MainActor @objc func changed() {
                let idx = pop.indexOfSelectedItem
                if idx >= 0 && idx < builtInPresets.count {
                    let p = builtInPresets[idx]
                    nameField.stringValue = p.name
                    urlField.stringValue = p.urlTemplate(port)
                } else {
                    nameField.stringValue = ""
                    urlField.stringValue = ""
                }
            }
        }
        let helper = PresetHelper(pop: presetPop, nameField: nameField, urlField: urlField, port: currentProxyPort)
        presetPop.target = helper
        presetPop.action = #selector(PresetHelper.changed)

        alert.accessoryView = accessory
        let resp = alert.runModal()
        withExtendedLifetime(helper) {}
        guard resp == .alertFirstButtonReturn else { return }

        let name = nameField.stringValue.trimmingCharacters(in: .whitespacesAndNewlines)
        let url = urlField.stringValue.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !name.isEmpty, !url.isEmpty else { return }

        let idx = presetPop.indexOfSelectedItem
        let w = (idx >= 0 && idx < builtInPresets.count) ? builtInPresets[idx].width : 480.0
        let h = (idx >= 0 && idx < builtInPresets.count) ? builtInPresets[idx].height : 320.0
        let slug = name.lowercased().replacingOccurrences(of: " ", with: "-") + "-" + String(UUID().uuidString.prefix(4)).lowercased()
        let newCfg = OverlayConfig(
            id: slug,
            name: name,
            url: url,
            enabled: true,
            x: 320,
            y: 220,
            width: w,
            height: h,
            zoom: 1.0,
            opacity: 1.0,
            alwaysInteractive: false
        )
        onAddOverlay?(newCfg)
    }
}

@MainActor
final class AppDelegate: NSObject, NSApplicationDelegate {
    private var config = AppConfig.load()
    private var proxyManager: ProxyManager!
    private let ttsManager = TTSManager()
    private let soundManager = SoundManager()
    private let hotkeyManager = HotkeyManager()
    private let nativeEngine = NativeEngine()
    private var nativeHudController: NativeHUDWindowController!
    private var nativeDpsController: NativeDPSWindowController!
    private var raidSuiteController: NativeRaidSuiteWindowController!
    private var rotationCoachController: NativeRotationCoachWindowController!
    private var craftingCoachController: NativeCraftingCoachWindowController?
    private var pullRecapController: PullRecapWindowController?
    private var configWatcher: ConfigWatcher!
    private var cactbotConfigWindow: CactbotConfigWindowController?
    private var controllers: [String: OverlayWindowController] = [:]
    private var controlWindow: ControlWindowController!
    private var statusItem: NSStatusItem!
    private var statusLineItem: NSMenuItem!
    private var lockToggleItem: NSMenuItem!
    private var autoHideItem: NSMenuItem!
    private var overlayMenuItems: [NSMenuItem] = []
    private var visibilityTimer: Timer?
    private var replayTasks: [DispatchWorkItem] = []
    private var isReplayingTest = false
    private var isLocked = true

    func applicationDidFinishLaunching(_ notification: Notification) {
        ttsManager.configure(from: config)
        soundManager.configure(from: config)
        nativeEngine.loadDefaultIR()
        autoSyncUserTriggersIfNeeded()

        let hf = config.resolvedHudFrame
        nativeHudController = NativeHUDWindowController(
            frame: NSRect(x: hf.x, y: hf.y, width: hf.w, height: hf.h),
            opacity: config.resolvedHudOpacity
        )
        nativeHudController.onFrameChanged = { [weak self] frame in
            guard let self else { return }
            self.config.hudX = frame.origin.x
            self.config.hudY = frame.origin.y
            self.config.hudWidth = frame.size.width
            self.config.hudHeight = frame.size.height
            self.config.save()
        }

        let df = config.resolvedDPSFrame
        nativeDpsController = NativeDPSWindowController(
            frame: NSRect(x: df.x, y: df.y, width: df.w, height: df.h),
            opacity: config.resolvedDPSOpacity
        )
        nativeDpsController.onFrameChanged = { [weak self] frame in
            guard let self else { return }
            self.config.dpsX = frame.origin.x
            self.config.dpsY = frame.origin.y
            self.config.dpsWidth = frame.size.width
            self.config.dpsHeight = frame.size.height
            self.config.save()
        }

        nativeEngine.onEvent = { [weak self] event in
            self?.handleNativeEngineEvent(event)
        }

        let sf = config.resolvedRaidSuiteFrame
        raidSuiteController = NativeRaidSuiteWindowController(
            frame: NSRect(x: sf.x, y: sf.y, width: sf.w, height: sf.h),
            opacity: config.resolvedRaidSuiteOpacity
        )
        raidSuiteController.onFrameChanged = { [weak self] frame in
            guard let self else { return }
            self.config.raidSuiteX = frame.origin.x
            self.config.raidSuiteY = frame.origin.y
            self.config.raidSuiteWidth = frame.size.width
            self.config.raidSuiteHeight = frame.size.height
            self.config.save()
        }

        let suite = nativeEngine.combatSuite
        suite.bossCastbarEnabled = config.resolvedBossCastbarEnabled
        suite.raidSuiteEnabled = config.resolvedRaidSuiteEnabled
        suite.stanceWatchdogEnabled = config.resolvedStanceWatchdogEnabled
        suite.esunaTTSHintEnabled = config.resolvedEsunaTTSHintEnabled
        suite.onBossCastChanged = { [weak self] cast in
            self?.nativeHudController.updateBossCast(cast)
        }
        suite.onRaidSuiteUpdated = { [weak self] snapshot in
            self?.raidSuiteController.update(snapshot: snapshot)
        }
        suite.onWatchdogAlert = { [weak self] payload in
            self?.handleNativeEngineEvent(.alert(payload))
        }
        suite.onRecapOrOopsyChanged = { [weak self] in
            guard let self, let win = self.pullRecapController, win.window?.isVisible == true else { return }
            win.refresh(
                deaths: self.nativeEngine.combatSuite.deathRecaps,
                oopsy: Array(self.nativeEngine.combatSuite.oopsyByPlayer.values),
                rotationReports: self.nativeEngine.rotationCoach.allReportsIncludingLive()
            )
        }

        let cf = config.resolvedRotationCoachFrame
        let coach = nativeEngine.rotationCoach
        coach.enabled = config.resolvedRotationCoachEnabled
        rotationCoachController = NativeRotationCoachWindowController(
            frame: NSRect(x: cf.x, y: cf.y, width: cf.w, height: cf.h),
            opacity: config.resolvedRotationCoachOpacity,
            snapshotProvider: { [weak coach] in
                coach?.currentSnapshot() ?? RotationCoachSnapshot(
                    enabled: false, job: "ADV", inCombat: false, combatSeconds: 0,
                    gcdUptimePct: 100, gcdCount: 0, weaveClipCount: 0,
                    burstCueText: "", burstIsLive: false, drill: nil, priorityAdvice: nil, nudges: []
                )
            }
        )
        rotationCoachController.onFrameChanged = { [weak self] frame in
            guard let self else { return }
            self.config.rotationCoachX = frame.origin.x
            self.config.rotationCoachY = frame.origin.y
            self.config.rotationCoachWidth = frame.size.width
            self.config.rotationCoachHeight = frame.size.height
            self.config.save()
        }
        coach.onSnapshotUpdated = { [weak self] snap in
            self?.rotationCoachController.updateSnapshot(snap)
        }
        coach.onReportUpdated = { [weak self] in
            guard let self, let win = self.pullRecapController, win.window?.isVisible == true else { return }
            win.refresh(
                deaths: self.nativeEngine.combatSuite.deathRecaps,
                oopsy: Array(self.nativeEngine.combatSuite.oopsyByPlayer.values),
                rotationReports: self.nativeEngine.rotationCoach.allReportsIncludingLive()
            )
        }
        nativeEngine.onPrimaryPlayerChanged = { [weak self] pid, _ in
            guard let self else { return }
            self.proxyManager.syncTrackSelf(enabled: self.config.resolvedRotationCoachEnabled, playerId: pid)
        }

        proxyManager = ProxyManager(config: config)
        proxyManager.onStatsUpdate = { [weak self] stats in
            self?.updateStatusText(stats)
        }
        proxyManager.onNativeTTS = { [weak self] text in
            self?.ttsManager.speak(text)
        }
        proxyManager.onEngineEvent = { [weak self] rawWS in
            guard let self else { return }
            if self.config.resolvedRaidbossMode != "webview" {
                self.nativeEngine.processWSMessage(rawWS)
            }
            if self.config.resolvedNativeDPSEnabled {
                self.nativeDpsController.processCombatDataWSMessage(rawWS)
            }
        }
        proxyManager.start()
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) { [weak self] in
            guard let self else { return }
            self.proxyManager.syncTrackSelf(enabled: self.config.resolvedRotationCoachEnabled, playerId: nil)
        }

        hotkeyManager.registerLockToggle { [weak self] in
            self?.toggleLock()
        }

        configWatcher = ConfigWatcher { [weak self] in
            self?.reloadAll()
        }
        configWatcher.start()

        setupControlWindow()
        setupMenuBar()
        rebuildOverlays()
        observeActiveApp()
        updateVisibilityForActiveApp(NSWorkspace.shared.frontmostApplication)
        // Restore Control Panel at its last saved display/position WITHOUT stealing focus from active gameplay!
        if config.controlPanelVisible != false {
            let gameRunning = NSWorkspace.shared.runningApplications.contains { app in
                let name = (app.localizedName ?? "").lowercased()
                return config.gameAppHints.contains { name.contains($0.lowercased()) }
            }
            if gameRunning || config.controlPanelX != nil {
                controlWindow.showWithoutStealingFocus()
            } else {
                controlWindow.showAndFocus()
            }
        }
    }

    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        controlWindow.showAndFocus()
        return true
    }

    func applicationWillTerminate(_ notification: Notification) {
        replayTasks.forEach { $0.cancel() }
        replayTasks.removeAll()
        visibilityTimer?.invalidate()
        visibilityTimer = nil
        nativeHudController?.stop()
        raidSuiteController?.stop()
        rotationCoachController?.setUserVisible(false)
        configWatcher?.stop()
        hotkeyManager.unregister()
        ttsManager.stopSpeaking()
        proxyManager.stop()
    }

    private func setupControlWindow() {
        let savedOrigin: NSPoint? = {
            if let x = config.controlPanelX, let y = config.controlPanelY {
                return NSPoint(x: x, y: y)
            }
            return nil
        }()
        controlWindow = ControlWindowController(initialOrigin: savedOrigin)
        controlWindow.onPositionChanged = { [weak self] origin in
            guard let self else { return }
            let nx = Double(origin.x.rounded())
            let ny = Double(origin.y.rounded())
            if self.config.controlPanelX != nx || self.config.controlPanelY != ny {
                self.config.controlPanelX = nx
                self.config.controlPanelY = ny
                self.config.save()
            }
        }
        controlWindow.onToggleLock = { [weak self] in self?.toggleLock() }
        controlWindow.onToggleAutoHide = { [weak self] in self?.toggleAutoHide() }
        controlWindow.onToggleLogin = { [weak self] enabled in self?.setLaunchAtLogin(enabled) }
        controlWindow.onToggleOverlay = { [weak self] idx in self?.toggleOverlayByIndex(idx) }
        controlWindow.onChangeOpacity = { [weak self] idx, val in self?.setOverlayOpacity(idx, val) }
        controlWindow.onChangeZoom = { [weak self] idx, val in self?.setOverlayZoom(idx, val) }
        controlWindow.onRemoveOverlay = { [weak self] idx in self?.removeOverlay(idx) }
        controlWindow.onAddOverlay = { [weak self] ov in self?.addOverlay(ov) }
        controlWindow.onOpenCactbotSettings = { [weak self] in self?.openCactbotSettings() }
        controlWindow.onChangeRaidbossMode = { [weak self] mode in self?.setRaidbossMode(mode) }
        controlWindow.onToggleNativeDPS = { [weak self] on in self?.setNativeDPSEnabled(on) }
        controlWindow.onToggleDPSAutoHide = { [weak self] on in self?.setDPSAutoHideOutOfCombat(on) }
        controlWindow.onToggleDPSShowHPS = { [weak self] on in self?.setDPSShowHPS(on) }
        controlWindow.onResetDPS = { [weak self] in self?.resetDPSEncounter() }
        controlWindow.onToggleBossCastbar = { [weak self] on in self?.setBossCastbarEnabled(on) }
        controlWindow.onToggleRaidSuite = { [weak self] on in self?.setRaidSuiteEnabled(on) }
        controlWindow.onToggleStanceWatchdog = { [weak self] on in self?.setStanceWatchdogEnabled(on) }
        controlWindow.onOpenPullRecap = { [weak self] in self?.openPullRecapWindow(initialTab: 0) }
        controlWindow.onToggleRotationCoach = { [weak self] on in self?.setRotationCoachEnabled(on) }
        controlWindow.onStartOpenerDrill = { [weak self] job in self?.startOpenerDrill(forJob: job) }
        controlWindow.onStopOpenerDrill = { [weak self] in self?.nativeEngine.rotationCoach.stopOpenerDrill() }
        controlWindow.onOpenRotationReport = { [weak self] in self?.openPullRecapWindow(initialTab: 1) }
        controlWindow.onOpenCraftingCoach = { [weak self] in self?.openCraftingCoachWindow() }
        controlWindow.onReplayTestFight = { [weak self] in self?.runReplayTestFight() }
        controlWindow.onRebuildIR = { [weak self] in self?.rebuildIRFromDisk() }
        controlWindow.onWindowVisibilityChanged = { [weak self] visible in
            guard let self else { return }
            self.proxyManager.setStatsPollingFast(visible)
            if self.config.controlPanelVisible != visible {
                self.config.controlPanelVisible = visible
                self.config.save()
            }
        }
        controlWindow.onToggleNativeTTS = { [weak self] on in self?.setNativeTTS(on) }
        controlWindow.onToggleNativeChimes = { [weak self] on in self?.setNativeChimes(on) }
        controlWindow.onSelectVoice = { [weak self] id in self?.setTTSVoice(id) }
        controlWindow.onTestVoice = { [weak self] in
            self?.soundManager.play(level: .alert)
            self?.ttsManager.testVoice()
        }
        controlWindow.onPickStaticDir = { [weak self] in self?.pickStaticCactbotDir() }
        controlWindow.onClearStaticDir = { [weak self] in self?.clearStaticCactbotDir() }
        controlWindow.onReloadAll = { [weak self] in self?.reloadAll() }
        controlWindow.onOpenConfig = { [weak self] in self?.openConfig() }
        controlWindow.onQuit = { [weak self] in self?.quitApp() }
        syncControlWindow()
    }

    private func syncControlWindow() {
        let roleTag = nativeEngine.primaryPlayerJob != "ADV" ? " · \(nativeEngine.primaryPlayerJob)" : ""
        let zLabel = nativeEngine.activeZoneName.isEmpty
            ? (roleTag.isEmpty ? "" : String(roleTag.dropFirst(3)))
            : "\(nativeEngine.activeZoneName) [\(nativeEngine.activeZoneMode)]\(roleTag)"
        controlWindow.sync(
            config: config,
            isLocked: isLocked,
            loadedZones: nativeEngine.loadedZoneCount,
            activeZoneLabel: zLabel
        )
    }

    private func handleNativeEngineEvent(_ event: NativeHudEvent) {
        let mode = config.resolvedRaidbossMode
        guard mode != "webview" || isReplayingTest else { return }

        let speakDirectly = isReplayingTest || mode == "native" || nativeEngine.activeZoneMode == "native"
        nativeHudController.handleEvent(
            event,
            speak: speakDirectly ? { [weak self] txt in self?.ttsManager.speak(txt) } : nil,
            playChime: speakDirectly ? { [weak self] lvl in self?.soundManager.play(level: lvl) } : nil
        )

        if case .zone = event {
            syncControlWindow()
            updateVisibilityForActiveApp(NSWorkspace.shared.frontmostApplication)
        }
    }

    private func resolveCompilerScriptURL() -> URL? {
        let fm = FileManager.default
        var candidates: [URL] = [
            Bundle.main.bundleURL.appendingPathComponent("Contents/Resources/compile_cactbot_ir.py"),
        ]
        if let repo = ProcessInfo.processInfo.environment["AETHER_GLASS_REPO"], !repo.isEmpty {
            candidates.append(
                URL(fileURLWithPath: repo).appendingPathComponent("scripts/compile_cactbot_ir.py")
            )
        }
        return candidates.first { fm.fileExists(atPath: $0.path) }
    }

    /// Checks if any `.js`/`.txt` file in IINACT's `cactbot_user/raidboss/` is newer than
    /// `~/.config/aether-glass/ir/index.json` and triggers a background IR recompile if needed.
    private func autoSyncUserTriggersIfNeeded() {
        let fm = FileManager.default
        let userDir = FileManager.default.homeDirectoryForCurrentUser
            .appendingPathComponent("Library/Application Support/XIV on Mac/pluginConfigs/IINACT/cactbot_user/raidboss")
        let idxURL = AppConfig.configDirectory.appendingPathComponent("ir/index.json")
        guard let idxAttrs = try? fm.attributesOfItem(atPath: idxURL.path),
              let idxDate = idxAttrs[.modificationDate] as? Date,
              let files = try? fm.contentsOfDirectory(at: userDir, includingPropertiesForKeys: [.contentModificationDateKey])
        else {
            return
        }
        let hasNewer = files.contains { url in
            let ext = url.pathExtension.lowercased()
            guard ext == "js" || ext == "txt" else { return false }
            let mdate = (try? url.resourceValues(forKeys: [.contentModificationDateKey]))?.contentModificationDate
            return (mdate ?? .distantPast) > idxDate
        }
        if hasNewer {
            NSLog("AetherGlass: detected newer cactbot_user triggers; auto-rebuilding IR in background.")
            rebuildIRFromDisk()
        }
    }

    private func rebuildIRFromDisk() {
        guard let scriptURL = resolveCompilerScriptURL() else {
            NSLog("AetherGlass: compile_cactbot_ir.py not found")
            return
        }
        let splitOut = AppConfig.configDirectory.appendingPathComponent("ir", isDirectory: true).path
        DispatchQueue.global(qos: .utility).async { [weak self] in
            let proc = Process()
            proc.executableURL = URL(fileURLWithPath: "/usr/bin/python3")
            proc.arguments = [scriptURL.path, "--split-dir", splitOut]
            proc.standardOutput = FileHandle.nullDevice
            proc.standardError = FileHandle.standardError
            do {
                try proc.run()
                proc.waitUntilExit()
                if proc.terminationStatus == 0 {
                    Task { @MainActor [weak self] in
                        guard let self else { return }
                        self.nativeEngine.indexSplitIRDir(at: URL(fileURLWithPath: splitOut, isDirectory: true))
                        self.syncControlWindow()
                        self.soundManager.play(level: .info)
                        NSLog("AetherGlass: IR rebuilt (%d zones)", self.nativeEngine.loadedZoneCount)
                    }
                }
            } catch {
                NSLog("AetherGlass: IR rebuild failed: %@", error.localizedDescription)
            }
        }
    }

    private func setRaidbossMode(_ mode: String) {
        config.raidbossMode = mode
        config.save()
        rebuildOverlays()
        updateVisibilityForActiveApp(NSWorkspace.shared.frontmostApplication)
    }

    private func setNativeDPSEnabled(_ enabled: Bool) {
        config.nativeDPSEnabled = enabled
        config.save()
        rebuildOverlays()
        updateVisibilityForActiveApp(NSWorkspace.shared.frontmostApplication)
    }

    private func setDPSAutoHideOutOfCombat(_ enabled: Bool) {
        config.dpsAutoHideOutOfCombat = enabled
        config.save()
        nativeDpsController.setDisplayOptions(
            autoHideOutOfCombat: enabled,
            showHPS: config.resolvedDPSShowHPS
        )
    }

    private func setDPSShowHPS(_ enabled: Bool) {
        config.dpsShowHPS = enabled
        config.save()
        nativeDpsController.setDisplayOptions(
            autoHideOutOfCombat: config.resolvedDPSAutoHideOutOfCombat,
            showHPS: enabled
        )
    }

    @objc private func resetDPSEncounter() {
        proxyManager.requestEndEncounter()
        nativeDpsController.resetEncounter()
    }

    private func setBossCastbarEnabled(_ enabled: Bool) {
        config.bossCastbarEnabled = enabled
        config.save()
        nativeEngine.combatSuite.bossCastbarEnabled = enabled
        if !enabled { nativeHudController.updateBossCast(nil) }
    }

    private func setRaidSuiteEnabled(_ enabled: Bool) {
        config.raidSuiteEnabled = enabled
        config.save()
        nativeEngine.combatSuite.raidSuiteEnabled = enabled
        updateVisibilityForActiveApp(NSWorkspace.shared.frontmostApplication)
    }

    private func setStanceWatchdogEnabled(_ enabled: Bool) {
        config.stanceWatchdogEnabled = enabled
        config.save()
        nativeEngine.combatSuite.stanceWatchdogEnabled = enabled
    }

    private func setRotationCoachEnabled(_ enabled: Bool) {
        config.rotationCoachEnabled = enabled
        config.save()
        nativeEngine.rotationCoach.enabled = enabled
        proxyManager.syncTrackSelf(enabled: enabled, playerId: nil)
        updateVisibilityForActiveApp(NSWorkspace.shared.frontmostApplication)
    }

    private func startOpenerDrill(forJob job: String?) {
        if !config.resolvedRotationCoachEnabled {
            setRotationCoachEnabled(true)
            syncControlWindow()
        }
        _ = nativeEngine.rotationCoach.startOpenerDrill(forJob: job)
        updateVisibilityForActiveApp(NSWorkspace.shared.frontmostApplication)
    }

    @objc private func openPullRecapMenuAction() {
        openPullRecapWindow(initialTab: 0)
    }

    @objc private func openRotationReportMenuAction() {
        openPullRecapWindow(initialTab: 1)
    }

    @objc private func openCraftingCoachMenuAction() {
        openCraftingCoachWindow()
    }

    private func openCraftingCoachWindow() {
        if craftingCoachController == nil {
            craftingCoachController = NativeCraftingCoachWindowController(
                proxyPort: config.proxyPort,
                config: config,
                onStatsChanged: { [weak self] lvl, craft, ctrl, cp, manip, spec in
                    guard let self else { return }
                    if self.config.crafterLevel != lvl
                        || self.config.crafterCraftsmanship != craft
                        || self.config.crafterControl != ctrl
                        || self.config.crafterCP != cp
                        || self.config.crafterManipulation != manip
                        || self.config.crafterSpecialist != spec
                    {
                        self.config.crafterLevel = lvl
                        self.config.crafterCraftsmanship = craft
                        self.config.crafterControl = ctrl
                        self.config.crafterCP = cp
                        self.config.crafterManipulation = manip
                        self.config.crafterSpecialist = spec
                        self.config.save()
                    }
                }
            )
        }
        craftingCoachController?.updateProxyPort(config.proxyPort)
        craftingCoachController?.showWindowAndRefresh()
    }

    private func openPullRecapWindow(initialTab: Int = 0) {
        if pullRecapController == nil {
            let ctrl = PullRecapWindowController()
            ctrl.onClearHistory = { [weak self] in
                guard let self else { return }
                self.nativeEngine.combatSuite.clearHistory()
                self.nativeEngine.rotationCoach.clearHistory()
                ctrl.refresh(deaths: [], oopsy: [], rotationReports: [])
            }
            pullRecapController = ctrl
        }
        pullRecapController?.selectTab(initialTab)
        pullRecapController?.refresh(
            deaths: nativeEngine.combatSuite.deathRecaps,
            oopsy: Array(nativeEngine.combatSuite.oopsyByPlayer.values),
            rotationReports: nativeEngine.rotationCoach.allReportsIncludingLive()
        )
        NSApp.activate(ignoringOtherApps: true)
        pullRecapController?.showWindow(nil)
        pullRecapController?.window?.makeKeyAndOrderFront(nil)
    }

    /// Replays a real Dawntrail *the Clyteum* (Zone 1345) Eye of the Scorpion boss sequence
    /// through NativeEngine -> Native HUD + Raid Suite + Rotation Coach (PCT Opener Drill preview).
    private func runReplayTestFight() {
        replayTasks.forEach { $0.cancel() }
        replayTasks.removeAll()
        isReplayingTest = true
        nativeHudController.show()
        if config.resolvedRaidSuiteEnabled {
            raidSuiteController.show()
        }
        if config.resolvedRotationCoachEnabled {
            rotationCoachController.setUserVisible(true)
            rotationCoachController.setAutoHidden(false)
            _ = nativeEngine.rotationCoach.startOpenerDrill(forJob: "PCT")
        }

        let script: [(Double, String)] = [
            (0.0, "01|2026-12-19T13:15:10Z|541|the Clyteum|h"),
            (0.1, "02|2026-12-19T13:15:10Z|1048311F|Test Player|h"),
            (0.15, "03|2026-12-19T13:15:10Z|1048311F|Test Player|2A|64|0|0|0|0|100000|100000"),
            (0.2, "260|2026-12-19T13:15:10Z|1|1|1|1"),
            (0.3, "41|2026-12-19T13:15:14Z|80030068|7DC|02|1583|0F|h"),
            (0.5, "21|2026-12-19T13:15:14Z|1048311F|Test Player|8780|Rainbow Drip|40001438|Eye of the Scorpion|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|100000|100000"),
            (0.9, "21|2026-12-19T13:15:16Z|1048311E|Test Tank|1D6F|Reprisal|40001438|Eye of the Scorpion|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|100000|100000"),
            (1.2, "20|2026-12-19T13:15:19Z|40001438|Eye of the Scorpion|BF00|Eyes on Me|40001438|Eye of the Scorpion|4.7|-615.0|575.0|0.0|0.0"),
            (2.0, "21|2026-12-19T13:15:17Z|1048311F|Test Player|875A|Fire in Red|40001438|Eye of the Scorpion|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|100000|100000"),
            (2.4, "26|2026-12-19T13:15:21Z|38E|Doom|10.0|40001438|Eye of the Scorpion|10483121|Test DPS|00"),
            (2.8, "21|2026-12-19T13:15:18Z|1048311F|Test Player|876E|Pom Muse|40001438|Eye of the Scorpion|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|100000|100000"),
            (3.4, "20|2026-12-19T13:15:23Z|40001438|Eye of the Scorpion|C3FF|Petrifying Beam|40001438|Eye of the Scorpion|4.0|-615.0|555.0|0.0|0.0"),
            (3.7, "21|2026-12-19T13:15:19Z|1048311F|Test Player|8772|Striking Muse|1048311F|Test Player|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|100000|100000"),
            (4.5, "21|2026-12-19T13:15:20Z|1048311F|Test Player|8769|Wing Motif|1048311F|Test Player|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|100000|100000"),
            (4.8, "20|2026-12-19T13:15:24Z|10483122|Test Healer|7D|Raise|10483121|Test DPS|6.0|0|0|0|0"),
            (5.3, "21|2026-12-19T13:15:21Z|1048311F|Test Player|8773|Starry Muse|1048311F|Test Player|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|100000|100000"),
            (5.8, "20|2026-12-19T13:15:25Z|40001438|Eye of the Scorpion|BEFD|Motion Scanner|40001438|Eye of the Scorpion|4.0|-615.0|575.0|0.0|0.0"),
            (6.1, "21|2026-12-19T13:15:22Z|1048311F|Test Player|877B|Subtractive Palette|1048311F|Test Player|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|100000|100000"),
            (7.1, "21|2026-12-19T13:15:23Z|1048311F|Test Player|8776|Hammer Stamp|40001438|Eye of the Scorpion|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|100000|100000"),
            (7.8, "26|2026-12-19T13:15:28Z|1447|Motion Tracker|4.0|E0000000||1048311F|Test Player|00"),
            (10.2, "20|2026-12-19T13:15:32Z|40001438|Eye of the Scorpion|BF05|Penetrator Missile|1048311F|Test Player|5.0|-615.0|575.0|0.0|0.0"),
            (12.6, "20|2026-12-19T13:15:36Z|40001438|Eye of the Scorpion|BF03|Anti-personnel Missile|1048311F|Test Player|5.0|-615.0|575.0|0.0|0.0"),
            (15.5, "260|2026-12-19T13:15:41Z|0|0|0|0"),
            (16.0, "33|2026-12-19T13:15:42Z|80030068|4000000F|00|00|00|00"),
        ]

        let baseNow = Date().timeIntervalSince1970
        for (offset, line) in script {
            let work = DispatchWorkItem { [weak self] in
                Task { @MainActor [weak self] in
                    guard let self else { return }
                    self.nativeEngine.processRawLine(line, nowSecs: baseNow + offset)
                    if offset >= 16.0 {
                        self.isReplayingTest = false
                        self.updateVisibilityForActiveApp(NSWorkspace.shared.frontmostApplication)
                    }
                }
            }
            replayTasks.append(work)
            DispatchQueue.main.asyncAfter(deadline: .now() + offset, execute: work)
        }
    }

    private static func makeCrystalMenuBarIcon() -> NSImage {
        let img = NSImage(size: NSSize(width: 18, height: 18), flipped: true) { _ in
            NSColor.black.setFill()
            // Center Aetheryte crystal
            let main = NSBezierPath()
            main.move(to: NSPoint(x: 9.0, y: 1.5))
            main.line(to: NSPoint(x: 13.0, y: 8.2))
            main.line(to: NSPoint(x: 9.0, y: 16.5))
            main.line(to: NSPoint(x: 5.0, y: 8.2))
            main.close()
            main.fill()
            // Left floating shard
            let left = NSBezierPath()
            left.move(to: NSPoint(x: 2.8, y: 6.0))
            left.line(to: NSPoint(x: 4.3, y: 8.8))
            left.line(to: NSPoint(x: 2.8, y: 11.6))
            left.line(to: NSPoint(x: 1.3, y: 8.8))
            left.close()
            left.fill()
            // Right floating shard
            let right = NSBezierPath()
            right.move(to: NSPoint(x: 15.2, y: 6.0))
            right.line(to: NSPoint(x: 16.7, y: 8.8))
            right.line(to: NSPoint(x: 15.2, y: 11.6))
            right.line(to: NSPoint(x: 13.7, y: 8.8))
            right.close()
            right.fill()
            return true
        }
        img.isTemplate = true
        img.accessibilityDescription = "AetherGlass"
        return img
    }

    private func setupMenuBar() {
        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
        if let button = statusItem.button {
            button.image = Self.makeCrystalMenuBarIcon()
            button.toolTip = "AetherGlass"
        }
        rebuildMenuBarMenu()
    }

    private func rebuildMenuBarMenu() {
        let menu = NSMenu()
        statusLineItem = NSMenuItem(title: "IINACT: Connecting...", action: nil, keyEquivalent: "")
        statusLineItem.isEnabled = false
        menu.addItem(statusLineItem)

        let showPanelItem = NSMenuItem(title: "Show Control Panel...", action: #selector(showControlPanel), keyEquivalent: "")
        showPanelItem.target = self
        menu.addItem(showPanelItem)

        let cactbotCfgItem = NSMenuItem(title: "Cactbot Settings...", action: #selector(openCactbotSettings), keyEquivalent: "")
        cactbotCfgItem.target = self
        menu.addItem(cactbotCfgItem)

        let recapItem = NSMenuItem(title: "Death Recap & Oopsy Lite...", action: #selector(openPullRecapMenuAction), keyEquivalent: "")
        recapItem.target = self
        menu.addItem(recapItem)

        let coachReportItem = NSMenuItem(title: "Rotation Coach Report Card...", action: #selector(openRotationReportMenuAction), keyEquivalent: "")
        coachReportItem.target = self
        menu.addItem(coachReportItem)

        let craftItem = NSMenuItem(title: "Crafting Planner & Macro Generator...", action: #selector(openCraftingCoachMenuAction), keyEquivalent: "")
        craftItem.target = self
        menu.addItem(craftItem)
        menu.addItem(.separator())

        lockToggleItem = NSMenuItem(
            title: isLocked ? "Unlock Overlays (⌃⌥⌘L)" : "Lock Overlays (⌃⌥⌘L)",
            action: #selector(toggleLock),
            keyEquivalent: "l"
        )
        lockToggleItem.target = self
        menu.addItem(lockToggleItem)

        autoHideItem = NSMenuItem(title: "Auto-Hide When FFXIV Inactive", action: #selector(toggleAutoHide), keyEquivalent: "")
        autoHideItem.target = self
        autoHideItem.state = config.autoHideWhenInactive ? .on : .off
        menu.addItem(autoHideItem)

        menu.addItem(.separator())

        overlayMenuItems.removeAll()
        for (index, overlay) in config.overlays.enumerated() {
            let item = NSMenuItem(title: overlay.name, action: #selector(toggleOverlay(_:)), keyEquivalent: "")
            item.tag = index
            item.state = overlay.enabled ? .on : .off
            item.target = self
            menu.addItem(item)
            overlayMenuItems.append(item)
        }

        menu.addItem(.separator())

        let reloadItem = NSMenuItem(title: "Reload All Overlays", action: #selector(reloadAll), keyEquivalent: "r")
        reloadItem.target = self
        menu.addItem(reloadItem)

        let configItem = NSMenuItem(title: "Open Config (config.json)", action: #selector(openConfig), keyEquivalent: ",")
        configItem.target = self
        menu.addItem(configItem)

        menu.addItem(.separator())

        let quitItem = NSMenuItem(title: "Quit AetherGlass", action: #selector(quitApp), keyEquivalent: "q")
        quitItem.target = self
        menu.addItem(quitItem)

        statusItem.menu = menu
    }

    private func rebuildOverlays() {
        for controller in controllers.values {
            controller.hide()
        }
        controllers.removeAll()

        let mode = config.resolvedRaidbossMode
        let useNativeDPS = config.resolvedNativeDPSEnabled
        var hasRaidbossWebView = false

        for (idx, overlayCfg) in config.overlays.enumerated() where overlayCfg.enabled {
            let isRaidbossOverlay = overlayCfg.id == "cactbot-raidboss" || overlayCfg.url.contains("raidboss.html")
            let isDPSOverlay = overlayCfg.id == "kagerou-dps" || overlayCfg.url.contains("kagerou") || overlayCfg.url.contains("horizoverlay")
            if mode == "native" && isRaidbossOverlay {
                continue
            }
            if useNativeDPS && isDPSOverlay {
                continue
            }
            if isRaidbossOverlay {
                hasRaidbossWebView = true
            }
            let ctrl = OverlayWindowController(
                config: overlayCfg,
                proxyPort: config.proxyPort,
                staticCactbotDir: config.staticCactbotDir,
                nativeTTSEnabled: config.resolvedNativeTTS,
                onWebTTS: { [weak self] text in
                    self?.ttsManager.speak(text)
                }
            )
            ctrl.setLocked(isLocked)
            ctrl.onFrameChanged = { [weak self] frame in
                guard let self else { return }
                guard idx < self.config.overlays.count else { return }
                self.config.overlays[idx].x = frame.origin.x
                self.config.overlays[idx].y = frame.origin.y
                self.config.overlays[idx].width = frame.size.width
                self.config.overlays[idx].height = frame.size.height
                self.config.save()
            }
            controllers[overlayCfg.id] = ctrl
            ctrl.show()
        }

        // Keep direct WS tap active whenever:
        //  (a) running external Rust aether-proxy with Native HUD or Native DPS enabled, OR
        //  (b) running Native HUD without a Raidboss WKWebView, OR
        //  (c) Native DPS Meter is enabled (needs CombatData subscription).
        let needsDirectTap =
            (proxyManager.isUsingExternalRustProxy && (mode != "webview" || useNativeDPS))
            || (mode != "webview" && !hasRaidbossWebView)
            || useNativeDPS
        proxyManager.setDirectEngineTapEnabled(needsDirectTap)
        nativeHudController.setLocked(isLocked)
        nativeHudController.setOpacity(config.resolvedHudOpacity)
        nativeDpsController.setLocked(isLocked)
        nativeDpsController.setOpacity(config.resolvedDPSOpacity)
        raidSuiteController.setLocked(isLocked)
        raidSuiteController.setOpacity(config.resolvedRaidSuiteOpacity)
        rotationCoachController.setLocked(isLocked)
        rotationCoachController.setOpacity(config.resolvedRotationCoachOpacity)
        nativeDpsController.setDisplayOptions(
            autoHideOutOfCombat: config.resolvedDPSAutoHideOutOfCombat,
            showHPS: config.resolvedDPSShowHPS
        )
        syncControlWindow()
        rebuildMenuBarMenu()
    }

    private func updateStatusText(_ stats: ProxyStats?) {
        controlWindow.updateStats(stats, config: config, usingRustProxy: proxyManager.isUsingExternalRustProxy)
        guard let stats else {
            statusLineItem.title = "Proxy: Starting on :\(config.proxyPort)..."
            return
        }
        if stats.upstream_reachable {
            if stats.total_log_lines > 0 {
                statusLineItem.title = String(
                    format: "IINACT: Connected (%d) · Filtered %.1f%% (%llu dropped)",
                    stats.active_clients,
                    stats.drop_ratio_pct,
                    stats.dropped_log_lines
                )
            } else {
                statusLineItem.title = "IINACT: Connected · Overlays: \(stats.active_clients)"
            }
        } else {
            statusLineItem.title = "IINACT: Waiting for \(config.upstreamWS)"
        }
    }

    private func observeActiveApp() {
        let nc = NSWorkspace.shared.notificationCenter
        for name in [
            NSWorkspace.didActivateApplicationNotification,
            NSWorkspace.activeSpaceDidChangeNotification,
            NSWorkspace.didHideApplicationNotification,
            NSWorkspace.didUnhideApplicationNotification,
        ] {
            nc.addObserver(self, selector: #selector(workspaceVisibilityTrigger(_:)), name: name, object: nil)
        }
        visibilityTimer = Timer.scheduledTimer(withTimeInterval: 2.5, repeats: true) { [weak self] _ in
            Task { @MainActor [weak self] in
                guard let self, self.config.autoHideWhenInactive, self.isLocked else { return }
                self.updateVisibilityForActiveApp(NSWorkspace.shared.frontmostApplication)
            }
        }
    }

    @objc private func workspaceVisibilityTrigger(_ note: Notification) {
        let app = (note.userInfo?[NSWorkspace.applicationUserInfoKey] as? NSRunningApplication)
            ?? NSWorkspace.shared.frontmostApplication
        updateVisibilityForActiveApp(app)
    }

    private func isGameVisibleOnCurrentSpace() -> Bool {
        let options: CGWindowListOption = [.optionOnScreenOnly, .excludeDesktopElements]
        guard let list = CGWindowListCopyWindowInfo(options, kCGNullWindowID) as? [[String: Any]] else {
            return false
        }

        var occluders: [CGRect] = []
        for w in list {
            let layer = (w[kCGWindowLayer as String] as? Int) ?? -1
            guard layer == 0 else { continue }
            guard let owner = w[kCGWindowOwnerName as String] as? String,
                  let b = w[kCGWindowBounds as String] as? [String: Any],
                  let x = b["X"] as? Double,
                  let y = b["Y"] as? Double,
                  let width = b["Width"] as? Double,
                  let height = b["Height"] as? Double
            else {
                continue
            }
            let rect = CGRect(x: x, y: y, width: width, height: height)
            let isGameOwner = config.gameAppHints.contains { owner.localizedCaseInsensitiveContains($0) }
            if isGameOwner {
                guard width >= 640 && height >= 360 else { continue }
                let gameArea = width * height
                for occ in occluders {
                    let inter = rect.intersection(occ)
                    if !inter.isNull && (inter.width * inter.height) / gameArea >= 0.35 {
                        return false
                    }
                }
                return true
            } else if !owner.localizedCaseInsensitiveContains("AetherGlass") && width >= 200 && height >= 150 {
                occluders.append(rect)
            }
        }
        return false
    }

    private func updateVisibilityForActiveApp(_ app: NSRunningApplication?) {
        let shouldShow: Bool
        if !config.autoHideWhenInactive || !isLocked || isReplayingTest {
            shouldShow = true
        } else {
            let name = app?.localizedName ?? ""
            let bundle = app?.bundleIdentifier ?? ""
            let isGameFront = config.gameAppHints.contains { hint in
                name.localizedCaseInsensitiveContains(hint) || bundle.localizedCaseInsensitiveContains(hint)
            }
            shouldShow = isGameFront || isGameVisibleOnCurrentSpace()
        }

        let mode = config.resolvedRaidbossMode
        let showNativeHud = shouldShow && (mode != "webview" || isReplayingTest)
        if showNativeHud {
            nativeHudController.show()
        } else {
            nativeHudController.hide()
        }

        if shouldShow && config.resolvedNativeDPSEnabled {
            nativeDpsController.show()
        } else {
            nativeDpsController.hide()
        }

        if shouldShow && (config.resolvedRaidSuiteEnabled || isReplayingTest) {
            raidSuiteController.show()
        } else {
            raidSuiteController.hide()
        }

        let showCoach = config.resolvedRotationCoachEnabled || isReplayingTest
        rotationCoachController.setUserVisible(showCoach)
        rotationCoachController.setAutoHidden(!shouldShow)

        for (id, ctrl) in controllers {
            let isRaidboss = id == "cactbot-raidboss"
            // In hybrid mode, if the active zone is pure-native, hide duplicate WKWebView raidboss!
            if shouldShow && !(mode == "hybrid" && isRaidboss && nativeEngine.activeZoneMode == "native") {
                ctrl.show()
            } else {
                ctrl.hide()
            }
        }
    }

    @objc private func showControlPanel() {
        controlWindow.showAndFocus()
    }

    @objc private func openCactbotSettings() {
        if cactbotConfigWindow == nil {
            cactbotConfigWindow = CactbotConfigWindowController()
        }
        cactbotConfigWindow?.open(proxyPort: config.proxyPort, staticCactbotDir: config.staticCactbotDir)
    }

    @objc private func toggleLock() {
        isLocked.toggle()
        lockToggleItem.title = isLocked ? "Unlock Overlays (⌃⌥⌘L)" : "Lock Overlays (⌃⌥⌘L)"
        controllers.values.forEach { $0.setLocked(isLocked) }
        nativeHudController.setLocked(isLocked)
        nativeDpsController.setLocked(isLocked)
        raidSuiteController.setLocked(isLocked)
        rotationCoachController.setLocked(isLocked)
        syncControlWindow()
        updateVisibilityForActiveApp(NSWorkspace.shared.frontmostApplication)
    }

    @objc private func toggleAutoHide() {
        config.autoHideWhenInactive.toggle()
        config.save()
        autoHideItem.state = config.autoHideWhenInactive ? .on : .off
        syncControlWindow()
        updateVisibilityForActiveApp(NSWorkspace.shared.frontmostApplication)
    }

    private func setLaunchAtLogin(_ enabled: Bool) {
        do {
            if enabled {
                try SMAppService.mainApp.register()
            } else {
                try SMAppService.mainApp.unregister()
            }
        } catch {
            NSLog("AetherGlass: Launch at Login update failed: %@", error.localizedDescription)
        }
        syncControlWindow()
    }

    @objc private func toggleOverlay(_ sender: NSMenuItem) {
        toggleOverlayByIndex(sender.tag)
    }

    private func toggleOverlayByIndex(_ idx: Int) {
        guard idx >= 0 && idx < config.overlays.count else { return }
        config.overlays[idx].enabled.toggle()
        config.save()
        rebuildOverlays()
        updateVisibilityForActiveApp(NSWorkspace.shared.frontmostApplication)
    }

    private func setOverlayOpacity(_ idx: Int, _ val: Double) {
        guard idx >= 0 && idx < config.overlays.count else { return }
        config.overlays[idx].opacity = val
        config.save()
        let id = config.overlays[idx].id
        controllers[id]?.setOpacity(val)
    }

    private func setOverlayZoom(_ idx: Int, _ val: Double) {
        guard idx >= 0 && idx < config.overlays.count else { return }
        config.overlays[idx].zoom = val
        config.save()
        let id = config.overlays[idx].id
        controllers[id]?.setZoom(val)
    }

    private func removeOverlay(_ idx: Int) {
        guard idx >= 0 && idx < config.overlays.count else { return }
        config.overlays.remove(at: idx)
        config.save()
        rebuildOverlays()
        updateVisibilityForActiveApp(NSWorkspace.shared.frontmostApplication)
    }

    private func addOverlay(_ ov: OverlayConfig) {
        config.overlays.append(ov)
        config.save()
        rebuildOverlays()
        updateVisibilityForActiveApp(NSWorkspace.shared.frontmostApplication)
    }

    private func setNativeTTS(_ enabled: Bool) {
        config.nativeTTS = enabled
        config.save()
        ttsManager.configure(from: config)
        proxyManager.updateConfig(config)
        controllers.values.forEach { $0.setNativeTTSEnabled(enabled) }
    }

    private func setNativeChimes(_ enabled: Bool) {
        config.nativeChimes = enabled
        config.save()
        soundManager.configure(from: config)
        if enabled {
            soundManager.play(level: .info)
        }
    }

    private func setTTSVoice(_ voiceId: String?) {
        config.ttsVoice = voiceId
        config.save()
        ttsManager.configure(from: config)
    }

    private func pickStaticCactbotDir() {
        let panel = NSOpenPanel()
        panel.canChooseFiles = false
        panel.canChooseDirectories = true
        panel.allowsMultipleSelection = false
        panel.prompt = "Select cactbot/dist Folder"
        if panel.runModal() == .OK, let url = panel.url {
            config.staticCactbotDir = url.path
            config.save()
            proxyManager.updateConfig(config)
            rebuildOverlays()
            updateVisibilityForActiveApp(NSWorkspace.shared.frontmostApplication)
        }
    }

    private func clearStaticCactbotDir() {
        config.staticCactbotDir = nil
        config.save()
        proxyManager.updateConfig(config)
        rebuildOverlays()
        updateVisibilityForActiveApp(NSWorkspace.shared.frontmostApplication)
    }

    @objc private func reloadAll() {
        config = AppConfig.load()
        ttsManager.configure(from: config)
        soundManager.configure(from: config)
        proxyManager.updateConfig(config)
        rebuildOverlays()
        updateVisibilityForActiveApp(NSWorkspace.shared.frontmostApplication)
    }

    @objc private func openConfig() {
        NSWorkspace.shared.open(AppConfig.configFileURL)
    }

    @objc private func quitApp() {
        NSApplication.shared.terminate(nil)
    }
}

MainActor.assumeIsolated {
    let app = NSApplication.shared
    app.setActivationPolicy(.accessory)
    let delegate = AppDelegate()
    app.delegate = delegate
    app.run()
}
