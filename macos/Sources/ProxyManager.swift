import Foundation

struct ProxyStats: Decodable {
    let upstream: String
    let upstream_reachable: Bool
    let active_clients: Int
    let total_log_lines: UInt64
    let forwarded_log_lines: UInt64
    let dropped_log_lines: UInt64
    let drop_ratio_pct: Double
}

@MainActor
final class ProxyManager {
    private var process: Process?
    private var builtInProxy: BuiltInProxy?
    private var directTapTask: URLSessionWebSocketTask?
    private var directTapPingTimer: Timer?
    private var directTapEnabled = false
    private var isStopping = false
    private var lastUpstreamReachable = false
    private var lastTrackSelfEnabled = true
    private var lastTrackSelfPlayerId: String?
    private var pollTimer: Timer?
    private var pollInterval: TimeInterval = 2.0
    private var config: AppConfig
    var onStatsUpdate: ((ProxyStats?) -> Void)?
    var onNativeTTS: ((String) -> Void)?
    var onEngineEvent: ((String) -> Void)?

    init(config: AppConfig) {
        self.config = config
    }

    func setStatsPollingFast(_ fast: Bool) {
        let target: TimeInterval = fast ? 2.0 : 10.0
        guard abs(target - pollInterval) > 0.1 else { return }
        pollInterval = target
        if pollTimer != nil {
            startPolling()
        }
    }

