# 03 — Native macOS Overlay Host (`AetherGlass.app`)

## 1. App Identity & Bundle Configuration

Defined in [`macos/Info.plist`](../macos/Info.plist):
- **Bundle Identifier:** `dev.esperie.aether-glass`
- **Minimum macOS:** `13.0` (Ventura+; Apple Silicon `arm64`)
- **UI Mode:** `LSUIElement = true` + `app.setActivationPolicy(.accessory)` — runs strictly in the macOS menu bar (`✨`), never steals Dock space, never steals keyboard focus from FFXIV.
- **App Transport Security:** `NSAllowsLocalNetworking = true` — permits `WKWebView` pages (including HTTPS pages like `overlayplugin.github.io`) to connect to `ws://127.0.0.1:10502/ws` and `http://127.0.0.1:10502/...`.

---

## 2. Overlay Window Architecture (`OverlayWindow.swift`)

Each enabled entry in `config.overlays` owns an `OverlayWindowController` hosting a floating borderless `NSPanel`:

### 2.1 `NSPanel` Configuration Contract
- `styleMask: [.borderless, .nonactivatingPanel, .resizable]`
  - `.nonactivatingPanel` ensures interacting with or showing the panel never deactivates FFXIV.
  - `.resizable` enables native macOS edge-drag resizing while unlocked.
- `isFloatingPanel = true`
- `level = .screenSaver` (layer `1000`) — required so overlays stay reliably on top of full-screen-sized (`2560×1440`) Borderless Windowed Wine / Metal FFXIV windows (macOS places borderless full-screen-sized windows above `.floating` layer `3`). `ControlWindowController` uses `NSWindow.Level.screenSaver.rawValue + 1` so controls stay clickable above unlocked overlays.
- `collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary, .ignoresCycle]` — stays visible across macOS Spaces and alongside fullscreen apps, and is excluded from `Cmd+Tab` / `Cmd+~`.
- `isOpaque = false`, `backgroundColor = .clear`, `hasShadow = false`, `hidesOnDeactivate = false`
- `minSize = NSSize(width: 180, height: 120)`

### 2.2 `WKWebView` Configuration & Same-Origin Mixed Content Contract
- `wkConfig.mediaTypesRequiringUserActionForPlayback = []` — required so cactbot audio cues (TTS / WebAudio / sound files) play immediately without a user click gesture.
- `wkConfig.preferences.setValue(true, forKey: "allowFileAccessFromFileURLs")` — allows local `file://` overlays if configured.
- `webView.setValue(false, forKey: "drawsBackground")` — transparent WebKit compositor surface.
- `webView.pageZoom = config.zoom`
- **Same-Origin HTTP Reverse Proxy (CRITICAL):** Apple `WKWebView` blocks `ws://127.0.0.1:10502/ws` from `https://` pages (WebKit Mixed Content `SecurityError`). `OverlayWindowController.resolvedURL()` therefore transparently rewrites any `https://<host>/<path>?<query>` overlay URL to `http://127.0.0.1:<proxyPort>/remote/<host>/<path>?<query>`, which `BuiltInProxy` serves over same-origin HTTP (with in-memory static asset caching). **Trailing-slash invariant:** `resolvedURL()` MUST parse via `URLComponents(string:)` (NOT `URL.path`, which strips trailing `/`) so directory-relative overlays like `kagerou/overlay/` resolve `../share/...` assets correctly. Users keep clean `https://` URLs in `config.json`.
- **Unlock Preview Dispatch:** `setLocked(_ locked: Bool)` and `webView(_:didFinish:)` dispatch `onOverlayStateUpdate` (`{ detail: { isLocked } }`) and toggle `document.documentElement.classList.toggle('resizeHandle', !locked)` so cactbot displays its built-in Alarm/Alert/Info/Timeline positioning preview boxes while unlocked.

### 2.3 View Hierarchy & Hit-Testing Invariant (CRITICAL)
Inside `panel.contentView` (`root`):
1. `webView` (bottom, pinned to all 4 edges of `root`)
2. `dragHandle` (`DragHandleView`, top 24 pt bar; calls `window?.performDrag(with: event)` on `mouseDown`)
3. `borderLayerView` (`PassThroughView`, pinned to all 4 edges of `root`, renders 2 pt cyan border)

**Invariant:** `borderLayerView` MUST be a `PassThroughView` overriding `hitTest(_:) -> NSView? { return nil }`. A plain `NSView` added on top of `dragHandle` would intercept mouse events and break unlocked dragging.

### 2.4 Lock / Unlock State Machine

| State | `panel.ignoresMouseEvents` | `dragHandle.isHidden` | `borderLayerView.isHidden` | Root Background | Auto-Hide Active? |
| :--- | :---: | :---: | :---: | :--- | :---: |
| **Locked** (default) | `true` (100% click-through) | `true` | `true` | `.clear` | Yes (if configured) |
| **Unlocked** | `false` (interactive) | `false` | `false` | Translucent dark tint (`alpha: 0.25`) | **Overridden (always shown)** |

