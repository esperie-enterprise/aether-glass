import AppKit
import QuartzCore

// MARK: - Native Raid Suite Floating Overlay (Priority 2: Mits/2-Min Buffs + Priority 4: Esuna/Rez Triage)

private final class SuiteDragHandleView: NSView {
    private let label = NSTextField(labelWithString: "  AetherGlass Raid Suite (Mits · 2m Buffs · Esuna/Rez) — Drag to Move")

    override init(frame frameRect: NSRect) {
        super.init(frame: frameRect)
        wantsLayer = true
        layer?.backgroundColor = NSColor(calibratedRed: 0.08, green: 0.16, blue: 0.28, alpha: 0.92).cgColor

        label.font = NSFont.systemFont(ofSize: 10.5, weight: .semibold)
        label.textColor = NSColor(calibratedRed: 0.55, green: 0.92, blue: 1.0, alpha: 1.0)
        label.translatesAutoresizingMaskIntoConstraints = false
        addSubview(label)

        NSLayoutConstraint.activate([
            label.leadingAnchor.constraint(equalTo: leadingAnchor, constant: 6),
            label.trailingAnchor.constraint(equalTo: trailingAnchor, constant: -6),
            label.centerYAnchor.constraint(equalTo: centerYAnchor),
        ])
    }

    required init?(coder: NSCoder) { fatalError() }

    override func mouseDown(with event: NSEvent) {
        window?.performDrag(with: event)
    }
}

private final class SuitePassThroughView: NSView {
    override func hitTest(_ point: NSPoint) -> NSView? { nil }
}

private final class SuitePillRowView: NSView {
    private let badge = NSTextField(labelWithString: "")
    private let titleLabel = NSTextField(labelWithString: "")
    private let timerLabel = NSTextField(labelWithString: "")

    init(tag: String, title: String, timer: String, bg: NSColor, border: NSColor, timerColor: NSColor) {
        super.init(frame: .zero)
        wantsLayer = true
        layer?.cornerRadius = 6
        layer?.backgroundColor = bg.cgColor
        layer?.borderColor = border.cgColor
        layer?.borderWidth = 1.0

        badge.stringValue = " \(tag) "
        badge.font = NSFont.systemFont(ofSize: 9.5, weight: .heavy)
        badge.textColor = .white
        badge.wantsLayer = true
        badge.layer?.cornerRadius = 3.5
        badge.layer?.backgroundColor = border.withAlphaComponent(0.75).cgColor
        badge.translatesAutoresizingMaskIntoConstraints = false
        addSubview(badge)

        titleLabel.stringValue = title
        titleLabel.font = NSFont.systemFont(ofSize: 11.5, weight: .semibold)
        titleLabel.textColor = .white
        titleLabel.lineBreakMode = .byTruncatingTail
        titleLabel.translatesAutoresizingMaskIntoConstraints = false
        addSubview(titleLabel)

        timerLabel.stringValue = timer
        timerLabel.font = NSFont.monospacedDigitSystemFont(ofSize: 11.5, weight: .bold)
        timerLabel.textColor = timerColor
        timerLabel.alignment = .right
        timerLabel.translatesAutoresizingMaskIntoConstraints = false
        addSubview(timerLabel)

        NSLayoutConstraint.activate([
            heightAnchor.constraint(equalToConstant: 23),
            badge.leadingAnchor.constraint(equalTo: leadingAnchor, constant: 6),
            badge.centerYAnchor.constraint(equalTo: centerYAnchor),
            titleLabel.leadingAnchor.constraint(equalTo: badge.trailingAnchor, constant: 6),
            titleLabel.trailingAnchor.constraint(lessThanOrEqualTo: timerLabel.leadingAnchor, constant: -6),
            titleLabel.centerYAnchor.constraint(equalTo: centerYAnchor),
            timerLabel.trailingAnchor.constraint(equalTo: trailingAnchor, constant: -8),
            timerLabel.centerYAnchor.constraint(equalTo: centerYAnchor),
        ])
    }

    required init?(coder: NSCoder) { fatalError() }
}

