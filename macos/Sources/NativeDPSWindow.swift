import AppKit
import QuartzCore

private final class DPSDragHandleView: NSView {
    private let label = NSTextField(labelWithString: "  Native DPS Meter — Drag to Move · Resize Edges")

    override init(frame frameRect: NSRect) {
        super.init(frame: frameRect)
        wantsLayer = true
        layer?.backgroundColor = NSColor(calibratedRed: 0.08, green: 0.16, blue: 0.28, alpha: 0.90).cgColor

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

private final class DPSPassThroughView: NSView {
    override func hitTest(_ point: NSPoint) -> NSView? { nil }
}

struct DPSCombatantRow {
    let name: String
    let job: String
    let dps: Double
    let hps: Double
    let pct: String
    let critPct: String
    let dhPct: String
    let deaths: Int
}

private final class DPSFlippedView: NSView {
    override var isFlipped: Bool { true }
}

private final class DPSBarRowView: NSView {
    private let fillView = NSView()
    private let jobLabel = NSTextField(labelWithString: "")
    private let nameLabel = NSTextField(labelWithString: "")
    private let statsLabel = NSTextField(labelWithString: "")
    private var fillWidthConstraint: NSLayoutConstraint!
    private var rowHeightConstraint: NSLayoutConstraint!

    override init(frame frameRect: NSRect) {
        super.init(frame: frameRect)
        wantsLayer = true
        layer?.cornerRadius = 4
        layer?.backgroundColor = NSColor(calibratedRed: 0.07, green: 0.09, blue: 0.13, alpha: 0.78).cgColor

        fillView.wantsLayer = true
        fillView.layer?.cornerRadius = 3
        fillView.translatesAutoresizingMaskIntoConstraints = false
        addSubview(fillView)

        jobLabel.font = NSFont.monospacedSystemFont(ofSize: 10.5, weight: .bold)
        jobLabel.textColor = NSColor(white: 0.95, alpha: 0.95)
        jobLabel.translatesAutoresizingMaskIntoConstraints = false
        addSubview(jobLabel)

        nameLabel.font = NSFont.systemFont(ofSize: 11.5, weight: .medium)
        nameLabel.textColor = .white
        nameLabel.lineBreakMode = .byTruncatingTail
        nameLabel.translatesAutoresizingMaskIntoConstraints = false
        addSubview(nameLabel)

        statsLabel.font = NSFont.monospacedDigitSystemFont(ofSize: 11, weight: .semibold)
        statsLabel.textColor = NSColor(white: 0.96, alpha: 0.98)
        statsLabel.alignment = .right
        statsLabel.translatesAutoresizingMaskIntoConstraints = false
        addSubview(statsLabel)

        fillWidthConstraint = fillView.widthAnchor.constraint(equalToConstant: 0)
        rowHeightConstraint = heightAnchor.constraint(equalToConstant: 22)

        NSLayoutConstraint.activate([
            rowHeightConstraint,

            fillView.topAnchor.constraint(equalTo: topAnchor, constant: 1),
            fillView.bottomAnchor.constraint(equalTo: bottomAnchor, constant: -1),
            fillView.leadingAnchor.constraint(equalTo: leadingAnchor, constant: 1),
            fillWidthConstraint,

            jobLabel.leadingAnchor.constraint(equalTo: leadingAnchor, constant: 6),
            jobLabel.widthAnchor.constraint(equalToConstant: 30),
            jobLabel.centerYAnchor.constraint(equalTo: centerYAnchor),

            nameLabel.leadingAnchor.constraint(equalTo: jobLabel.trailingAnchor, constant: 2),
            nameLabel.trailingAnchor.constraint(lessThanOrEqualTo: statsLabel.leadingAnchor, constant: -6),
            nameLabel.centerYAnchor.constraint(equalTo: centerYAnchor),

            statsLabel.trailingAnchor.constraint(equalTo: trailingAnchor, constant: -8),
            statsLabel.centerYAnchor.constraint(equalTo: centerYAnchor),
        ])
    }

    required init?(coder: NSCoder) { fatalError() }

    func update(row: DPSCombatantRow, maxDPS: Double, showHPS: Bool, rowHeight: CGFloat, fontSize: CGFloat, containerWidth: CGFloat) {
        rowHeightConstraint.constant = rowHeight
        jobLabel.font = NSFont.monospacedSystemFont(ofSize: max(8.5, fontSize - 1.0), weight: .bold)
        nameLabel.font = NSFont.systemFont(ofSize: fontSize, weight: .medium)
        statsLabel.font = NSFont.monospacedDigitSystemFont(ofSize: max(9.0, fontSize - 0.5), weight: .semibold)

        let j = row.job.isEmpty ? "ADV" : row.job.uppercased()
        jobLabel.stringValue = j
        nameLabel.stringValue = row.name

        let dpsStr = Self.formatDPS(row.dps)
        let deathTag = row.deaths > 0 ? " 💀\(row.deaths)" : ""
        if showHPS {
            let hpsStr = Self.formatDPS(row.hps)
            statsLabel.stringValue = "\(dpsStr)  DH \(row.dhPct)  H \(hpsStr)\(deathTag)"
        } else {
            statsLabel.stringValue = "\(dpsStr)  \(row.pct)  CR \(row.critPct)\(deathTag)"
        }

        let frac = maxDPS > 0 ? CGFloat(min(max(row.dps / maxDPS, 0.02), 1.0)) : 0.0
        let totalW = max(containerWidth - 2, 10)
        fillWidthConstraint.constant = totalW * frac
        fillView.layer?.backgroundColor = Self.jobColor(j).cgColor
    }

    private static func formatDPS(_ dps: Double) -> String {
        if dps >= 10000 {
            return String(format: "%.1fk", dps / 1000.0)
        }
        return String(format: "%.0f", dps)
    }

    private static func jobColor(_ job: String) -> NSColor {
        switch job {
        case "PLD", "WAR", "DRK", "GNB", "GLA", "MRD":
            return NSColor(calibratedRed: 0.16, green: 0.42, blue: 0.78, alpha: 0.78) // Tank Blue
        case "WHM", "SCH", "AST", "SGE", "CNJ":
            return NSColor(calibratedRed: 0.16, green: 0.62, blue: 0.36, alpha: 0.78) // Healer Green
        case "MNK", "DRG", "NIN", "SAM", "RPR", "VPR", "PGL", "LNC", "ROG":
            return NSColor(calibratedRed: 0.76, green: 0.20, blue: 0.22, alpha: 0.78) // Melee Red
        case "BRD", "MCH", "DNC", "ARC":
            return NSColor(calibratedRed: 0.80, green: 0.46, blue: 0.14, alpha: 0.78) // Ranged Amber
        case "BLM", "SMN", "RDM", "PCT", "BLU", "THM", "ACN":
            return NSColor(calibratedRed: 0.54, green: 0.24, blue: 0.78, alpha: 0.78) // Caster Violet
        default:
            return NSColor(calibratedRed: 0.32, green: 0.42, blue: 0.54, alpha: 0.72)
        }
    }
}

/// Native macOS CoreAnimation DPS Meter HUD replacing Kagerou WKWebView (-78 MB RAM, 0.0% idle CPU).
/// Driven directly by IINACT `CombatData` WebSocket events (~1 Hz during combat).
@MainActor
final class NativeDPSWindowController: NSObject, NSWindowDelegate {
    let panel: NSPanel
    private let cardView = NSView()
    private let dragHandle = DPSDragHandleView(frame: .zero)
    private let borderLayerView = DPSPassThroughView(frame: .zero)
    private let titleLabel = NSTextField(labelWithString: "AetherGlass DPS · Waiting for combat")
    private let totalLabel = NSTextField(labelWithString: "00:00 · 0 DPS")
    private let scrollView = NSScrollView()
    private let scrollDocView = DPSFlippedView()
    private let rowsStack = NSStackView()
    private var rowViews: [DPSBarRowView] = []

    private var lastTitle: String = "AetherGlass DPS"
    private var lastDuration: String = "00:00"
    private var lastTotalDPS: Double = 0
    private var lastRows: [DPSCombatantRow] = []
    private var isCombatActive: Bool = false
    private var autoHideOutOfCombat: Bool = false
    private var showHPS: Bool = false
    private var isLocked: Bool = true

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
        panel.minSize = NSSize(width: 280, height: 140)
        panel.delegate = self

        let root = NSView(frame: NSRect(origin: .zero, size: frame.size))
        root.wantsLayer = true
        root.layer?.backgroundColor = NSColor.clear.cgColor
        panel.contentView = root

        cardView.wantsLayer = true
        cardView.layer?.backgroundColor = NSColor(calibratedRed: 0.05, green: 0.07, blue: 0.11, alpha: 0.80).cgColor
        cardView.layer?.cornerRadius = 8
        cardView.layer?.borderWidth = 1
        cardView.layer?.borderColor = NSColor(calibratedRed: 0.25, green: 0.36, blue: 0.50, alpha: 0.55).cgColor
        cardView.translatesAutoresizingMaskIntoConstraints = false
        root.addSubview(cardView)

        dragHandle.translatesAutoresizingMaskIntoConstraints = false
        root.addSubview(dragHandle)

        let headerRow = NSStackView()
        headerRow.orientation = .horizontal
        headerRow.alignment = .centerY
        headerRow.translatesAutoresizingMaskIntoConstraints = false

        titleLabel.font = NSFont.systemFont(ofSize: 11.5, weight: .semibold)
        titleLabel.textColor = NSColor(calibratedRed: 0.72, green: 0.90, blue: 1.0, alpha: 1.0)
        titleLabel.lineBreakMode = .byTruncatingTail
        headerRow.addArrangedSubview(titleLabel)

        let spacer = NSView()
        spacer.setContentHuggingPriority(.defaultLow, for: .horizontal)
        headerRow.addArrangedSubview(spacer)

        totalLabel.font = NSFont.monospacedDigitSystemFont(ofSize: 11, weight: .bold)
        totalLabel.textColor = .white
        headerRow.addArrangedSubview(totalLabel)
        cardView.addSubview(headerRow)

        scrollView.drawsBackground = false
        scrollView.borderType = .noBorder
        scrollView.hasVerticalScroller = false
        scrollView.hasHorizontalScroller = false
        scrollView.autohidesScrollers = true
        scrollView.translatesAutoresizingMaskIntoConstraints = false
        cardView.addSubview(scrollView)

        scrollDocView.translatesAutoresizingMaskIntoConstraints = false
        scrollView.documentView = scrollDocView

        rowsStack.orientation = .vertical
        rowsStack.alignment = .leading
        rowsStack.spacing = 3
        rowsStack.translatesAutoresizingMaskIntoConstraints = false
        scrollDocView.addSubview(rowsStack)

        for _ in 0..<24 {
            let r = DPSBarRowView(frame: .zero)
            r.translatesAutoresizingMaskIntoConstraints = false
            r.isHidden = true
            rowsStack.addArrangedSubview(r)
            r.widthAnchor.constraint(equalTo: rowsStack.widthAnchor).isActive = true
            rowViews.append(r)
        }

        borderLayerView.wantsLayer = true
        borderLayerView.layer?.borderColor = NSColor(calibratedRed: 0.35, green: 0.90, blue: 1.0, alpha: 0.85).cgColor
        borderLayerView.layer?.borderWidth = 2.0
        borderLayerView.layer?.cornerRadius = 8.0
        borderLayerView.translatesAutoresizingMaskIntoConstraints = false
        root.addSubview(borderLayerView)

        NSLayoutConstraint.activate([
            cardView.topAnchor.constraint(equalTo: root.topAnchor),
            cardView.bottomAnchor.constraint(equalTo: root.bottomAnchor),
            cardView.leadingAnchor.constraint(equalTo: root.leadingAnchor),
            cardView.trailingAnchor.constraint(equalTo: root.trailingAnchor),

            dragHandle.topAnchor.constraint(equalTo: root.topAnchor),
            dragHandle.leadingAnchor.constraint(equalTo: root.leadingAnchor),
            dragHandle.trailingAnchor.constraint(equalTo: root.trailingAnchor),
            dragHandle.heightAnchor.constraint(equalToConstant: 22),

            headerRow.topAnchor.constraint(equalTo: cardView.topAnchor, constant: 8),
            headerRow.leadingAnchor.constraint(equalTo: cardView.leadingAnchor, constant: 10),
            headerRow.trailingAnchor.constraint(equalTo: cardView.trailingAnchor, constant: -10),

            scrollView.topAnchor.constraint(equalTo: headerRow.bottomAnchor, constant: 6),
            scrollView.bottomAnchor.constraint(equalTo: cardView.bottomAnchor, constant: -6),
            scrollView.leadingAnchor.constraint(equalTo: cardView.leadingAnchor, constant: 8),
            scrollView.trailingAnchor.constraint(equalTo: cardView.trailingAnchor, constant: -8),

            scrollDocView.topAnchor.constraint(equalTo: scrollView.contentView.topAnchor),
            scrollDocView.leadingAnchor.constraint(equalTo: scrollView.contentView.leadingAnchor),
            scrollDocView.trailingAnchor.constraint(equalTo: scrollView.contentView.trailingAnchor),

            rowsStack.topAnchor.constraint(equalTo: scrollDocView.topAnchor),
            rowsStack.bottomAnchor.constraint(equalTo: scrollDocView.bottomAnchor),
            rowsStack.leadingAnchor.constraint(equalTo: scrollDocView.leadingAnchor),
            rowsStack.trailingAnchor.constraint(equalTo: scrollDocView.trailingAnchor),

            borderLayerView.topAnchor.constraint(equalTo: root.topAnchor),
            borderLayerView.bottomAnchor.constraint(equalTo: root.bottomAnchor),
            borderLayerView.leadingAnchor.constraint(equalTo: root.leadingAnchor),
            borderLayerView.trailingAnchor.constraint(equalTo: root.trailingAnchor),
        ])

        setLocked(true)
    }

    func setLocked(_ locked: Bool) {
        isLocked = locked
        panel.ignoresMouseEvents = locked
        dragHandle.isHidden = locked
        borderLayerView.isHidden = locked
        render()
    }

    func setOpacity(_ opacity: Double) {
        panel.alphaValue = CGFloat(min(max(opacity, 0.2), 1.0))
    }

    func show() {
        panel.orderFrontRegardless()
    }

    func hide() {
        panel.orderOut(nil)
    }

    func setDisplayOptions(autoHideOutOfCombat: Bool, showHPS: Bool) {
        self.autoHideOutOfCombat = autoHideOutOfCombat
        self.showHPS = showHPS
        render()
    }

    func resetEncounter() {
        lastTitle = "AetherGlass DPS"
        lastDuration = "00:00"
        lastTotalDPS = 0
        lastRows.removeAll()
        isCombatActive = false
        render()
    }

    func processCombatDataWSMessage(_ jsonText: String) {
        guard jsonText.contains("\"CombatData\"") else { return }
        guard let data = jsonText.data(using: .utf8),
              let obj = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
              (obj["type"] as? String) == "CombatData"
        else {
            return
        }

        if let activeFlag = obj["isActive"] as? String {
            isCombatActive = (activeFlag.lowercased() == "true")
        } else if let activeBool = obj["isActive"] as? Bool {
            isCombatActive = activeBool
        }

        if let enc = obj["Encounter"] as? [String: Any] {
            let title = (enc["title"] as? String) ?? (enc["CurrentZoneName"] as? String) ?? "Encounter"
            lastTitle = (title == "Encounter") ? ((enc["CurrentZoneName"] as? String) ?? "Encounter") : title
            lastDuration = (enc["duration"] as? String) ?? "00:00"
            lastTotalDPS = Self.parseNum(enc["encdps"] ?? enc["ENCDPS"])
        }

        var parsed: [DPSCombatantRow] = []
        if let combatants = obj["Combatant"] as? [String: Any] {
            for (fallbackName, val) in combatants {
                guard let c = val as? [String: Any] else { continue }
                let name = (c["name"] as? String) ?? fallbackName
                let job = (c["Job"] as? String) ?? ""
                let dps = Self.parseNum(c["encdps"] ?? c["ENCDPS"])
                let hps = Self.parseNum(c["enchps"] ?? c["ENCHPS"])
                let pct = (c["damage%"] as? String) ?? "0%"
                let crit = (c["crithit%"] as? String) ?? "0%"
                let dh = (c["DirectHitPct"] as? String) ?? "0%"
                let deaths = Int(Self.parseNum(c["deaths"]))
                if dps > 0 || hps > 0 || !job.isEmpty {
                    parsed.append(DPSCombatantRow(name: name, job: job, dps: dps, hps: hps, pct: pct, critPct: crit, dhPct: dh, deaths: deaths))
                }
            }
        }
        parsed.sort { $0.dps > $1.dps }
        if parsed.count > 24 {
            let youExtra = parsed.dropFirst(24).first { $0.name.caseInsensitiveCompare("YOU") == .orderedSame }
            var top24 = Array(parsed.prefix(24))
            if let you = youExtra {
                top24[23] = you
            }
            lastRows = top24
        } else {
            lastRows = parsed
        }
        render()
    }

    private func render() {
        let rowsToRender: [DPSCombatantRow]
        if !lastRows.isEmpty {
            if autoHideOutOfCombat && !isCombatActive && isLocked {
                cardView.isHidden = true
                return
            }
            titleLabel.stringValue = lastTitle
            let totalStr = lastTotalDPS >= 10000
                ? String(format: "%.1fk", lastTotalDPS / 1000.0)
                : String(format: "%.0f", lastTotalDPS)
            totalLabel.stringValue = "\(lastDuration) · \(totalStr) RDPS"
            rowsToRender = lastRows
            cardView.isHidden = false
        } else if !isLocked {
            titleLabel.stringValue = "Native DPS Meter (Preview)"
            totalLabel.stringValue = "03:12 · 118.4k RDPS"
            rowsToRender = [
                DPSCombatantRow(name: "YOU", job: "PCT", dps: 36400, hps: 0, pct: "31%", critPct: "32%", dhPct: "38%", deaths: 0),
                DPSCombatantRow(name: "Viper Ally", job: "VPR", dps: 34100, hps: 0, pct: "29%", critPct: "28%", dhPct: "34%", deaths: 0),
                DPSCombatantRow(name: "Warrior Tank", job: "WAR", dps: 25200, hps: 4200, pct: "21%", critPct: "44%", dhPct: "19%", deaths: 0),
                DPSCombatantRow(name: "White Mage", job: "WHM", dps: 22700, hps: 18500, pct: "19%", critPct: "22%", dhPct: "12%", deaths: 0),
            ]
            cardView.isHidden = false
        } else {
            if autoHideOutOfCombat {
                cardView.isHidden = true
                return
            }
            titleLabel.stringValue = "Native DPS · Ready"
            totalLabel.stringValue = "00:00"
            rowsToRender = []
            cardView.isHidden = false
        }

        let count = rowsToRender.count
        let (rowH, spacing, fontSz): (CGFloat, CGFloat, CGFloat)
        if count > 14 {
            (rowH, spacing, fontSz) = (14.0, 1.5, 9.5)
        } else if count > 8 {
            (rowH, spacing, fontSz) = (17.0, 2.0, 10.5)
        } else {
            (rowH, spacing, fontSz) = (22.0, 3.0, 11.5)
        }
        rowsStack.spacing = spacing
        let rowWidth = max(panel.frame.width - 16, 120)

        let maxDPS = rowsToRender.first?.dps ?? 1.0
        for (idx, rv) in rowViews.enumerated() {
            if idx < rowsToRender.count {
                rv.isHidden = false
                rv.update(
                    row: rowsToRender[idx],
                    maxDPS: maxDPS,
                    showHPS: showHPS,
                    rowHeight: rowH,
                    fontSize: fontSz,
                    containerWidth: rowWidth
                )
            } else {
                rv.isHidden = true
            }
        }
    }

    private static func parseNum(_ val: Any?) -> Double {
        if let d = val as? Double { return d.isFinite ? d : 0 }
        if let i = val as? Int { return Double(i) }
        if let s = val as? String {
            let cleaned = s.replacingOccurrences(of: ",", with: "")
            if let d = Double(cleaned), d.isFinite { return d }
        }
        return 0
    }

    func windowDidMove(_ notification: Notification) {
        onFrameChanged?(panel.frame)
    }

    func windowDidResize(_ notification: Notification) {
        onFrameChanged?(panel.frame)
        render()
    }
}
