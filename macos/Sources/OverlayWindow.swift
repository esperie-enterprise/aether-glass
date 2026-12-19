import AppKit
import WebKit

private final class DragHandleView: NSView {
    private let label = NSTextField(labelWithString: "")

    init(title: String) {
        super.init(frame: .zero)
        wantsLayer = true
        layer?.backgroundColor = NSColor(calibratedRed: 0.08, green: 0.14, blue: 0.22, alpha: 0.85).cgColor

        label.stringValue = "  \(title) — Drag to Move · Drag Edges to Resize"
        label.font = NSFont.systemFont(ofSize: 11, weight: .medium)
        label.textColor = NSColor(calibratedRed: 0.55, green: 0.90, blue: 1.0, alpha: 1.0)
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

private final class PassThroughView: NSView {
    override func hitTest(_ point: NSPoint) -> NSView? {
        return nil
    }
}

/// Bridges WebKit `window.speechSynthesis.speak` calls into native macOS AVSpeechSynthesizer.
@MainActor
private final class WebTTSBridge: NSObject, WKScriptMessageHandler {
    private let onSpeak: @MainActor (String) -> Void

    init(onSpeak: @escaping @MainActor (String) -> Void) {
        self.onSpeak = onSpeak
        super.init()
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        if message.name == "aetherTTS", let text = message.body as? String {
            onSpeak(text)
        }
    }

    static let injectionScript = """
    (function() {
        if (window.__aetherTTSInstalled) return;
        window.__aetherTTSInstalled = true;
        window.__aetherNativeTTSEnabled = true;
        var synth = window.speechSynthesis;
        if (!synth) return;
        var origSpeak = synth.speak ? synth.speak.bind(synth) : null;
        var origGetVoices = synth.getVoices ? synth.getVoices.bind(synth) : function() { return []; };
        synth.getVoices = function() {
            var v = origGetVoices();
            if (v && v.length > 0) return v;
            return [{ name: 'AetherGlass Native', lang: 'en-US', default: true, localService: true, voiceURI: 'aether-native' }];
        };
        synth.speak = function(utterance) {
            if (window.__aetherNativeTTSEnabled && window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.aetherTTS) {
                var txt = (typeof utterance === 'string') ? utterance : (utterance && utterance.text ? String(utterance.text) : '');
                if (txt) {
                    window.webkit.messageHandlers.aetherTTS.postMessage(txt);
                    return;
                }
            }
            if (origSpeak) origSpeak(utterance);
        };
    })();
    """
}

/// Shared URL resolver for both overlay panels and the Cactbot Settings window.
enum OverlayURLResolver {
    static func resolve(urlString: String, proxyPort: Int, staticCactbotDir: String?) -> URL? {
        guard let origComps = URLComponents(string: urlString) else {
            return URL(string: urlString)
        }

        // If a local cactbot dist directory is configured, serve overlayplugin.github.io/cactbot/* offline!
        if let localDir = staticCactbotDir, !localDir.isEmpty,
           origComps.host?.lowercased() == "overlayplugin.github.io",
           origComps.path.hasPrefix("/cactbot/") {
            let expanded = (localDir as NSString).expandingTildeInPath
            if FileManager.default.fileExists(atPath: expanded) {
                var comps = URLComponents()
                comps.scheme = "http"
                comps.host = "127.0.0.1"
                comps.port = proxyPort
                comps.path = origComps.path
                comps.percentEncodedQuery = origComps.percentEncodedQuery
                if let localURL = comps.url {
                    return localURL
                }
            }
        }

        // Rewrite HTTPS overlays to same-origin http://127.0.0.1:<port>/remote/<host>/<path>
        // so WKWebView can open ws://127.0.0.1:<port>/ws without WebKit Mixed Content blocking.
        if origComps.scheme?.lowercased() == "https", let host = origComps.host {
            var comps = URLComponents()
            comps.scheme = "http"
            comps.host = "127.0.0.1"
            comps.port = proxyPort
            let origPath = origComps.path.isEmpty ? "/" : origComps.path
            let cleanPath = origPath.hasPrefix("/") ? origPath : "/\(origPath)"
            comps.path = "/remote/\(host)\(cleanPath)"
            comps.percentEncodedQuery = origComps.percentEncodedQuery
            return comps.url ?? URL(string: urlString)
        }

        return URL(string: urlString)
    }
}

@MainActor
final class OverlayWindowController: NSObject, NSWindowDelegate, WKNavigationDelegate {
    let overlayId: String
    let panel: NSPanel
    private let webView: WKWebView
    private let dragHandle: DragHandleView
    private let borderLayerView: PassThroughView
    private let urlString: String
    private let proxyPort: Int
    private let staticCactbotDir: String?
    private let alwaysInteractive: Bool
    private var nativeTTSEnabled: Bool
    private var lockedState: Bool = true
    var onFrameChanged: ((NSRect) -> Void)?

    init(
        config: OverlayConfig,
        proxyPort: Int,
        staticCactbotDir: String?,
        nativeTTSEnabled: Bool,
        onWebTTS: @escaping @MainActor (String) -> Void
    ) {
        self.overlayId = config.id
        self.urlString = config.url
        self.proxyPort = proxyPort
        self.staticCactbotDir = staticCactbotDir
        self.alwaysInteractive = config.resolvedAlwaysInteractive
        self.nativeTTSEnabled = nativeTTSEnabled

        let rect = NSRect(x: config.x, y: config.y, width: config.width, height: config.height)
        self.panel = NSPanel(
            contentRect: rect,
            styleMask: [.borderless, .nonactivatingPanel, .resizable],
            backing: .buffered,
            defer: false
        )

        let wkConfig = WKWebViewConfiguration()
        wkConfig.mediaTypesRequiringUserActionForPlayback = []
        wkConfig.preferences.setValue(true, forKey: "allowFileAccessFromFileURLs")
        let ucc = WKUserContentController()
        let bridge = WebTTSBridge(onSpeak: onWebTTS)
        ucc.add(bridge, name: "aetherTTS")
        ucc.addUserScript(WKUserScript(
            source: WebTTSBridge.injectionScript,
            injectionTime: .atDocumentStart,
            forMainFrameOnly: false
        ))
        wkConfig.userContentController = ucc

        self.webView = WKWebView(frame: .zero, configuration: wkConfig)
        self.dragHandle = DragHandleView(title: config.name)
        self.borderLayerView = PassThroughView(frame: .zero)

        super.init()

        webView.navigationDelegate = self

        panel.isFloatingPanel = true
        panel.level = .screenSaver
        panel.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary, .ignoresCycle]
        panel.isOpaque = false
        panel.backgroundColor = .clear
        panel.hasShadow = false
        panel.hidesOnDeactivate = false
        panel.alphaValue = CGFloat(config.resolvedOpacity)
        panel.minSize = NSSize(width: 180, height: 120)
        panel.delegate = self

        let root = NSView(frame: NSRect(origin: .zero, size: rect.size))
        root.wantsLayer = true
        root.layer?.backgroundColor = NSColor.clear.cgColor
        panel.contentView = root

        webView.setValue(false, forKey: "drawsBackground")
        webView.pageZoom = config.zoom
        webView.translatesAutoresizingMaskIntoConstraints = false
        root.addSubview(webView)

        dragHandle.translatesAutoresizingMaskIntoConstraints = false
        root.addSubview(dragHandle)

        borderLayerView.wantsLayer = true
        borderLayerView.layer?.borderColor = NSColor(calibratedRed: 0.35, green: 0.85, blue: 1.0, alpha: 0.85).cgColor
        borderLayerView.layer?.borderWidth = 2.0
        borderLayerView.layer?.cornerRadius = 6.0
        borderLayerView.translatesAutoresizingMaskIntoConstraints = false
        root.addSubview(borderLayerView)

        NSLayoutConstraint.activate([
            dragHandle.topAnchor.constraint(equalTo: root.topAnchor),
            dragHandle.leadingAnchor.constraint(equalTo: root.leadingAnchor),
            dragHandle.trailingAnchor.constraint(equalTo: root.trailingAnchor),
            dragHandle.heightAnchor.constraint(equalToConstant: 24),

            webView.topAnchor.constraint(equalTo: root.topAnchor),
            webView.bottomAnchor.constraint(equalTo: root.bottomAnchor),
            webView.leadingAnchor.constraint(equalTo: root.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: root.trailingAnchor),

            borderLayerView.topAnchor.constraint(equalTo: root.topAnchor),
            borderLayerView.bottomAnchor.constraint(equalTo: root.bottomAnchor),
            borderLayerView.leadingAnchor.constraint(equalTo: root.leadingAnchor),
            borderLayerView.trailingAnchor.constraint(equalTo: root.trailingAnchor),
        ])

        setLocked(true)
        reload()
    }

    func setLocked(_ locked: Bool) {
        lockedState = locked
        panel.ignoresMouseEvents = locked && !alwaysInteractive
        dragHandle.isHidden = locked
        borderLayerView.isHidden = locked
        panel.contentView?.layer?.backgroundColor = locked
            ? NSColor.clear.cgColor
            : NSColor(calibratedRed: 0.05, green: 0.08, blue: 0.14, alpha: 0.28).cgColor
        notifyOverlayLockState(locked)
    }

    func setOpacity(_ opacity: Double) {
        panel.alphaValue = CGFloat(min(max(opacity, 0.15), 1.0))
    }

    func setZoom(_ zoom: Double) {
        webView.pageZoom = min(max(zoom, 0.5), 2.5)
    }

    func setNativeTTSEnabled(_ enabled: Bool) {
        nativeTTSEnabled = enabled
        webView.evaluateJavaScript(
            "window.__aetherNativeTTSEnabled = \(enabled ? "true" : "false");",
            completionHandler: nil
        )
    }

    private func notifyOverlayLockState(_ locked: Bool) {
        let js = """
        (function() {
            var ev = new CustomEvent('onOverlayStateUpdate', { detail: { isLocked: \(locked ? "true" : "false") } });
            document.dispatchEvent(ev);
            window.dispatchEvent(ev);
            if (document.documentElement) {
                document.documentElement.classList.toggle('resizeHandle', \(!locked ? "true" : "false"));
            }
        })();
        """
        webView.evaluateJavaScript(js, completionHandler: nil)
    }

    func reload() {
        if let url = OverlayURLResolver.resolve(
            urlString: urlString,
            proxyPort: proxyPort,
            staticCactbotDir: staticCactbotDir
        ) {
            NSLog("AetherGlass: loading overlay %@ -> %@", overlayId, url.absoluteString)
            webView.load(URLRequest(url: url))
        }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        NSLog("AetherGlass: finished loading overlay %@", overlayId)
        setNativeTTSEnabled(nativeTTSEnabled)
        notifyOverlayLockState(lockedState)
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        NSLog("AetherGlass: overlay %@ navigation error: %@", overlayId, error.localizedDescription)
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        NSLog("AetherGlass: overlay %@ load error: %@", overlayId, error.localizedDescription)
    }

    func show() {
        panel.orderFrontRegardless()
    }

    func hide() {
        panel.orderOut(nil)
    }

    func windowDidMove(_ notification: Notification) {
        onFrameChanged?(panel.frame)
    }

    func windowDidResize(_ notification: Notification) {
        onFrameChanged?(panel.frame)
    }
}

/// Interactive standalone window for Cactbot's Configuration UI (`ui/config/config.html`).
@MainActor
final class CactbotConfigWindowController: NSWindowController {
    private let webView: WKWebView

    init() {
        let win = NSWindow(
            contentRect: NSRect(x: 0, y: 0, width: 920, height: 700),
            styleMask: [.titled, .closable, .resizable, .miniaturizable],
            backing: .buffered,
            defer: false
        )
        win.title = "Cactbot Settings"
        win.isReleasedWhenClosed = false
        win.level = NSWindow.Level(rawValue: NSWindow.Level.screenSaver.rawValue + 1)
        win.center()

        let wkConfig = WKWebViewConfiguration()
        wkConfig.mediaTypesRequiringUserActionForPlayback = []
        self.webView = WKWebView(frame: .zero, configuration: wkConfig)
        super.init(window: win)

        win.contentView = webView
    }

    required init?(coder: NSCoder) { fatalError() }

    func open(proxyPort: Int, staticCactbotDir: String?) {
        let raw = "https://overlayplugin.github.io/cactbot/ui/config/config.html?OVERLAY_WS=ws://127.0.0.1:\(proxyPort)/ws"
        if let url = OverlayURLResolver.resolve(
            urlString: raw,
            proxyPort: proxyPort,
            staticCactbotDir: staticCactbotDir
        ) {
            webView.load(URLRequest(url: url))
        }
        window?.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
    }
}