/// Click-through, zero-CEF floating native HUD displaying:
/// - Active Esuna cleansable debuffs & Live Rez-in-progress triage (parkable beside Party List)
/// - Live 2-Minute Raid Buff sync timers (Active glow / CD countdown)
/// - Live Party Mitigation timers (Active glow / CD countdown)
/// Automatically sleeps its refresh timer when idle -> 0.0% idle CPU.
@MainActor
final class NativeRaidSuiteWindowController: NSObject, NSWindowDelegate {
    let panel: NSPanel
    private let dragHandle = SuiteDragHandleView(frame: .zero)
    private let borderLayerView = SuitePassThroughView(frame: .zero)
    private let contentStack = NSStackView()

    private var lastSnapshot = RaidSuiteSnapshot(raidBuffs: [], partyMits: [], deadPlayers: [], activeRaises: [], esunaDebuffs: [])
    private var refreshTimer: Timer?
    private var isLocked: Bool = true
    private var isVisibleEnabled: Bool = true

    var onFrameChanged: ((NSRect) -> Void)?

    init(frame: NSRect, opacity: Double) {
        self.panel = NSPanel(
            contentRect: frame,
            styleMask: [.borderless, .nonactivatingPanel, .resizable],
            backing: .buffered,
            defer: false
        )
        super.init()

        panel.isFloatingPanel = true
        panel.level = .screenSaver
        panel.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary, .ignoresCycle]
        panel.isOpaque = false
        panel.backgroundColor = .clear
        panel.hasShadow = false
        panel.hidesOnDeactivate = false
        panel.alphaValue = CGFloat(min(max(opacity, 0.2), 1.0))
        panel.minSize = NSSize(width: 240, height: 140)
        panel.delegate = self

        let root = NSView(frame: NSRect(origin: .zero, size: frame.size))
        root.wantsLayer = true
        root.layer?.backgroundColor = NSColor.clear.cgColor
        panel.contentView = root

        dragHandle.translatesAutoresizingMaskIntoConstraints = false
        root.addSubview(dragHandle)

        contentStack.orientation = .vertical
        contentStack.alignment = .leading
        contentStack.spacing = 4
        contentStack.translatesAutoresizingMaskIntoConstraints = false
        root.addSubview(contentStack)

        borderLayerView.wantsLayer = true
        borderLayerView.layer?.borderColor = NSColor(calibratedRed: 0.25, green: 0.90, blue: 0.65, alpha: 0.85).cgColor
        borderLayerView.layer?.borderWidth = 2.0
        borderLayerView.layer?.cornerRadius = 8.0
        borderLayerView.translatesAutoresizingMaskIntoConstraints = false
        root.addSubview(borderLayerView)

        NSLayoutConstraint.activate([
            dragHandle.topAnchor.constraint(equalTo: root.topAnchor),
            dragHandle.leadingAnchor.constraint(equalTo: root.leadingAnchor),
            dragHandle.trailingAnchor.constraint(equalTo: root.trailingAnchor),
            dragHandle.heightAnchor.constraint(equalToConstant: 22),

            contentStack.topAnchor.constraint(equalTo: dragHandle.bottomAnchor, constant: 6),
            contentStack.leadingAnchor.constraint(equalTo: root.leadingAnchor, constant: 8),
            contentStack.trailingAnchor.constraint(equalTo: root.trailingAnchor, constant: -8),

            borderLayerView.topAnchor.constraint(equalTo: root.topAnchor),
            borderLayerView.bottomAnchor.constraint(equalTo: root.bottomAnchor),
            borderLayerView.leadingAnchor.constraint(equalTo: root.leadingAnchor),
            borderLayerView.trailingAnchor.constraint(equalTo: root.trailingAnchor),
        ])

