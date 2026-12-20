import AppKit
import Foundation

// MARK: - Opener Step Card ("Guitar Hero" 4-Slot Strip)

private final class OpenerStepCardView: NSView {
    init(roleTag: String, label: String, hint: String, isWeave: Bool, state: String) {
        super.init(frame: .zero)
        wantsLayer = true
        layer?.cornerRadius = 7
        layer?.borderWidth = (state == "current") ? 1.8 : 1.0

        let bg: NSColor
        let border: NSColor
        let titleColor: NSColor
        switch state {
        case "done":
            bg = NSColor(calibratedRed: 0.08, green: 0.30, blue: 0.20, alpha: 0.72)
            border = NSColor(calibratedRed: 0.26, green: 0.80, blue: 0.52, alpha: 0.70)
            titleColor = NSColor(calibratedWhite: 0.88, alpha: 0.85)
        case "current":
            bg = isWeave
                ? NSColor(calibratedRed: 0.36, green: 0.22, blue: 0.04, alpha: 0.94)
                : NSColor(calibratedRed: 0.08, green: 0.28, blue: 0.52, alpha: 0.94)
            border = isWeave
                ? NSColor(calibratedRed: 1.0, green: 0.78, blue: 0.25, alpha: 1.0)
                : NSColor(calibratedRed: 0.38, green: 0.85, blue: 1.0, alpha: 1.0)
            titleColor = .white
        default: // next / after
            bg = NSColor(calibratedRed: 0.09, green: 0.12, blue: 0.18, alpha: 0.78)
            border = NSColor(calibratedRed: 0.32, green: 0.40, blue: 0.54, alpha: 0.55)
            titleColor = NSColor(calibratedWhite: 0.85, alpha: 0.88)
        }
        layer?.backgroundColor = bg.cgColor
        layer?.borderColor = border.cgColor

        let tagLbl = NSTextField(labelWithString: roleTag)
        tagLbl.font = NSFont.systemFont(ofSize: 8.5, weight: .heavy)
        tagLbl.textColor = (state == "current")
            ? (isWeave ? NSColor(calibratedRed: 1.0, green: 0.86, blue: 0.42, alpha: 1.0) : NSColor(calibratedRed: 0.58, green: 0.92, blue: 1.0, alpha: 1.0))
            : NSColor(calibratedWhite: 0.72, alpha: 0.85)
        tagLbl.translatesAutoresizingMaskIntoConstraints = false

        let nameLbl = NSTextField(labelWithString: label)
        nameLbl.font = NSFont.systemFont(ofSize: state == "current" ? 12 : 10.5, weight: state == "current" ? .bold : .semibold)
        nameLbl.textColor = titleColor
        nameLbl.lineBreakMode = .byTruncatingTail
        nameLbl.translatesAutoresizingMaskIntoConstraints = false

        let hintLbl = NSTextField(labelWithString: hint.isEmpty ? (isWeave ? "oGCD Weave" : "GCD") : hint)
        hintLbl.font = NSFont.systemFont(ofSize: 9, weight: .regular)
        hintLbl.textColor = NSColor(calibratedWhite: 0.78, alpha: 0.82)
        hintLbl.lineBreakMode = .byTruncatingTail
        hintLbl.translatesAutoresizingMaskIntoConstraints = false

        addSubview(tagLbl)
        addSubview(nameLbl)
        addSubview(hintLbl)

        NSLayoutConstraint.activate([
            heightAnchor.constraint(equalToConstant: 48),
            tagLbl.topAnchor.constraint(equalTo: topAnchor, constant: 4),
            tagLbl.leadingAnchor.constraint(equalTo: leadingAnchor, constant: 7),
            tagLbl.trailingAnchor.constraint(equalTo: trailingAnchor, constant: -6),

            nameLbl.topAnchor.constraint(equalTo: tagLbl.bottomAnchor, constant: 1),
            nameLbl.leadingAnchor.constraint(equalTo: leadingAnchor, constant: 7),
            nameLbl.trailingAnchor.constraint(equalTo: trailingAnchor, constant: -6),

            hintLbl.topAnchor.constraint(equalTo: nameLbl.bottomAnchor, constant: 1),
            hintLbl.leadingAnchor.constraint(equalTo: leadingAnchor, constant: 7),
            hintLbl.trailingAnchor.constraint(equalTo: trailingAnchor, constant: -6),
        ])
    }

    required init?(coder: NSCoder) { fatalError() }
}