Whenever `windowDidMove` or `windowDidResize` fires, `OverlayWindowController` invokes `onFrameChanged(panel.frame)` which immediately persists `x`, `y`, `width`, `height` atomically to `~/.config/aether-glass/config.json`.

---

## 3. Control Panel, Cactbot Settings, Hotkey & Smart Auto-Hide (`main.swift`, `HotkeyManager.swift`, `TTSManager.swift`)

- **Control Panel (`ControlWindowController`):** Opens automatically on launch, on re-open (`applicationShouldHandleReopen`), or via `✨` → **Show Control Panel...**. Provides:
  - Live IINACT status, connected overlay count, and filtered/dropped log telemetry.
  - **Unlock/Lock Overlays (`⌃⌥⌘L`)**, one-click **Cactbot Settings** (`CactbotConfigWindowController` loading `ui/config/config.html` in a normal interactive `920×700` window via `:10502`), and **+ Add Overlay** (with presets for Cactbot Raidboss/Jobs/Oopsy, Kagerou, Horizon, or Custom URL).
  - Per-overlay rows with Enable checkbox, live **Opacity** slider (`20–100%`), live **Zoom** selector (`75–150%`), and Remove (`✕`) button.
  - **Native macOS TTS (`TTSManager.swift`):** Toggle + installed macOS voice picker (prioritizing English Enhanced/Premium voices) + **Test Voice** button. Intercepts BOTH OverlayPlugin WS `cactbotSay`/`say` RPC calls (in `BuiltInProxy`, acking `rseq` locally so Wine SAPI doesn't double-speak) AND WebKit `window.speechSynthesis.speak` (via `.atDocumentStart` `WKUserScript` → `aetherTTS` `WKScriptMessageHandler`).
  - **Offline Local Cactbot Hosting:** Folder picker (`staticCactbotDir`) serving `/cactbot/*` from disk with canonical path-traversal rejection (`403 Forbidden`); when set, `OverlayURLResolver` automatically redirects `overlayplugin.github.io/cactbot/*` URLs to `http://127.0.0.1:<port>/cactbot/*`.
  - **Launch at Login:** Backed by `SMAppService.mainApp`.
- **Global Lock/Unlock Hotkey (`HotkeyManager.swift`):** Carbon `RegisterEventHotKey` (`Ctrl+Opt+Cmd+L` / `⌃⌥⌘L`) works even while FFXIV has focus without Accessibility permissions.
- **Live Config Hot-Reload (`ConfigWatcher` in `Config.swift`):** Watches `~/.config/aether-glass/` via `DispatchSource.makeFileSystemObjectSource` (debounced 350 ms, ignoring self-saves within 1.0 s) so external edits to `config.json` apply immediately.
- **Smart Space & Multi-Monitor Auto-Hide:** `AppDelegate` subscribes to `didActivateApplicationNotification`, `activeSpaceDidChangeNotification`, `didHideApplicationNotification`, `didUnhideApplicationNotification`, plus a 1 s visibility poll when Auto-Hide is enabled:
  - If `!config.autoHideWhenInactive || !isLocked`: show all enabled overlays (`panel.orderFrontRegardless()`).
  - Otherwise, overlays are shown whenever **either** (a) `frontmostApplication` matches `config.gameAppHints`, **or** (b) `isGameVisibleOnCurrentSpace()` finds an on-screen `layer == 0` game viewport (`>= 640×360`) on the current macOS Space that is not covered (≥ 35% overlap) by a non-game, non-AetherGlass window on the same monitor.
  - Result: overlays stay visible over FFXIV while you click Discord/Chrome/AetherGlass Control Panel on a second monitor, and auto-hide cleanly when you swipe to another Space, cover FFXIV with another app on the same monitor, or close/minimize FFXIV.

---

## 4. Configuration Schema (`~/.config/aether-glass/config.json`)

Defined in [`macos/Sources/Config.swift`](../macos/Sources/Config.swift). Auto-created on first launch with pretty-printed, sorted keys using atomic writes.

```json
{
  "autoHideWhenInactive": true,
  "gameAppHints": [
    "XIV on Mac",
    "ffxiv_dx11",
    "Wine",
    "wine64-preloader"
  ],
  "overlays": [
    {
      "enabled": true,
      "height": 520,
      "id": "cactbot-raidboss",
      "name": "Cactbot Raidboss",
      "url": "https://overlayplugin.github.io/cactbot/ui/raidboss/raidboss.html?OVERLAY_WS=ws://127.0.0.1:10502/ws",
      "width": 680,
      "x": 240,
      "y": 160,
      "zoom": 1.0
    },
    {
      "enabled": false,
      "height": 240,
      "id": "kagerou-dps",
      "name": "DPS Meter (Kagerou)",
      "url": "https://hibiyasleep.github.io/kagerou/overlay/?HOST_PORT=ws://127.0.0.1:10502/ws/raw",
      "width": 340,
      "x": 960,
      "y": 160,
      "zoom": 1.0
    }
  ],
  "proxyPort": 10502,
  "staticCactbotDir": null,
  "upstreamWS": "ws://127.0.0.1:10501/ws"
}
```

| Field | Type | Default | Meaning |
| :--- | :--- | :--- | :--- |
| `upstreamWS` | `String` | `"ws://127.0.0.1:10501/ws"` | IINACT OverlayPlugin WebSocket endpoint |
| `proxyPort` | `Int` | `10502` | Local TCP port for `aether-proxy` / `BuiltInProxy` |
| `staticCactbotDir` | `String?` | `null` | Optional path to local cactbot `dist/` directory (served at `/cactbot/*` by Rust `aether-proxy`) |
| `autoHideWhenInactive` | `Bool` | `false` | Hide overlays when FFXIV / XIV on Mac is not frontmost (off by default so dual-monitor users keep overlays visible over FFXIV while using other apps on a second monitor) |
| `gameAppHints` | `[String]` | `["XIV on Mac", "ffxiv_dx11", "Wine", "wine64-preloader"]` | Substrings matched against frontmost app name & bundle ID |
| `nativeTTS` | `Bool?` | `true` | Route Cactbot TTS (`cactbotSay` + `speechSynthesis`) through native macOS `AVSpeechSynthesizer` |
| `ttsVoice` | `String?` | `null` | Optional `AVSpeechSynthesisVoice.identifier` (null = system default) |
| `ttsRate` | `Double?` | `0.52` | Speech rate (`0.1`–`0.9`, Apple `AVSpeechUtterance` scale) |
| `ttsVolume` | `Double?` | `1.0` | Speech volume (`0.0`–`1.0`) |
| `overlays[]` | `[OverlayConfig]` | Raidboss (enabled), Kagerou (disabled) | List of floating overlay windows (`id`, `name`, `url`, `enabled`, `x`, `y`, `width`, `height`, `zoom`, optional `opacity`, optional `alwaysInteractive`) |

Clicking **Reload All Overlays** (`Cmd+R` in menu) reloads `config.json` from disk, rebuilds overlay controllers, and refreshes visibility.

---

## 5. Built-In Swift Fallback Proxy Implementation Notes (`BuiltInProxy.swift`)

When the external Rust `aether-proxy` binary is not bundled, `ProxyManager` launches `BuiltInProxy` in-process:
- **Transport:** `NWListener` (TCP, `allowLocalEndpointReuse = true`) + manual HTTP/1.1 router (`/health`, `/stats`, `/ws`, `/ws/raw`) + RFC 6455 WebSocket upgrade (`CryptoKit.Insecure.SHA1` + Base64).
- **Upstream:** `URLSession.shared.webSocketTask(with:)` per client session.
- **Lifecycle / ARC Invariant (CRITICAL):** Active `BuiltInWSSession` instances MUST be retained in `BuiltInProxy.sessions: [ObjectIdentifier: BuiltInWSSession]` (guarded by `NSLock`) and removed only inside `closeBoth()`. Because all async receive closures capture `[weak self]`, dropping the strong reference in `BuiltInProxy` causes immediate deallocation and dead sockets.
- **Buffer Slicing Invariant (CRITICAL):** `BuiltInWSSession.processClientBuffer()` MUST index using `let base = readBuffer.startIndex` and compact via `readBuffer = Data(readBuffer.dropFirst(totalLen))` to prevent Swift `Data` non-zero `startIndex` out-of-bounds traps on multi-frame streams.
- **Clean Shutdown:** `closeBoth()` enqueues an RFC 6455 Close frame (`0x88, 0x00`) on the serial `clientQueue` and cancels `clientConn` in its `.contentProcessed` callback so all prior frames flush cleanly to the client.
- **Upstream Reachability Probe:** A 2-second `DispatchSourceTimer` runs a 500 ms TCP connect probe to `upstreamHost:upstreamPort`. Session EOFs do not clobber `upstreamReachable` (the probe owns that state).

---

## 6. Swift 6 Concurrency Standards

All Swift code targets **Swift 6 strict concurrency** with zero warnings:
- `AppDelegate`, `OverlayWindowController`, and `ProxyManager` are `@MainActor`-isolated.
- Top-level entry point in [`macos/Sources/main.swift`](../macos/Sources/main.swift) wraps app bootstrap in `MainActor.assumeIsolated { ... }`.
- `BuiltInProxy` and `BuiltInWSSession` are `@unchecked Sendable` with explicit `NSLock` / serial `DispatchQueue` synchronization.