        setLocked(true)
    }

    func update(snapshot: RaidSuiteSnapshot) {
        lastSnapshot = snapshot
        rebuildUI()
        syncTimer()
    }

    func setLocked(_ locked: Bool) {
        isLocked = locked
        panel.ignoresMouseEvents = locked
        dragHandle.isHidden = locked
        borderLayerView.isHidden = locked
        panel.contentView?.layer?.backgroundColor = locked
            ? NSColor.clear.cgColor
            : NSColor(calibratedRed: 0.04, green: 0.08, blue: 0.12, alpha: 0.34).cgColor
        rebuildUI()
        syncTimer()
    }

    func setOpacity(_ opacity: Double) {
        panel.alphaValue = CGFloat(min(max(opacity, 0.2), 1.0))
    }

    func show() {
        isVisibleEnabled = true
        panel.orderFrontRegardless()
        syncTimer()
    }

    func hide() {
        isVisibleEnabled = false
        refreshTimer?.invalidate()
        refreshTimer = nil
        panel.orderOut(nil)
    }

    func stop() {
        hide()
    }

    private func hasActiveItems(now: Date) -> Bool {
        !lastSnapshot.esunaDebuffs.filter({ $0.expiresAt > now }).isEmpty
            || !lastSnapshot.activeRaises.filter({ $0.expiresAt > now }).isEmpty
            || !lastSnapshot.deadPlayers.isEmpty
            || !lastSnapshot.raidBuffs.filter({ $0.readyAt > now }).isEmpty
            || !lastSnapshot.partyMits.filter({ $0.readyAt > now }).isEmpty
    }

    private func syncTimer() {
        let now = Date()
        let needsTick = isVisibleEnabled && (hasActiveItems(now: now) || !isLocked)
        if needsTick && refreshTimer == nil {
            let t = Timer.scheduledTimer(withTimeInterval: 0.25, repeats: true) { [weak self] _ in
                Task { @MainActor [weak self] in
                    self?.rebuildUI()
                    self?.syncTimer()
                }
            }
            t.tolerance = 0.05
            refreshTimer = t
        } else if !needsTick && refreshTimer != nil {
            refreshTimer?.invalidate()
            refreshTimer = nil
        }
    }

    private func addRow(_ row: NSView) {
        row.translatesAutoresizingMaskIntoConstraints = false
        contentStack.addArrangedSubview(row)
        row.widthAnchor.constraint(equalTo: contentStack.widthAnchor).isActive = true
    }

    private func addSectionHeader(_ title: String) {
        let lbl = NSTextField(labelWithString: title)
        lbl.font = NSFont.systemFont(ofSize: 9.5, weight: .bold)
        lbl.textColor = NSColor(calibratedRed: 0.65, green: 0.82, blue: 0.96, alpha: 0.88)
        addRow(lbl)
    }

    private func rebuildUI() {
        for v in contentStack.arrangedSubviews {
            contentStack.removeArrangedSubview(v)
            v.removeFromSuperview()
        }

        let now = Date()
        let esunas = lastSnapshot.esunaDebuffs.filter { $0.expiresAt > now }
        let raises = lastSnapshot.activeRaises.filter { $0.expiresAt > now }
        let dead = lastSnapshot.deadPlayers
        let buffs = lastSnapshot.raidBuffs.filter { $0.readyAt > now }
        let mits = lastSnapshot.partyMits.filter { $0.readyAt > now }

        if esunas.isEmpty && raises.isEmpty && dead.isEmpty && buffs.isEmpty && mits.isEmpty {
            if !isLocked {
                addSectionHeader("ESUNA & REZ TRIAGE (PREVIEW)")
                addRow(SuitePillRowView(
                    tag: "ESUNA",
                    title: "Player A. · Doom",
                    timer: "6.4s",
                    bg: NSColor(calibratedRed: 0.55, green: 0.10, blue: 0.35, alpha: 0.88),
                    border: NSColor(calibratedRed: 1.0, green: 0.40, blue: 0.75, alpha: 0.92),
                    timerColor: .white
                ))
                addRow(SuitePillRowView(
                    tag: "REZ",
                    title: "Healer B. → Tank C.",
                    timer: "3.2s",
                    bg: NSColor(calibratedRed: 0.12, green: 0.34, blue: 0.54, alpha: 0.88),
                    border: NSColor(calibratedRed: 0.45, green: 0.85, blue: 1.0, alpha: 0.92),
                    timerColor: NSColor(calibratedRed: 0.78, green: 0.96, blue: 1.0, alpha: 1.0)
                ))
                addSectionHeader("2-MIN BUFFS & PARTY MITS (PREVIEW)")
                addRow(SuitePillRowView(
                    tag: "2M",
                    title: "StarryMuse (PCT)",
                    timer: "ACTIVE 14.2s",
                    bg: NSColor(calibratedRed: 0.08, green: 0.38, blue: 0.26, alpha: 0.88),
                    border: NSColor(calibratedRed: 0.28, green: 0.92, blue: 0.62, alpha: 0.92),
                    timerColor: NSColor(calibratedRed: 0.62, green: 1.0, blue: 0.80, alpha: 1.0)
                ))
                addRow(SuitePillRowView(
                    tag: "MIT",
                    title: "Reprisal · Tank C.",
                    timer: "CD 42s",
                    bg: NSColor(calibratedRed: 0.10, green: 0.14, blue: 0.22, alpha: 0.80),
                    border: NSColor(calibratedRed: 0.42, green: 0.54, blue: 0.70, alpha: 0.70),
                    timerColor: NSColor(calibratedRed: 0.85, green: 0.88, blue: 0.95, alpha: 0.90)
                ))
            }
            return
        }

        // 1. Esuna & Rez Triage (always highest priority on top!)
        if !esunas.isEmpty || !raises.isEmpty || !dead.isEmpty {
            addSectionHeader("ESUNA & REZ TRIAGE")
            for e in esunas.prefix(4) {
                let rem = max(0.0, e.expiresAt.timeIntervalSince(now))
                let isDoom = e.debuffName.lowercased().contains("doom") || e.debuffName.lowercased().contains("throttle")
                addRow(SuitePillRowView(
                    tag: "ESUNA",
                    title: "\(e.targetName) · \(e.debuffName)",
                    timer: String(format: "%.1fs", rem),
                    bg: isDoom
                        ? NSColor(calibratedRed: 0.66, green: 0.08, blue: 0.16, alpha: 0.92)
                        : NSColor(calibratedRed: 0.48, green: 0.14, blue: 0.42, alpha: 0.88),
                    border: isDoom
                        ? NSColor(calibratedRed: 1.0, green: 0.36, blue: 0.36, alpha: 0.95)
                        : NSColor(calibratedRed: 0.95, green: 0.48, blue: 0.85, alpha: 0.90),
                    timerColor: .white
                ))
            }
            let beingRaised = Set(raises.map { $0.targetName })
            for r in raises.prefix(3) {
                let rem = max(0.0, r.expiresAt.timeIntervalSince(now))
                addRow(SuitePillRowView(
                    tag: "RAISING",
                    title: "\(r.casterName) → \(r.targetName)",
                    timer: String(format: "%.1fs", rem),
                    bg: NSColor(calibratedRed: 0.10, green: 0.36, blue: 0.56, alpha: 0.90),
                    border: NSColor(calibratedRed: 0.40, green: 0.85, blue: 1.0, alpha: 0.92),
                    timerColor: NSColor(calibratedRed: 0.80, green: 0.96, blue: 1.0, alpha: 1.0)
                ))
            }
            for dName in dead where !beingRaised.contains(dName) {
                addRow(SuitePillRowView(
                    tag: "DEAD",
                    title: "\(dName) — Needs Raise",
                    timer: "KO",
                    bg: NSColor(calibratedRed: 0.52, green: 0.10, blue: 0.10, alpha: 0.88),
                    border: NSColor(calibratedRed: 0.96, green: 0.38, blue: 0.38, alpha: 0.90),
                    timerColor: NSColor(calibratedRed: 1.0, green: 0.75, blue: 0.75, alpha: 1.0)
                ))
            }
        }

        // 2. 2-Minute Raid Buff Sync
        if !buffs.isEmpty {
            addSectionHeader("2-MIN RAID BUFFS")
            for b in buffs.prefix(6) {
                let isActive = b.expiresAt > now
                let timeStr = isActive
                    ? String(format: "UP %.1fs", b.expiresAt.timeIntervalSince(now))
                    : String(format: "CD %ds", Int(ceil(b.readyAt.timeIntervalSince(now))))
                addRow(SuitePillRowView(
                    tag: b.spec.job,
                    title: "\(b.spec.shortName) · \(b.casterName)",
                    timer: timeStr,
                    bg: isActive
                        ? NSColor(calibratedRed: 0.08, green: 0.40, blue: 0.28, alpha: 0.90)
                        : NSColor(calibratedRed: 0.09, green: 0.12, blue: 0.20, alpha: 0.78),
                    border: isActive
                        ? NSColor(calibratedRed: 0.30, green: 0.95, blue: 0.65, alpha: 0.95)
                        : NSColor(calibratedRed: 0.35, green: 0.45, blue: 0.62, alpha: 0.60),
                    timerColor: isActive
                        ? NSColor(calibratedRed: 0.68, green: 1.0, blue: 0.84, alpha: 1.0)
                        : NSColor(calibratedRed: 0.78, green: 0.84, blue: 0.92, alpha: 0.88)
                ))
            }
        }

        // 3. Party Mitigations
        if !mits.isEmpty {
            addSectionHeader("PARTY MITIGATIONS")
            for m in mits.prefix(8) {
                let isActive = m.expiresAt > now
                let timeStr = isActive
                    ? String(format: "UP %.1fs", m.expiresAt.timeIntervalSince(now))
                    : String(format: "CD %ds", Int(ceil(m.readyAt.timeIntervalSince(now))))
                addRow(SuitePillRowView(
                    tag: m.spec.job,
                    title: "\(m.spec.shortName) · \(m.casterName)",
                    timer: timeStr,
                    bg: isActive
                        ? NSColor(calibratedRed: 0.10, green: 0.30, blue: 0.56, alpha: 0.90)
                        : NSColor(calibratedRed: 0.09, green: 0.12, blue: 0.18, alpha: 0.76),
                    border: isActive
                        ? NSColor(calibratedRed: 0.42, green: 0.78, blue: 1.0, alpha: 0.95)
                        : NSColor(calibratedRed: 0.34, green: 0.42, blue: 0.56, alpha: 0.55),
                    timerColor: isActive
                        ? NSColor(calibratedRed: 0.75, green: 0.93, blue: 1.0, alpha: 1.0)
                        : NSColor(calibratedRed: 0.76, green: 0.82, blue: 0.90, alpha: 0.85)
                ))
            }
        }
    }

    func windowDidMove(_ notification: Notification) { onFrameChanged?(panel.frame) }
    func windowDidResize(_ notification: Notification) { onFrameChanged?(panel.frame) }
}