private final class CoachNudgePillView: NSView {
    init(tag: String, message: String, kind: CoachFeedbackKind) {
        super.init(frame: .zero)
        wantsLayer = true
        layer?.cornerRadius = 5.5
        layer?.borderWidth = 1.0

        let bg: NSColor
        let border: NSColor
        switch kind {
        case .good:
            bg = NSColor(calibratedRed: 0.08, green: 0.36, blue: 0.24, alpha: 0.90)
            border = NSColor(calibratedRed: 0.30, green: 0.92, blue: 0.62, alpha: 0.95)
        case .warn:
            bg = NSColor(calibratedRed: 0.48, green: 0.22, blue: 0.06, alpha: 0.92)
            border = NSColor(calibratedRed: 1.0, green: 0.66, blue: 0.24, alpha: 0.95)
        case .neutral:
            bg = NSColor(calibratedRed: 0.10, green: 0.15, blue: 0.24, alpha: 0.86)
            border = NSColor(calibratedRed: 0.42, green: 0.62, blue: 0.88, alpha: 0.78)
        }
        layer?.backgroundColor = bg.cgColor
        layer?.borderColor = border.cgColor

        let tagLbl = NSTextField(labelWithString: tag)
        tagLbl.font = NSFont.monospacedSystemFont(ofSize: 9, weight: .heavy)
        tagLbl.textColor = .white
        tagLbl.alignment = .center
        tagLbl.wantsLayer = true
        tagLbl.layer?.backgroundColor = NSColor(calibratedWhite: 0.0, alpha: 0.32).cgColor
        tagLbl.layer?.cornerRadius = 3.5
        tagLbl.translatesAutoresizingMaskIntoConstraints = false

        let msgLbl = NSTextField(labelWithString: message)
        msgLbl.font = NSFont.systemFont(ofSize: 11, weight: .semibold)
        msgLbl.textColor = .white
        msgLbl.lineBreakMode = .byTruncatingTail
        msgLbl.translatesAutoresizingMaskIntoConstraints = false

        addSubview(tagLbl)
        addSubview(msgLbl)

        NSLayoutConstraint.activate([
            heightAnchor.constraint(equalToConstant: 23),
            tagLbl.leadingAnchor.constraint(equalTo: leadingAnchor, constant: 6),
            tagLbl.centerYAnchor.constraint(equalTo: centerYAnchor),
            tagLbl.widthAnchor.constraint(greaterThanOrEqualToConstant: 44),

            msgLbl.leadingAnchor.constraint(equalTo: tagLbl.trailingAnchor, constant: 7),
            msgLbl.trailingAnchor.constraint(equalTo: trailingAnchor, constant: -8),
            msgLbl.centerYAnchor.constraint(equalTo: centerYAnchor),
        ])
    }

    required init?(coder: NSCoder) { fatalError() }
}

// MARK: - Floating Native Rotation Coach HUD (Modes 1 & 2)

@MainActor
final class NativeRotationCoachWindowController: NSObject, NSWindowDelegate {
    private let panel: NSPanel
    private let rootView = NSView()
    private let unlockBanner = NSTextField(labelWithString: "UNLOCKED — Drag / Resize Rotation Coach (⌃⌥⌘L to Lock)")
    private let contentStack = NSStackView()

    private var refreshTimer: Timer?
    private var snapshotProvider: (() -> RotationCoachSnapshot)?
    private var lastSnapshot: RotationCoachSnapshot?
    private var isLocked: Bool = true
    private var isUserVisible: Bool = true
    private var isAutoHidden: Bool = false

    var onFrameChanged: ((NSRect) -> Void)?

    init(frame: NSRect, opacity: Double, snapshotProvider: @escaping () -> RotationCoachSnapshot) {
        self.snapshotProvider = snapshotProvider
        self.panel = NSPanel(
            contentRect: frame,
            styleMask: [.borderless, .nonactivatingPanel, .resizable],
            backing: .buffered,
            defer: false
        )
        super.init()

        panel.delegate = self
        panel.isOpaque = false
        panel.backgroundColor = .clear
        panel.hasShadow = false
        panel.level = .screenSaver
        panel.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary, .stationary, .ignoresCycle]
        panel.isMovableByWindowBackground = true
        panel.minSize = NSSize(width: 380, height: 110)
        panel.alphaValue = CGFloat(opacity)

