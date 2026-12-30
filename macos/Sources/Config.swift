import Foundation

struct OverlayConfig: Codable, Identifiable {
    var id: String
    var name: String
    var url: String
    var enabled: Bool
    var x: Double
    var y: Double
    var width: Double
    var height: Double
    var zoom: Double
    var opacity: Double?
    var alwaysInteractive: Bool?

    var resolvedOpacity: Double {
        min(max(opacity ?? 1.0, 0.15), 1.0)
    }

    var resolvedAlwaysInteractive: Bool {
        alwaysInteractive ?? false
    }
}

struct AppConfig: Codable {
    var upstreamWS: String
    var proxyPort: Int
    var staticCactbotDir: String?
    var autoHideWhenInactive: Bool
    var gameAppHints: [String]
    var nativeTTS: Bool?
    var ttsVoice: String?
    var ttsRate: Double?
    var ttsVolume: Double?
    var nativeChimes: Bool?
    var chimesVolume: Double?
    var raidbossMode: String?
    var hudX: Double?
    var hudY: Double?
    var hudWidth: Double?
    var hudHeight: Double?
    var hudOpacity: Double?
    var nativeDPSEnabled: Bool?
    var dpsAutoHideOutOfCombat: Bool?
    var dpsShowHPS: Bool?
    var dpsX: Double?
    var dpsY: Double?
    var dpsWidth: Double?
    var dpsHeight: Double?
    var dpsOpacity: Double?
    var bossCastbarEnabled: Bool?
    var raidSuiteEnabled: Bool?
    var stanceWatchdogEnabled: Bool?
    var esunaTTSHintEnabled: Bool?
    var raidSuiteX: Double?
    var raidSuiteY: Double?
    var raidSuiteWidth: Double?
    var raidSuiteHeight: Double?
    var raidSuiteOpacity: Double?
    var rotationCoachEnabled: Bool?
    var rotationCoachX: Double?
    var rotationCoachY: Double?
    var rotationCoachWidth: Double?
    var rotationCoachHeight: Double?
    var rotationCoachOpacity: Double?
    var controlPanelX: Double?
    var controlPanelY: Double?
    var controlPanelVisible: Bool?
    var crafterLevel: Int?
    var crafterCraftsmanship: Int?
    var crafterControl: Int?
    var crafterCP: Int?
    var crafterManipulation: Bool?
    var crafterSpecialist: Bool?
    var overlays: [OverlayConfig]

    var resolvedNativeTTS: Bool { nativeTTS ?? true }
    var resolvedTTSRate: Double { ttsRate ?? 0.52 }
    var resolvedTTSVolume: Double { ttsVolume ?? 1.0 }
    var resolvedNativeChimes: Bool { nativeChimes ?? true }
    var resolvedChimesVolume: Double { chimesVolume ?? 0.65 }
    var resolvedRaidbossMode: String { raidbossMode ?? "hybrid" }
    var resolvedHudFrame: (x: Double, y: Double, w: Double, h: Double) {
        (hudX ?? 940, hudY ?? 760, hudWidth ?? 540, hudHeight ?? 360)
    }
    var resolvedHudOpacity: Double { min(max(hudOpacity ?? 0.96, 0.2), 1.0) }
    var resolvedNativeDPSEnabled: Bool { nativeDPSEnabled ?? false }
    var resolvedDPSAutoHideOutOfCombat: Bool { dpsAutoHideOutOfCombat ?? false }
    var resolvedDPSShowHPS: Bool { dpsShowHPS ?? false }
    var resolvedDPSFrame: (x: Double, y: Double, w: Double, h: Double) {
        (dpsX ?? 40, dpsY ?? 60, dpsWidth ?? 380, dpsHeight ?? 240)
    }
    var resolvedDPSOpacity: Double { min(max(dpsOpacity ?? 0.94, 0.2), 1.0) }
    var resolvedBossCastbarEnabled: Bool { bossCastbarEnabled ?? true }
    var resolvedRaidSuiteEnabled: Bool { raidSuiteEnabled ?? true }
    var resolvedStanceWatchdogEnabled: Bool { stanceWatchdogEnabled ?? true }
    var resolvedEsunaTTSHintEnabled: Bool { esunaTTSHintEnabled ?? true }
    var resolvedRaidSuiteFrame: (x: Double, y: Double, w: Double, h: Double) {
        (raidSuiteX ?? 40, raidSuiteY ?? 340, raidSuiteWidth ?? 290, raidSuiteHeight ?? 260)
    }
    var resolvedRaidSuiteOpacity: Double { min(max(raidSuiteOpacity ?? 0.94, 0.2), 1.0) }
    var resolvedRotationCoachEnabled: Bool { rotationCoachEnabled ?? true }
    var resolvedRotationCoachFrame: (x: Double, y: Double, w: Double, h: Double) {
        (rotationCoachX ?? 420, rotationCoachY ?? 240, rotationCoachWidth ?? 500, rotationCoachHeight ?? 150)
    }
    var resolvedRotationCoachOpacity: Double { min(max(rotationCoachOpacity ?? 0.95, 0.2), 1.0) }

    static var configDirectory: URL {
        FileManager.default.homeDirectoryForCurrentUser
            .appendingPathComponent(".config", isDirectory: true)
            .appendingPathComponent("aether-glass", isDirectory: true)
    }

    static var configFileURL: URL {
        configDirectory.appendingPathComponent("config.json")
    }

    @MainActor static var lastSelfSaveAt: Date = .distantPast