// MARK: - Priority 3 & Rotation Coach: Pull Recap ("What-If Mit" + Oopsy Lite + XIVAnalysis Lite) Window

@MainActor
final class PullRecapWindowController: NSWindowController {
    private let tabControl = NSSegmentedControl(labels: ["Death Recap & Oopsy Lite", "Rotation Coach (XIVAnalysis Lite)"], trackingMode: .selectOne, target: nil, action: nil)
    private let textView = NSTextView()
    private var cachedDeaths: [DeathRecapEntry] = []
    private var cachedOopsy: [PlayerOopsyStats] = []
    private var cachedReports: [PullRotationReport] = []
    var onClearHistory: (() -> Void)?

    init() {
        let win = NSWindow(
            contentRect: NSRect(x: 240, y: 200, width: 660, height: 540),
            styleMask: [.titled, .closable, .resizable, .miniaturizable],
            backing: .buffered,
            defer: false
        )
        win.title = "AetherGlass — Pull Recap & Rotation Coach"
        win.isReleasedWhenClosed = false
        win.appearance = NSAppearance(named: .darkAqua)
        super.init(window: win)
        buildUI()
    }

    required init?(coder: NSCoder) { fatalError() }

    private func buildUI() {
        guard let content = window?.contentView else { return }

        tabControl.selectedSegment = 0
        tabControl.target = self
        tabControl.action = #selector(handleTabChange)
        tabControl.translatesAutoresizingMaskIntoConstraints = false
        content.addSubview(tabControl)

        let clearBtn = NSButton(title: "Clear Session History", target: self, action: #selector(handleClear))
        clearBtn.bezelStyle = .rounded
        clearBtn.translatesAutoresizingMaskIntoConstraints = false
        content.addSubview(clearBtn)

        let scroll = NSScrollView()
        scroll.hasVerticalScroller = true
        scroll.borderType = .bezelBorder
        scroll.translatesAutoresizingMaskIntoConstraints = false
        content.addSubview(scroll)

        textView.isEditable = false
        textView.isSelectable = true
        textView.font = NSFont.monospacedSystemFont(ofSize: 11.5, weight: .regular)
        textView.backgroundColor = NSColor(calibratedRed: 0.08, green: 0.10, blue: 0.14, alpha: 1.0)
        textView.textColor = .white
        textView.textContainerInset = NSSize(width: 10, height: 10)
        textView.autoresizingMask = [.width]
        scroll.documentView = textView

        NSLayoutConstraint.activate([
            tabControl.topAnchor.constraint(equalTo: content.topAnchor, constant: 12),
            tabControl.leadingAnchor.constraint(equalTo: content.leadingAnchor, constant: 14),
            clearBtn.centerYAnchor.constraint(equalTo: tabControl.centerYAnchor),
            clearBtn.trailingAnchor.constraint(equalTo: content.trailingAnchor, constant: -14),

            scroll.topAnchor.constraint(equalTo: tabControl.bottomAnchor, constant: 10),
            scroll.leadingAnchor.constraint(equalTo: content.leadingAnchor, constant: 14),
            scroll.trailingAnchor.constraint(equalTo: content.trailingAnchor, constant: -14),
            scroll.bottomAnchor.constraint(equalTo: content.bottomAnchor, constant: -14),
        ])
    }

    func selectTab(_ index: Int) {
        tabControl.selectedSegment = max(0, min(1, index))
        renderCurrentTab()
    }

    @objc private func handleTabChange() {
        renderCurrentTab()
    }

    @objc private func handleClear() {
        onClearHistory?()
    }

    func refresh(deaths: [DeathRecapEntry], oopsy: [PlayerOopsyStats], rotationReports: [PullRotationReport] = []) {
        cachedDeaths = deaths
        cachedOopsy = oopsy
        cachedReports = rotationReports
        renderCurrentTab()
    }

    private func renderCurrentTab() {
        if tabControl.selectedSegment == 1 {
            renderRotationReports()
        } else {
            renderDeathsAndOopsy()
        }
    }

    private func renderDeathsAndOopsy() {
        let df = DateFormatter()
        df.dateFormat = "HH:mm:ss"

        var out = ""
        out += "═══════════════════════════════════════════════════════════════\n"
        out += "  OOPSY LITE — AVOIDABLE MISTAKES & INTERRUPTS\n"
        out += "═══════════════════════════════════════════════════════════════\n"
        if cachedOopsy.isEmpty {
            out += "  No avoidable Vuln Ups, Damage Downs, Deaths, or Interrupts yet.\n"
        } else {
            let sorted = cachedOopsy.sorted {
                ($0.deaths * 10 + $0.vulnUps + $0.damageDowns) > ($1.deaths * 10 + $1.vulnUps + $1.damageDowns)
            }
            out += "  " + "Player".padding(toLength: 20, withPad: " ", startingAt: 0) + "  Deaths   Vulns   DmgDn     Int\n"
            out += "  ----------------------------------------------------\n"
            for p in sorted {
                let paddedName = String(p.playerName.prefix(20)).padding(toLength: 20, withPad: " ", startingAt: 0)
                out += String(format: "  %@  %6d  %6d  %6d  %6d\n", paddedName as NSString, p.deaths, p.vulnUps, p.damageDowns, p.interrupts)
            }
        }

        out += "\n═══════════════════════════════════════════════════════════════\n"
        out += "  DEATH RECAP & 'WHAT-IF MITIGATION' ANALYSIS\n"
        out += "═══════════════════════════════════════════════════════════════\n"
        if cachedDeaths.isEmpty {
            out += "  No deaths recorded this session.\n"
        } else {
            for (idx, d) in cachedDeaths.enumerated() {
                out += "\n#\(idx + 1) [\(df.string(from: d.timestamp))]  \(d.victimName)\n"
                out += "  Fatal Hit : \(d.fatalAbility) (\(d.fatalSource)) — \(CombatSuiteTracker.formatHP(d.fatalDamage)) [\(d.damageType.rawValue)]\n"
                if d.hpBefore > 0 {
                    out += "  HP Before : \(CombatSuiteTracker.formatHP(d.hpBefore)) / \(CombatSuiteTracker.formatHP(d.maxHP))  (Overkill: \(CombatSuiteTracker.formatHP(d.overkill)))\n"
                }
                let activeStr = d.activeMits.isEmpty ? "NONE" : d.activeMits.joined(separator: ", ")
                let missingStr = d.missingRoleMits.isEmpty ? "None" : d.missingRoleMits.joined(separator: ", ")
                out += "  Active Mit: \(activeStr)\n"
                out += "  Missing   : \(missingStr)\n"
                out += "  >>> \(d.whatIfVerdict)\n"
                if d.recentHits.count > 1 {
                    out += "  Last 15s Hits:\n"
                    for h in d.recentHits {
                        out += "    • [\(df.string(from: h.timestamp))] \(h.abilityName) (\(h.sourceName)): -\(CombatSuiteTracker.formatHP(h.damage)) [\(h.damageType.rawValue)]\n"
                    }
                }
            }
        }
        textView.string = out
    }

    private func renderRotationReports() {
        let df = DateFormatter()
        df.dateFormat = "HH:mm:ss"

        var out = ""
        out += "═══════════════════════════════════════════════════════════════\n"
        out += "  ROTATION COACH — LOCAL 'XIVANALYSIS LITE' REPORT CARD\n"
        out += "═══════════════════════════════════════════════════════════════\n"
        if cachedReports.isEmpty {
            out += "\n  No pull or striking dummy reports yet.\n"
            out += "  Start hitting a striking dummy or pull a boss with Rotation Coach\n"
            out += "  enabled (or click 'Replay Test Fight' in the Control Panel).\n"
        } else {
            for (idx, r) in cachedReports.enumerated() {
                let mins = Int(r.durationSeconds) / 60
                let secs = Int(r.durationSeconds) % 60
                out += "\n#\(idx + 1) [\(df.string(from: r.timestamp))]  [\(r.job)] \(r.zoneName)  (\(mins)m \(secs)s)  —  GRADE: \(r.grade)\n"
                out += "  -------------------------------------------------------------\n"
                out += String(format: "  ABC GCD Uptime : %5.1f%%  (%d GCDs, %.1fs dead time)\n", r.gcdUptimePct, r.gcdCount, r.deadGCDSeconds)
                out += String(format: "  oGCD Weaving   : %d clip(s)  (worst: +%.2fs)\n", r.weaveClipCount, r.worstClipSeconds)
                if r.burstTotalMajorCDs > 0 {
                    let syncPct = Double(r.burstAlignedCount) / Double(r.burstTotalMajorCDs) * 100.0
                    out += String(format: "  2-Min Sync     : %d / %d major CDs inside raid buffs (%.0f%%)\n", r.burstAlignedCount, r.burstTotalMajorCDs, syncPct)
                }
                if r.brokenCombos > 0 || r.expiredProcs > 0 {
                    out += "  Combo / Procs  : \(r.brokenCombos) broken combo(s), \(r.expiredProcs) expired proc(s)\n"
                }
                if let drill = r.openerDrillSummary {
                    out += "  Opener Drill   : \(drill)\n"
                }

                if !r.cooldownRows.isEmpty {
                    out += "\n  Cooldown Efficiency:\n"
                    out += "    " + "Skill".padding(toLength: 18, withPad: " ", startingAt: 0) + "  Uses    Avg Drift   Total Drift\n"
                    for c in r.cooldownRows {
                        let padded = String(c.name.prefix(18)).padding(toLength: 18, withPad: " ", startingAt: 0)
                        let usesStr = "\(c.uses)/\(c.possibleUses)".padding(toLength: 7, withPad: " ", startingAt: 0)
                        out += String(format: "    %@  %@  +%5.1fs      +%5.1fs\n", padded as NSString, usesStr as NSString, c.avgDriftSeconds, c.totalDriftSeconds)
                    }
                }

                if !r.dotRows.isEmpty {
                    out += "\n  DoT / Self-Buff Uptime:\n"
                    for d in r.dotRows {
                        let padded = String(d.name.prefix(20)).padding(toLength: 20, withPad: " ", startingAt: 0)
                        out += String(format: "    %@  %5.1f%%  (dropped %.1fs, %d early clips)\n", padded as NSString, d.uptimePct, d.droppedSeconds, d.earlyClips)
                    }
                }

                out += "\n  TOP FIXES FOR NEXT PULL:\n"
                for (fIdx, fix) in r.topFixes.enumerated() {
                    out += "    \(fIdx + 1). \(fix)\n"
                }
            }
        }
        textView.string = out
    }
}