        buildUI()
        setLocked(true)
        panel.orderFrontRegardless()
    }

    private func buildUI() {
        rootView.wantsLayer = true
        rootView.layer?.backgroundColor = NSColor.clear.cgColor
        rootView.layer?.cornerRadius = 10
        panel.contentView = rootView

        unlockBanner.font = NSFont.systemFont(ofSize: 10.5, weight: .bold)
        unlockBanner.textColor = .white
        unlockBanner.alignment = .center
        unlockBanner.wantsLayer = true
        unlockBanner.layer?.backgroundColor = NSColor(calibratedRed: 0.14, green: 0.56, blue: 0.42, alpha: 0.90).cgColor
        unlockBanner.layer?.cornerRadius = 5
        unlockBanner.isHidden = true
        unlockBanner.translatesAutoresizingMaskIntoConstraints = false
        rootView.addSubview(unlockBanner)

        contentStack.orientation = .vertical
        contentStack.alignment = .leading
        contentStack.spacing = 5
        contentStack.translatesAutoresizingMaskIntoConstraints = false
        rootView.addSubview(contentStack)

        NSLayoutConstraint.activate([
            unlockBanner.topAnchor.constraint(equalTo: rootView.topAnchor, constant: 4),
            unlockBanner.leadingAnchor.constraint(equalTo: rootView.leadingAnchor, constant: 6),
            unlockBanner.trailingAnchor.constraint(equalTo: rootView.trailingAnchor, constant: -6),
            unlockBanner.heightAnchor.constraint(equalToConstant: 20),

            contentStack.topAnchor.constraint(equalTo: unlockBanner.bottomAnchor, constant: 4),
            contentStack.leadingAnchor.constraint(equalTo: rootView.leadingAnchor, constant: 6),
            contentStack.trailingAnchor.constraint(equalTo: rootView.trailingAnchor, constant: -6),
        ])
    }

    func updateSnapshot(_ snap: RotationCoachSnapshot) {
        lastSnapshot = snap
        rebuildUI()
        syncTimerState()
    }

    func setLocked(_ locked: Bool) {
        isLocked = locked
        panel.ignoresMouseEvents = locked
        panel.isMovableByWindowBackground = !locked
        unlockBanner.isHidden = locked
        if locked {
            rootView.layer?.borderWidth = 0
            rootView.layer?.borderColor = nil
            rootView.layer?.backgroundColor = NSColor.clear.cgColor
        } else {
            rootView.layer?.borderWidth = 2.0
            rootView.layer?.borderColor = NSColor(calibratedRed: 0.25, green: 0.92, blue: 0.65, alpha: 0.85).cgColor
            rootView.layer?.backgroundColor = NSColor(calibratedRed: 0.05, green: 0.08, blue: 0.12, alpha: 0.52).cgColor
        }
        rebuildUI()
        syncTimerState()
    }

    func setUserVisible(_ visible: Bool) {
        isUserVisible = visible
        applyVisibility()
        syncTimerState()
    }

    func setAutoHidden(_ hidden: Bool) {
        isAutoHidden = hidden
        applyVisibility()
        syncTimerState()
    }

    func setOpacity(_ opacity: Double) {
        panel.alphaValue = CGFloat(max(0.15, min(1.0, opacity)))
    }

    private func applyVisibility() {
        if isUserVisible && !isAutoHidden {
            panel.orderFrontRegardless()
        } else {
            panel.orderOut(nil)
        }
    }

    private func syncTimerState() {
        let activeCombat = lastSnapshot?.inCombat ?? false
        let activeDrill = lastSnapshot?.drill?.isActive ?? false
        let hasNudges = !(lastSnapshot?.nudges.isEmpty ?? true)
        let needsTick = isUserVisible && !isAutoHidden && (activeCombat || activeDrill || hasNudges)
        if needsTick {
            guard refreshTimer == nil else { return }
            let t = Timer.scheduledTimer(withTimeInterval: 0.25, repeats: true) { [weak self] _ in
                Task { @MainActor in
                    guard let self else { return }
                    if let provider = self.snapshotProvider {
                        self.lastSnapshot = provider()
                    }
                    self.rebuildUI()
                    self.syncTimerState()
                }
            }
            t.tolerance = 0.05
            refreshTimer = t
        } else {
            refreshTimer?.invalidate()
            refreshTimer = nil
        }
    }

    private func addRow(_ v: NSView) {
        v.translatesAutoresizingMaskIntoConstraints = false
        contentStack.addArrangedSubview(v)
        v.widthAnchor.constraint(equalTo: contentStack.widthAnchor).isActive = true
    }

    private func rebuildUI() {
        for v in contentStack.arrangedSubviews {
            contentStack.removeArrangedSubview(v)
            v.removeFromSuperview()
        }

        let snap = lastSnapshot ?? snapshotProvider?()
        let isActive = (snap?.inCombat ?? false) || (snap?.drill?.isActive ?? false) || !(snap?.nudges.isEmpty ?? true)

        if !isActive {
            if !isLocked {
                // Crisp preview while unlocked so the user can position right above hotbars
                addRow(buildStatusHeader(
                    job: snap?.job == "ADV" ? "PCT" : (snap?.job ?? "PCT"),
                    uptimePct: 98.4,
                    clips: 0,
                    burstText: "BURST NOW (StarryMuse)",
                    burstLive: true
                ))
                let previewRow = NSStackView()
                previewRow.orientation = .horizontal
                previewRow.distribution = .fillEqually
                previewRow.spacing = 5
                previewRow.addArrangedSubview(OpenerStepCardView(roleTag: "✓ DONE", label: "Fire in Red", hint: "GCD 1", isWeave: false, state: "done"))
                previewRow.addArrangedSubview(OpenerStepCardView(roleTag: "▶ WEAVE NOW", label: "Starry Muse", hint: "2m Raid Buff!", isWeave: true, state: "current"))
                previewRow.addArrangedSubview(OpenerStepCardView(roleTag: "NEXT", label: "Hammer Stamp", hint: "Hammer 1/3", isWeave: false, state: "next"))
                previewRow.addArrangedSubview(OpenerStepCardView(roleTag: "THEN", label: "Hammer Brush", hint: "Hammer 2/3", isWeave: false, state: "next"))
                addRow(previewRow)
                addRow(CoachNudgePillView(tag: "DOT", message: "Refresh Eukrasian Dosis III (2.4s) · Preview", kind: .warn))
            }
            return
        }

        guard let s = snap else { return }

        // 1. Top Status Bar: Job + ABC Uptime % + Weave Clips + 2-Min Burst Cue
        if s.inCombat || (s.drill?.isActive ?? false) {
            addRow(buildStatusHeader(
                job: s.drill?.job ?? s.job,
                uptimePct: s.gcdUptimePct,
                clips: s.weaveClipCount,
                burstText: s.burstCueText,
                burstLive: s.burstIsLive
            ))
        }

        // 2. Mode 1: Guided Opener & Striking Dummy 4-Step Strip
        let showOpenerStrip = (s.drill?.isActive == true && s.drill?.isCompleted == false)
        if let drill = s.drill, drill.isActive {
            if !drill.isCompleted {
                let strip = NSStackView()
                strip.orientation = .horizontal
                strip.distribution = .fillEqually
                strip.spacing = 5

                if let prev = drill.previousStep {
                    strip.addArrangedSubview(OpenerStepCardView(
                        roleTag: "✓ DONE",
                        label: prev.label,
                        hint: prev.isWeave ? "oGCD" : "GCD",
                        isWeave: prev.isWeave,
                        state: "done"
                    ))
                }
                if let cur = drill.currentStep {
                    strip.addArrangedSubview(OpenerStepCardView(
                        roleTag: cur.isWeave ? "▶ WEAVE NOW" : "▶ PRESS NOW",
                        label: cur.label,
                        hint: cur.hint,
                        isWeave: cur.isWeave,
                        state: "current"
                    ))
                }
                if let nxt = drill.nextStep {
                    strip.addArrangedSubview(OpenerStepCardView(
                        roleTag: nxt.isWeave ? "NEXT WEAVE" : "NEXT GCD",
                        label: nxt.label,
                        hint: nxt.hint,
                        isWeave: nxt.isWeave,
                        state: "next"
                    ))
                }
                if let after = drill.afterNextStep {
                    strip.addArrangedSubview(OpenerStepCardView(
                        roleTag: after.isWeave ? "THEN WEAVE" : "THEN GCD",
                        label: after.label,
                        hint: after.hint,
                        isWeave: after.isWeave,
                        state: "next"
                    ))
                }
                addRow(strip)
            }

            if !drill.feedbackText.isEmpty {
                let stepProgress = drill.isCompleted
                    ? "GRADE \(drill.grade ?? "A")"
                    : "STEP \(min(drill.currentIndex + 1, drill.totalSteps))/\(drill.totalSteps)"
                addRow(CoachNudgePillView(tag: stepProgress, message: drill.feedbackText, kind: drill.feedbackKind))
            }
        }

        // 2b. Continuous Mid-Fight Live Priority Advisor (runs after opener completes or whenever fighting without a drill)
        if !showOpenerStrip, let advice = s.priorityAdvice {
            let row = NSStackView()
            row.orientation = .horizontal
            row.distribution = .fillEqually
            row.spacing = 6

            row.addArrangedSubview(OpenerStepCardView(
                roleTag: advice.nextGCDUrgent ? "▶ PRIORITY GCD" : "▶ NEXT GCD",
                label: advice.nextGCD,
                hint: advice.nextGCDReason,
                isWeave: false,
                state: "current"
            ))

            if let weave = advice.weaveAction {
                row.addArrangedSubview(OpenerStepCardView(
                    roleTag: "⚡ WEAVE NOW",
                    label: weave,
                    hint: advice.weaveReason,
                    isWeave: true,
                    state: "current"
                ))
            } else if !advice.followUpLabel.isEmpty {
                row.addArrangedSubview(OpenerStepCardView(
                    roleTag: "THEN",
                    label: advice.followUpLabel,
                    hint: advice.followUpHint,
                    isWeave: false,
                    state: "next"
                ))
            }
            addRow(row)
        }

        // 3. Mode 2: Live Fundamentals Nudges (DoT expiry, CD Drift, Procs, Clips, Broken Combos)
        for nudge in s.nudges {
            addRow(CoachNudgePillView(tag: nudge.tag, message: nudge.message, kind: nudge.urgency))
        }
    }

    private func buildStatusHeader(job: String, uptimePct: Double, clips: Int, burstText: String, burstLive: Bool) -> NSView {
        let bar = NSView()
        bar.wantsLayer = true
        bar.layer?.cornerRadius = 6
        bar.layer?.backgroundColor = NSColor(calibratedRed: 0.06, green: 0.09, blue: 0.14, alpha: 0.88).cgColor
        bar.layer?.borderWidth = 1.0
        bar.layer?.borderColor = burstLive
            ? NSColor(calibratedRed: 0.28, green: 0.95, blue: 0.65, alpha: 0.95).cgColor
            : NSColor(calibratedRed: 0.30, green: 0.42, blue: 0.58, alpha: 0.60).cgColor

        let jobLbl = NSTextField(labelWithString: job)
        jobLbl.font = NSFont.monospacedSystemFont(ofSize: 10, weight: .heavy)
        jobLbl.textColor = NSColor(calibratedRed: 0.56, green: 0.90, blue: 1.0, alpha: 1.0)
        jobLbl.translatesAutoresizingMaskIntoConstraints = false

        let abcColor: NSColor = uptimePct >= 96.0
            ? NSColor(calibratedRed: 0.45, green: 0.98, blue: 0.68, alpha: 1.0)
            : (uptimePct >= 90.0 ? NSColor(calibratedRed: 1.0, green: 0.82, blue: 0.36, alpha: 1.0) : NSColor(calibratedRed: 1.0, green: 0.44, blue: 0.44, alpha: 1.0))
        let abcLbl = NSTextField(labelWithString: String(format: "ABC %.1f%% · Clips: %d", uptimePct, clips))
        abcLbl.font = NSFont.monospacedDigitSystemFont(ofSize: 10.5, weight: .bold)
        abcLbl.textColor = abcColor
        abcLbl.translatesAutoresizingMaskIntoConstraints = false

        let burstLbl = NSTextField(labelWithString: burstText)
        burstLbl.font = NSFont.systemFont(ofSize: 10, weight: .heavy)
        burstLbl.textColor = burstLive
            ? NSColor(calibratedRed: 0.48, green: 1.0, blue: 0.72, alpha: 1.0)
            : NSColor(calibratedRed: 1.0, green: 0.84, blue: 0.38, alpha: 1.0)
        burstLbl.alignment = .right
        burstLbl.lineBreakMode = .byTruncatingTail
        burstLbl.translatesAutoresizingMaskIntoConstraints = false

        bar.addSubview(jobLbl)
        bar.addSubview(abcLbl)
        bar.addSubview(burstLbl)

        NSLayoutConstraint.activate([
            bar.heightAnchor.constraint(equalToConstant: 24),
            jobLbl.leadingAnchor.constraint(equalTo: bar.leadingAnchor, constant: 8),
            jobLbl.centerYAnchor.constraint(equalTo: bar.centerYAnchor),

            abcLbl.leadingAnchor.constraint(equalTo: jobLbl.trailingAnchor, constant: 10),
            abcLbl.centerYAnchor.constraint(equalTo: bar.centerYAnchor),

            burstLbl.leadingAnchor.constraint(greaterThanOrEqualTo: abcLbl.trailingAnchor, constant: 8),
            burstLbl.trailingAnchor.constraint(equalTo: bar.trailingAnchor, constant: -8),
            burstLbl.centerYAnchor.constraint(equalTo: bar.centerYAnchor),
        ])
        return bar
    }

    func windowDidMove(_ notification: Notification) { onFrameChanged?(panel.frame) }
    func windowDidResize(_ notification: Notification) { onFrameChanged?(panel.frame) }
}
