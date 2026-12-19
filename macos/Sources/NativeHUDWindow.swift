import AppKit
import QuartzCore

private final class HudDragHandleView: NSView {
    private let label = NSTextField(labelWithString: "  AetherGlass Native HUD — Drag to Move · Drag Edges to Resize")

    override init(frame frameRect: NSRect) {
        super.init(frame: frameRect)
        wantsLayer = true
        layer?.backgroundColor = NSColor(calibratedRed: 0.08, green: 0.16, blue: 0.28, alpha: 0.90).cgColor

        label.font = NSFont.systemFont(ofSize: 11, weight: .semibold)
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

private final class HudPassThroughView: NSView {
    override func hitTest(_ point: NSPoint) -> NSView? { nil }
}

private final class AlertBannerView: NSView {
    init(level: HudAlertLevel, text: String) {
        super.init(frame: .zero)
        wantsLayer = true
        layer?.cornerRadius = 10
        layer?.borderWidth = 1.5

        let (bg, border, fontSize, weight): (NSColor, NSColor, CGFloat, NSFont.Weight)
        switch level {
        case .alarm:
            bg = NSColor(calibratedRed: 0.65, green: 0.08, blue: 0.10, alpha: 0.92)
            border = NSColor(calibratedRed: 1.0, green: 0.38, blue: 0.38, alpha: 0.95)
            fontSize = 22
            weight = .bold
        case .alert:
            bg = NSColor(calibratedRed: 0.68, green: 0.34, blue: 0.04, alpha: 0.90)
            border = NSColor(calibratedRed: 1.0, green: 0.78, blue: 0.25, alpha: 0.95)
            fontSize = 19
            weight = .semibold
        case .info:
            bg = NSColor(calibratedRed: 0.06, green: 0.36, blue: 0.48, alpha: 0.88)
            border = NSColor(calibratedRed: 0.40, green: 0.86, blue: 1.0, alpha: 0.90)
            fontSize = 16
            weight = .medium
        }
        layer?.backgroundColor = bg.cgColor
        layer?.borderColor = border.cgColor

        let lbl = NSTextField(labelWithString: text)
        lbl.font = NSFont.systemFont(ofSize: fontSize, weight: weight)
        lbl.textColor = .white
        lbl.alignment = .center
        lbl.lineBreakMode = .byWordWrapping
        lbl.translatesAutoresizingMaskIntoConstraints = false
        addSubview(lbl)

        NSLayoutConstraint.activate([
            lbl.topAnchor.constraint(equalTo: topAnchor, constant: 8),
            lbl.bottomAnchor.constraint(equalTo: bottomAnchor, constant: -8),
            lbl.leadingAnchor.constraint(equalTo: leadingAnchor, constant: 16),
            lbl.trailingAnchor.constraint(equalTo: trailingAnchor, constant: -16),
        ])
    }

    required init?(coder: NSCoder) { fatalError() }
}

private final class TimelineBarRowView: NSView {
    private let fillView = NSView()
    private let nameLabel = NSTextField(labelWithString: "")
    private let timeLabel = NSTextField(labelWithString: "")
    private var fillWidthConstraint: NSLayoutConstraint!

    override init(frame frameRect: NSRect) {
        super.init(frame: frameRect)
        wantsLayer = true
        layer?.cornerRadius = 5
        layer?.backgroundColor = NSColor(calibratedRed: 0.07, green: 0.10, blue: 0.16, alpha: 0.82).cgColor
        layer?.borderColor = NSColor(calibratedRed: 0.25, green: 0.45, blue: 0.65, alpha: 0.55).cgColor
        layer?.borderWidth = 1.0

        fillView.wantsLayer = true
        fillView.layer?.backgroundColor = NSColor(calibratedRed: 0.16, green: 0.52, blue: 0.78, alpha: 0.78).cgColor
        fillView.layer?.cornerRadius = 4
        fillView.translatesAutoresizingMaskIntoConstraints = false
        addSubview(fillView)

        nameLabel.font = NSFont.systemFont(ofSize: 12.5, weight: .semibold)
        nameLabel.textColor = .white
        nameLabel.lineBreakMode = .byTruncatingTail
        nameLabel.translatesAutoresizingMaskIntoConstraints = false
        addSubview(nameLabel)

        timeLabel.font = NSFont.monospacedDigitSystemFont(ofSize: 12, weight: .bold)
        timeLabel.textColor = NSColor(calibratedRed: 0.80, green: 0.94, blue: 1.0, alpha: 1.0)
        timeLabel.alignment = .right
        timeLabel.translatesAutoresizingMaskIntoConstraints = false
        addSubview(timeLabel)

        fillWidthConstraint = fillView.widthAnchor.constraint(equalToConstant: 0)

        NSLayoutConstraint.activate([
            heightAnchor.constraint(equalToConstant: 24),

            fillView.topAnchor.constraint(equalTo: topAnchor, constant: 1),
            fillView.bottomAnchor.constraint(equalTo: bottomAnchor, constant: -1),
            fillView.leadingAnchor.constraint(equalTo: leadingAnchor, constant: 1),
            fillWidthConstraint,

            nameLabel.leadingAnchor.constraint(equalTo: leadingAnchor, constant: 10),
            nameLabel.trailingAnchor.constraint(lessThanOrEqualTo: timeLabel.leadingAnchor, constant: -8),
            nameLabel.centerYAnchor.constraint(equalTo: centerYAnchor),

            timeLabel.trailingAnchor.constraint(equalTo: trailingAnchor, constant: -10),
            timeLabel.widthAnchor.constraint(equalToConstant: 44),
            timeLabel.centerYAnchor.constraint(equalTo: centerYAnchor),
        ])
    }

    required init?(coder: NSCoder) { fatalError() }

    func update(label: String, remaining: Double, maxWindow: Double = 15.0) {
        nameLabel.stringValue = label
        timeLabel.stringValue = String(format: "%.1fs", max(0.0, remaining))
        let frac = CGFloat(min(max(1.0 - (remaining / maxWindow), 0.0), 1.0))
        let totalW = max(bounds.width - 2, 10)
        fillWidthConstraint.constant = totalW * frac

        if remaining <= 3.0 {
            fillView.layer?.backgroundColor = NSColor(calibratedRed: 0.85, green: 0.28, blue: 0.16, alpha: 0.85).cgColor
        } else if remaining <= 7.0 {
            fillView.layer?.backgroundColor = NSColor(calibratedRed: 0.82, green: 0.56, blue: 0.12, alpha: 0.80).cgColor
        } else {
            fillView.layer?.backgroundColor = NSColor(calibratedRed: 0.16, green: 0.52, blue: 0.78, alpha: 0.75).cgColor
        }
    }
}

private struct ActiveAlertItem {
    let id: String
    let level: HudAlertLevel
    let text: String
    let expiresAt: Date
}

/// Native macOS CoreAnimation/AppKit Raidboss HUD rendering smooth timeline bars
/// and Alarm/Alert/Info banners directly on top of FFXIV with zero WKWebView overhead.
@MainActor
final class NativeHUDWindowController: NSObject, NSWindowDelegate {
    let panel: NSPanel
    private let dragHandle = HudDragHandleView(frame: .zero)
    private let borderLayerView = HudPassThroughView(frame: .zero)
    private let zoneBadge = NSTextField(labelWithString: "")
    private let alertStack = NSStackView()
    private let timelineStack = NSStackView()
    private var timelineRowViews: [TimelineBarRowView] = []

    private var activeAlerts: [ActiveAlertItem] = []
    private var activeBars: [HudTimelineBar] = []
    private var timelineBaseElapsed: Double = 0.0
    private var timelineAnchorDate: Date = .distantPast
    private var timelineRunning: Bool = false
    private var renderTimer: Timer?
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
        panel.minSize = NSSize(width: 280, height: 220)
        panel.delegate = self

        let root = NSView(frame: NSRect(origin: .zero, size: frame.size))
        root.wantsLayer = true
        root.layer?.backgroundColor = NSColor.clear.cgColor
        panel.contentView = root

        dragHandle.translatesAutoresizingMaskIntoConstraints = false
        root.addSubview(dragHandle)

        zoneBadge.font = NSFont.systemFont(ofSize: 11, weight: .semibold)
        zoneBadge.textColor = NSColor(calibratedRed: 0.72, green: 0.90, blue: 1.0, alpha: 0.95)
        zoneBadge.alignment = .center
        zoneBadge.translatesAutoresizingMaskIntoConstraints = false
        zoneBadge.isHidden = true
        root.addSubview(zoneBadge)

        alertStack.orientation = .vertical
        alertStack.alignment = .centerX
        alertStack.spacing = 8
        alertStack.translatesAutoresizingMaskIntoConstraints = false
        root.addSubview(alertStack)

        timelineStack.orientation = .vertical
        timelineStack.alignment = .leading
        timelineStack.spacing = 4
        timelineStack.translatesAutoresizingMaskIntoConstraints = false
        root.addSubview(timelineStack)

        for _ in 0..<6 {
            let row = TimelineBarRowView(frame: .zero)
            row.translatesAutoresizingMaskIntoConstraints = false
            row.isHidden = true
            timelineStack.addArrangedSubview(row)
            row.widthAnchor.constraint(equalTo: timelineStack.widthAnchor).isActive = true
            timelineRowViews.append(row)
        }

        borderLayerView.wantsLayer = true
        borderLayerView.layer?.borderColor = NSColor(calibratedRed: 0.35, green: 0.90, blue: 1.0, alpha: 0.85).cgColor
        borderLayerView.layer?.borderWidth = 2.0
        borderLayerView.layer?.cornerRadius = 8.0
        borderLayerView.translatesAutoresizingMaskIntoConstraints = false
        root.addSubview(borderLayerView)

        NSLayoutConstraint.activate([
            dragHandle.topAnchor.constraint(equalTo: root.topAnchor),
            dragHandle.leadingAnchor.constraint(equalTo: root.leadingAnchor),
            dragHandle.trailingAnchor.constraint(equalTo: root.trailingAnchor),
            dragHandle.heightAnchor.constraint(equalToConstant: 24),

            zoneBadge.topAnchor.constraint(equalTo: dragHandle.bottomAnchor, constant: 4),
            zoneBadge.leadingAnchor.constraint(equalTo: root.leadingAnchor, constant: 8),
            zoneBadge.trailingAnchor.constraint(equalTo: root.trailingAnchor, constant: -8),

            alertStack.topAnchor.constraint(equalTo: zoneBadge.bottomAnchor, constant: 8),
            alertStack.leadingAnchor.constraint(equalTo: root.leadingAnchor, constant: 12),
            alertStack.trailingAnchor.constraint(equalTo: root.trailingAnchor, constant: -12),

            timelineStack.leadingAnchor.constraint(equalTo: root.leadingAnchor, constant: 12),
            timelineStack.trailingAnchor.constraint(equalTo: root.trailingAnchor, constant: -12),
            timelineStack.bottomAnchor.constraint(equalTo: root.bottomAnchor, constant: -10),

            borderLayerView.topAnchor.constraint(equalTo: root.topAnchor),
            borderLayerView.bottomAnchor.constraint(equalTo: root.bottomAnchor),
            borderLayerView.leadingAnchor.constraint(equalTo: root.leadingAnchor),
            borderLayerView.trailingAnchor.constraint(equalTo: root.trailingAnchor),
        ])

        setLocked(true)
        syncRenderLoop()
    }

    /// Runs the 30 Hz CoreAnimation render timer ONLY when alerts are active,
    /// a timeline is running, or the HUD is unlocked (0.0% idle CPU outside combat!).
    private func syncRenderLoop() {
        let needsTick = !activeAlerts.isEmpty || timelineRunning || !isLocked
        if needsTick && renderTimer == nil {
            renderTimer = Timer.scheduledTimer(withTimeInterval: 1.0 / 30.0, repeats: true) { [weak self] _ in
                Task { @MainActor [weak self] in
                    self?.tick()
                }
            }
        } else if !needsTick && renderTimer != nil {
            renderTimer?.invalidate()
            renderTimer = nil
        }
    }

    func stop() {
        renderTimer?.invalidate()
        renderTimer = nil
        hide()
    }

    func setLocked(_ locked: Bool) {
        isLocked = locked
        panel.ignoresMouseEvents = locked
        dragHandle.isHidden = locked
        borderLayerView.isHidden = locked
        panel.contentView?.layer?.backgroundColor = locked
            ? NSColor.clear.cgColor
            : NSColor(calibratedRed: 0.04, green: 0.07, blue: 0.12, alpha: 0.30).cgColor
        rebuildAlertsUI()
        updateTimelineRowsUI()
        syncRenderLoop()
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

    func handleEvent(
        _ event: NativeHudEvent,
        speak: ((String) -> Void)?,
        playChime: ((HudAlertLevel) -> Void)? = nil
    ) {
        switch event {
        case .zone(_, let zoneName, let mode):
            zoneBadge.stringValue = "AetherGlass Native · \(zoneName) [\(mode.uppercased())]"
            zoneBadge.isHidden = isLocked
        case .alert(let payload):
            let emit = { [weak self] in
                guard let self else { return }
                let exp = Date().addingTimeInterval(max(1.5, payload.ttlSeconds))
                self.activeAlerts.removeAll { $0.id == payload.id }
                self.activeAlerts.insert(
                    ActiveAlertItem(id: payload.id, level: payload.level, text: payload.text, expiresAt: exp),
                    at: 0
                )
                if self.activeAlerts.count > 3 {
                    self.activeAlerts = Array(self.activeAlerts.prefix(3))
                }
                self.rebuildAlertsUI()
                self.syncRenderLoop()
                playChime?(payload.level)
                if let tts = payload.tts, !tts.isEmpty {
                    speak?(tts)
                }
            }
            if payload.delaySeconds > 0.05 {
                DispatchQueue.main.asyncAfter(deadline: .now() + payload.delaySeconds) {
                    Task { @MainActor in emit() }
                }
            } else {
                emit()
            }
        case .timeline(let active, let elapsed, let anchor, let bars):
            timelineRunning = active
            timelineBaseElapsed = elapsed
            timelineAnchorDate = anchor
            activeBars = bars
            updateTimelineRowsUI()
            syncRenderLoop()
        case .clear:
            activeAlerts.removeAll()
            activeBars.removeAll()
            timelineRunning = false
            rebuildAlertsUI()
            updateTimelineRowsUI()
            syncRenderLoop()
        }
    }

    private func tick() {
        let now = Date()
        let beforeCount = activeAlerts.count
        activeAlerts.removeAll { $0.expiresAt <= now }
        if activeAlerts.count != beforeCount {
            rebuildAlertsUI()
        }
        if timelineRunning || !isLocked {
            updateTimelineRowsUI()
        }
        syncRenderLoop()
    }

    private func rebuildAlertsUI() {
        for v in alertStack.arrangedSubviews {
            alertStack.removeArrangedSubview(v)
            v.removeFromSuperview()
        }
        zoneBadge.isHidden = isLocked

        let itemsToShow: [(HudAlertLevel, String)]
        if !activeAlerts.isEmpty {
            itemsToShow = activeAlerts.map { ($0.level, $0.text) }
        } else if !isLocked {
            itemsToShow = [
                (.alarm, "ALARM: Look Away!"),
                (.alert, "ALERT: Tank Buster"),
                (.info, "INFO: Raidwide AoE"),
            ]
        } else {
            itemsToShow = []
        }

        for (lvl, txt) in itemsToShow {
            let banner = AlertBannerView(level: lvl, text: txt)
            banner.translatesAutoresizingMaskIntoConstraints = false
            alertStack.addArrangedSubview(banner)
            banner.widthAnchor.constraint(lessThanOrEqualTo: alertStack.widthAnchor).isActive = true
        }
    }

    private func updateTimelineRowsUI() {
        if timelineRunning && !activeBars.isEmpty {
            let nowElapsed = timelineBaseElapsed + max(0.0, Date().timeIntervalSince(timelineAnchorDate))
            let visible = activeBars.compactMap { bar -> (String, Double)? in
                let rem = bar.targetTime - nowElapsed
                guard rem >= -0.3 && rem <= 30.0 else { return nil }
                return (bar.label, max(0.0, rem))
            }
            for (idx, row) in timelineRowViews.enumerated() {
                if idx < visible.count {
                    row.isHidden = false
                    row.update(label: visible[idx].0, remaining: visible[idx].1)
                } else {
                    row.isHidden = true
                }
            }
        } else if !isLocked {
            let samples: [(String, Double)] = [
                ("Eyes on Me (Raidwide)", 2.4),
                ("Petrifying Beam", 6.1),
                ("Motion Scanner", 11.8),
            ]
            for (idx, row) in timelineRowViews.enumerated() {
                if idx < samples.count {
                    row.isHidden = false
                    row.update(label: samples[idx].0, remaining: samples[idx].1)
                } else {
                    row.isHidden = true
                }
            }
        } else {
            for row in timelineRowViews {
                row.isHidden = true
            }
        }
    }

    func windowDidMove(_ notification: Notification) {
        onFrameChanged?(panel.frame)
    }

    func windowDidResize(_ notification: Notification) {
        onFrameChanged?(panel.frame)
    }
}