    static func defaultConfig() -> AppConfig {
        AppConfig(
            upstreamWS: "ws://127.0.0.1:10501/ws",
            proxyPort: 10502,
            staticCactbotDir: nil,
            autoHideWhenInactive: false,
            gameAppHints: ["XIV on Mac", "ffxiv_dx11", "Wine", "wine64-preloader"],
            nativeTTS: true,
            ttsVoice: nil,
            ttsRate: 0.52,
            ttsVolume: 1.0,
            nativeChimes: true,
            chimesVolume: 0.65,
            raidbossMode: "hybrid",
            hudX: 940,
            hudY: 760,
            hudWidth: 540,
            hudHeight: 360,
            hudOpacity: 0.96,
            nativeDPSEnabled: false,
            dpsAutoHideOutOfCombat: false,
            dpsShowHPS: false,
            dpsX: 40,
            dpsY: 60,
            dpsWidth: 380,
            dpsHeight: 240,
            dpsOpacity: 0.94,
            bossCastbarEnabled: true,
            raidSuiteEnabled: true,
            stanceWatchdogEnabled: true,
            esunaTTSHintEnabled: true,
            raidSuiteX: 40,
            raidSuiteY: 340,
            raidSuiteWidth: 290,
            raidSuiteHeight: 260,
            raidSuiteOpacity: 0.94,
            rotationCoachEnabled: true,
            rotationCoachX: 420,
            rotationCoachY: 240,
            rotationCoachWidth: 500,
            rotationCoachHeight: 150,
            rotationCoachOpacity: 0.95,
            controlPanelX: nil,
            controlPanelY: nil,
            controlPanelVisible: true,
            crafterLevel: 100,
            crafterCraftsmanship: 5300,
            crafterControl: 4950,
            crafterCP: 690,
            crafterManipulation: true,
            crafterSpecialist: false,
            overlays: [
                OverlayConfig(
                    id: "cactbot-raidboss",
                    name: "Cactbot Raidboss",
                    url: "https://overlayplugin.github.io/cactbot/ui/raidboss/raidboss.html?OVERLAY_WS=ws://127.0.0.1:10502/ws",
                    enabled: true,
                    x: 240,
                    y: 160,
                    width: 680,
                    height: 520,
                    zoom: 1.0,
                    opacity: 1.0,
                    alwaysInteractive: false
                ),
                OverlayConfig(
                    id: "kagerou-dps",
                    name: "DPS Meter (Kagerou)",
                    url: "https://hibiyasleep.github.io/kagerou/overlay/?HOST_PORT=ws://127.0.0.1:10502",
                    enabled: false,
                    x: 960,
                    y: 160,
                    width: 340,
                    height: 240,
                    zoom: 1.0,
                    opacity: 1.0,
                    alwaysInteractive: false
                ),
            ]
        )
    }

    @MainActor
    static func load() -> AppConfig {
        let fm = FileManager.default
        if fm.fileExists(atPath: configFileURL.path),
           let data = try? Data(contentsOf: configFileURL),
           let decoded = try? JSONDecoder().decode(AppConfig.self, from: data) {
            return decoded
        }
        let cfg = defaultConfig()
        cfg.save()
        return cfg
    }

    @MainActor
    func save() {
        let fm = FileManager.default
        try? fm.createDirectory(at: Self.configDirectory, withIntermediateDirectories: true)
        let encoder = JSONEncoder()
        encoder.outputFormatting = [.prettyPrinted, .sortedKeys]
        if let data = try? encoder.encode(self) {
            Self.lastSelfSaveAt = Date()
            try? data.write(to: Self.configFileURL, options: .atomic)
        }
    }
}

/// Watches `~/.config/aether-glass/` for external edits to `config.json` (handling atomic writes)
/// and triggers a debounced reload on the main actor.
@MainActor
final class ConfigWatcher {
    private var dirFD: Int32 = -1
    private var source: DispatchSourceFileSystemObject?
    private var debounceWork: DispatchWorkItem?
    private var lastContent: Data?
    private let onExternalChange: @MainActor () -> Void

    init(onExternalChange: @escaping @MainActor () -> Void) {
        self.onExternalChange = onExternalChange
    }

    func start() {
        stop()
        let dirURL = AppConfig.configDirectory
        try? FileManager.default.createDirectory(at: dirURL, withIntermediateDirectories: true)
        lastContent = try? Data(contentsOf: AppConfig.configFileURL)

        let fd = open(dirURL.path, O_EVTONLY)
        guard fd >= 0 else { return }
        self.dirFD = fd

        let src = DispatchSource.makeFileSystemObjectSource(
            fileDescriptor: fd,
            eventMask: [.write, .rename, .attrib],
            queue: DispatchQueue.global(qos: .utility)
        )
        src.setEventHandler { [weak self] in
            Task { @MainActor [weak self] in
                self?.scheduleCheck()
            }
        }
        src.setCancelHandler {
            close(fd)
        }
        src.resume()
        self.source = src
    }

    func stop() {
        debounceWork?.cancel()
        debounceWork = nil
        source?.cancel()
        source = nil
        dirFD = -1
    }

    private func scheduleCheck() {
        debounceWork?.cancel()
        let work = DispatchWorkItem { [weak self] in
            Task { @MainActor [weak self] in
                self?.checkForChange()
            }
        }
        debounceWork = work
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.35, execute: work)
    }

    private func checkForChange() {
        if Date().timeIntervalSince(AppConfig.lastSelfSaveAt) < 1.0 {
            lastContent = try? Data(contentsOf: AppConfig.configFileURL)
            return
        }
        guard let current = try? Data(contentsOf: AppConfig.configFileURL) else { return }
        guard current != lastContent else { return }
        lastContent = current
        NSLog("AetherGlass: detected external config.json change; hot-reloading.")
        onExternalChange()
    }
}