    func requestEndEncounter() {
        directTapTask?.send(.string(#"{"call":"requestEnd"}"#)) { _ in }
    }

    func updateConfig(_ newConfig: AppConfig) {
        self.config = newConfig
        builtInProxy?.updateRuntimeOptions(
            staticDir: newConfig.staticCactbotDir,
            interceptTTS: newConfig.resolvedNativeTTS
        )
        syncTrackSelf(enabled: newConfig.resolvedRotationCoachEnabled, playerId: nil)
    }

    /// Synchronizes local-player rotation filter (`track_self` + `player_id`) with both
    /// external Rust `aether-proxy` (`/config`) and in-process `BuiltInProxy`.
    func syncTrackSelf(enabled: Bool, playerId: String?) {
        lastTrackSelfEnabled = enabled
        if let pid = playerId, !pid.isEmpty {
            lastTrackSelfPlayerId = pid
        }
        let effectivePid = playerId ?? lastTrackSelfPlayerId
        builtInProxy?.updateTrackSelf(enabled: enabled, playerId: effectivePid)
        var comps = URLComponents()
        comps.scheme = "http"
        comps.host = "127.0.0.1"
        comps.port = config.proxyPort
        comps.path = "/config"
        var items = [URLQueryItem(name: "track_self", value: enabled ? "1" : "0")]
        if let pid = effectivePid, !pid.isEmpty {
            items.append(URLQueryItem(name: "player_id", value: pid))
        }
        comps.queryItems = items
        guard let url = comps.url else { return }
        var req = URLRequest(url: url)
        req.httpMethod = "POST"
        req.timeoutInterval = 2.0
        URLSession.shared.dataTask(with: req) { _, _, _ in }.resume()
    }

    var isUsingExternalRustProxy: Bool {
        process != nil && process?.isRunning == true
    }

    /// Maintains a direct lightweight WS tap to IINACT when running Native HUD / Native DPS
    /// without an in-process BuiltInProxy event callback (or when external Rust aether-proxy is active).
    func setDirectEngineTapEnabled(_ enabled: Bool) {
        directTapEnabled = enabled
        if !enabled {
            directTapPingTimer?.invalidate()
            directTapPingTimer = nil
            directTapTask?.cancel(with: .goingAway, reason: nil)
            directTapTask = nil
        } else if directTapTask == nil {
            connectDirectTap()
        }
    }

    private func reconnectDirectTap(reason: String) {
        guard directTapEnabled else { return }
        NSLog("AetherGlass: reconnecting direct engine tap (%@)", reason)
        directTapPingTimer?.invalidate()
        directTapPingTimer = nil
        directTapTask?.cancel(with: .goingAway, reason: nil)
        directTapTask = nil
        connectDirectTap()
    }

    private func connectDirectTap() {
        guard directTapEnabled, let url = URL(string: "ws://127.0.0.1:\(config.proxyPort)/ws") else { return }
        let task = URLSession.shared.webSocketTask(with: url)
        self.directTapTask = task
        task.resume()
        let sub = #"{"call":"subscribe","events":["LogLine","ChangeZone","ChangePrimaryPlayer","PartyChanged","CombatData","onPlayerChangedEvent"]}"#
        task.send(.string(sub)) { _ in }
        let seedReq = #"{"call":"getCombatants","rseq":"aether-seed-combatants"}"#
        task.send(.string(seedReq)) { _ in }
        syncTrackSelf(enabled: lastTrackSelfEnabled, playerId: lastTrackSelfPlayerId)
        startDirectTapHeartbeat(for: task)
        receiveDirectTapLoop(task: task)
    }

    private func startDirectTapHeartbeat(for task: URLSessionWebSocketTask) {
        directTapPingTimer?.invalidate()
        let timer = Timer.scheduledTimer(withTimeInterval: 15.0, repeats: true) { [weak self, weak task] _ in
            Task { @MainActor [weak self] in
                guard let self, let task, self.directTapTask === task else { return }
                task.sendPing { [weak self, weak task] err in
                    if err != nil {
                        Task { @MainActor [weak self] in
                            guard let self, let task, self.directTapTask === task else { return }
                            self.reconnectDirectTap(reason: "WS ping failed")
                        }
                    }
                }
            }
        }
        timer.tolerance = 2.0
        directTapPingTimer = timer
    }

    private func receiveDirectTapLoop(task: URLSessionWebSocketTask) {
        task.receive { [weak self] result in
            Task { @MainActor [weak self] in
                guard let self, self.directTapTask === task else { return }
                switch result {
                case .success(let msg):
                    if case .string(let text) = msg {
                        self.onEngineEvent?(text)
                        if text.contains("\"ChangeZone\"") {
                            task.send(.string(#"{"call":"getCombatants","rseq":"aether-seed-combatants"}"#)) { _ in }
                        }
                    }
                    self.receiveDirectTapLoop(task: task)
                case .failure:
                    self.directTapTask = nil
                    if self.directTapEnabled {
                        DispatchQueue.main.asyncAfter(deadline: .now() + 2.0) { [weak self] in
                            Task { @MainActor [weak self] in
                                self?.connectDirectTap()
                            }
                        }
                    }
                }
            }
        }
    }

    private func resolveProxyBinary() -> URL? {
        let fm = FileManager.default
        // 1. Bundled inside AetherGlass.app/Contents/MacOS/aether-proxy
        let bundled = Bundle.main.bundleURL
            .appendingPathComponent("Contents/MacOS/aether-proxy")
        if fm.isExecutableFile(atPath: bundled.path) {
            return bundled
        }
        // 2. Sibling executable (when running unbundled binary)
        let sibling = URL(fileURLWithPath: CommandLine.arguments[0])
            .deletingLastPathComponent()
            .appendingPathComponent("aether-proxy")
        if fm.isExecutableFile(atPath: sibling.path) {
            return sibling
        }
        // 3. Optional developer repo fallback via AETHER_GLASS_REPO env var
        if let repo = ProcessInfo.processInfo.environment["AETHER_GLASS_REPO"], !repo.isEmpty {
            let repoFallback = URL(fileURLWithPath: repo)
                .appendingPathComponent("proxy/target/release/aether-proxy")
            if fm.isExecutableFile(atPath: repoFallback.path) {
                return repoFallback
            }
        }
        return nil
    }

    /// Terminates any orphaned `aether-proxy` left behind by a prior crash/pkill so port 10502 is cleanly reclaimed.
    private func reapStaleProxyProcesses() {
        let reaper = Process()
        reaper.executableURL = URL(fileURLWithPath: "/usr/bin/pkill")
        reaper.arguments = ["-x", "aether-proxy"]
        reaper.standardOutput = FileHandle.nullDevice
        reaper.standardError = FileHandle.nullDevice
        try? reaper.run()
        reaper.waitUntilExit()
    }

    func start() {
        guard process == nil && builtInProxy == nil else { return }
        isStopping = false
        if let binaryURL = resolveProxyBinary() {
            reapStaleProxyProcesses()
            let proc = Process()
            proc.executableURL = binaryURL
            var args = [
                "--listen", "127.0.0.1:\(config.proxyPort)",
                "--upstream", config.upstreamWS,
                "--parent-pid", "\(ProcessInfo.processInfo.processIdentifier)",
            ]
            if let staticDir = config.staticCactbotDir, !staticDir.isEmpty {
                args.append(contentsOf: ["--static-dir", staticDir])
            }
            proc.arguments = args
            proc.standardOutput = FileHandle.nullDevice
            proc.standardError = FileHandle.standardError
            proc.terminationHandler = { [weak self] terminated in
                Task { @MainActor [weak self] in
                    guard let self, !self.isStopping, self.process === terminated else { return }
                    NSLog("AetherGlass: aether-proxy exited unexpectedly (status %d); restarting in 1.5s", terminated.terminationStatus)
                    self.process = nil
                    DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) { [weak self] in
                        Task { @MainActor [weak self] in
                            guard let self, !self.isStopping else { return }
                            self.start()
                            if self.directTapEnabled {
                                self.reconnectDirectTap(reason: "proxy restarted")
                            }
                        }
                    }
                }
            }

            do {
                try proc.run()
                self.process = proc
                NSLog("AetherGlass: launched Rust aether-proxy (pid %d) on 127.0.0.1:%d", proc.processIdentifier, config.proxyPort)
                startPolling()
                return
            } catch {
                NSLog("AetherGlass: failed to launch aether-proxy (%@); falling back to built-in proxy", error.localizedDescription)
            }
        }

        // Seamless native fallback when external Rust `aether-proxy` binary is not bundled
        let ttsBridge: @Sendable (String) -> Void = { [weak self] text in
            Task { @MainActor [weak self] in
                self?.onNativeTTS?(text)
            }
        }
        let engineBridge: @Sendable (String) -> Void = { [weak self] text in
            Task { @MainActor [weak self] in
                self?.onEngineEvent?(text)
            }
        }
        let fallback = BuiltInProxy(
            port: config.proxyPort,
            upstreamWS: config.upstreamWS,
            staticDir: config.staticCactbotDir,
            interceptTTS: config.resolvedNativeTTS,
            onInterceptTTS: ttsBridge,
            onFilteredEvent: engineBridge
        )
        do {
            try fallback.start()
            self.builtInProxy = fallback
        } catch {
            NSLog("AetherGlass: built-in proxy failed to start: %@", error.localizedDescription)
        }
        startPolling()
    }

    func stop() {
        isStopping = true
        setDirectEngineTapEnabled(false)
        pollTimer?.invalidate()
        pollTimer = nil
        if let proc = process, proc.isRunning {
            proc.terminate()
            proc.waitUntilExit()
        }
        process = nil
        builtInProxy?.stop()
        builtInProxy = nil
    }

    private func startPolling() {
        pollTimer?.invalidate()
        let port = config.proxyPort
        let interval = pollInterval
        pollTimer = Timer.scheduledTimer(withTimeInterval: interval, repeats: true) { [weak self] _ in
            Task { @MainActor [weak self] in
                await self?.fetchStats(port: port)
            }
        }
        Task { @MainActor [weak self] in
            await self?.fetchStats(port: port)
        }
    }

    private func fetchStats(port: Int) async {
        guard let url = URL(string: "http://127.0.0.1:\(port)/stats") else { return }
        var req = URLRequest(url: url)
        req.timeoutInterval = 1.0
        do {
            let (data, _) = try await URLSession.shared.data(for: req)
            let stats = try JSONDecoder().decode(ProxyStats.self, from: data)
            let wasReachable = lastUpstreamReachable
            lastUpstreamReachable = stats.upstream_reachable
            // Auto-heal after FFXIV/IINACT restarts or silent WS drop:
            // 1) Upstream just transitioned unreachable -> reachable, OR
            // 2) Upstream is reachable while our direct tap shows 0 active proxy clients.
            if directTapEnabled && stats.upstream_reachable {
                if !wasReachable || stats.active_clients == 0 {
                    reconnectDirectTap(reason: !wasReachable ? "IINACT came online" : "0 active proxy clients")
                }
            }
            onStatsUpdate?(stats)
        } catch {
            lastUpstreamReachable = false
            onStatsUpdate?(nil)
        }
    }
}
