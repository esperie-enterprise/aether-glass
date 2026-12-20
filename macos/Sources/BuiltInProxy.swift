import CryptoKit
import Foundation
import Network

/// Zero-regex O(1) log line filter matching `proxy/src/filter.rs`.
enum LogFilter {
    private static let keptPlayerCasts: Set<String> = [
        "7D", "AD", "E13", "5EDF", "1D63", "478D", // Raises
    ]

    private static let keptPlayerAbilities: Set<String> = [
        // Role utility & interrupts
        "1D6D", "1D71", "1D6F", "1D7D", "1D88", "1D72", "1D7F", "1D90",
        // Tank party mitigations
        "DD4", "1CD9", "1CDC", "4057", "3F20",
        // Healer party mitigations
        "4098", "6506", "BC", "650C", "E01", "E1D", "40AF", "90A7", "5EEA", "5EF6", "5EF7", "90AB",
        // DPS party mitigations
        "1CED", "41F9", "3E8C", "6501",
        // 2-minute raid buffs
        "DE5", "1CE4", "905D", "8C8", "5F55", "76", "64B9", "3E84", "3F44", "64C9", "1D60", "8773", "40A8", "1D0C",
        // Raises & role stances/partners
        "7D", "AD", "E13", "5EDF", "1D63", "478D",
        "1C", "30", "E2D", "3F0E", "5EDD", "3E86",
    ]

    private static let keptPlayerEffects: Set<String> = [
        // Tank stances & partner buffs
        "4F", "5B", "2E7", "729", "A2C", "A2D", "71F", "720",
        // Active party/role mitigations
        "4A9", "835", "4AB", "889", "4B3", "7C4", "72F", "766", "A3A", "BBB",
        "750", "751", "12A", "12B", "A4D", "A4E", "78E", "79F", "722", "A93", "A97", "F38",
        // Raise / Transcendent
        "94", "1A2",
    ]

    private static let keptChatCodes: Set<String> = [
        "0839", "0044", "0039", "003D", "00B9", "0038", "003E", "083B", "001D",
    ]

    private static let droppedLineTypes: Set<String> = [
        "24", "31", "37", "42", "250", "251", "252", "270",
    ]

    @inline(__always)
    private static func isLowHP(_ s: String) -> Bool {
        !s.isEmpty && s.count <= 2 && s != "0" && s.allSatisfy(\.isNumber)
    }

    @inline(__always)
    private static func isPlayerId(_ id: String) -> Bool {
        id.count == 8 && id.hasPrefix("10")
    }

    static func shouldForwardFields(_ fields: [String], selfPlayerId: String? = nil) -> Bool {
        guard let code = fields.first else { return true }
        if droppedLineTypes.contains(code) { return false }

        switch code {
        case "00":
            return fields.count > 2 && keptChatCodes.contains(fields[2])
        case "20":
            if fields.count > 2 && isPlayerId(fields[2]) {
                if let pid = selfPlayerId, fields[2].caseInsensitiveCompare(pid) == .orderedSame {
                    return true
                }
                return fields.count > 4 && keptPlayerCasts.contains(fields[4])
            }
            return true
        case "263", "264", "271":
            return !(fields.count > 2 && isPlayerId(fields[2]))
        case "21", "22":
            if fields.count > 2 && isPlayerId(fields[2]) {
                if let pid = selfPlayerId, fields[2].caseInsensitiveCompare(pid) == .orderedSame {
                    return true
                }
                return fields.count > 4 && keptPlayerAbilities.contains(fields[4])
            }
            return true
        case "26", "30":
            if fields.count > 5 && isPlayerId(fields[5]) {
                if let pid = selfPlayerId {
                    if fields[5].caseInsensitiveCompare(pid) == .orderedSame
                        || (fields.count > 7 && fields[7].caseInsensitiveCompare(pid) == .orderedSame) {
                        return true
                    }
                }
                return fields.count > 2 && keptPlayerEffects.contains(fields[2])
            }
            return true
        case "38":
            return fields.count > 6 && isPlayerId(fields[2]) && (isLowHP(fields[5]) || isLowHP(fields[6]))
        case "39":
            return fields.count > 5 && isPlayerId(fields[2]) && (isLowHP(fields[4]) || isLowHP(fields[5]))
        case "261":
            let isChange = fields.count > 2 && fields[2] == "Change"
            let isPlayer = fields.count > 3 && isPlayerId(fields[3])
            return !(isChange && isPlayer)
        default:
            return true
        }
    }

    static func shouldForwardRawLine(_ raw: String, selfPlayerId: String? = nil) -> Bool {
        var fields: [String] = []
        fields.reserveCapacity(8)
        var start = raw.startIndex
        while fields.count < 8 {
            if let pipe = raw[start...].firstIndex(of: "|") {
                fields.append(String(raw[start..<pipe]))
                start = raw.index(after: pipe)
            } else {
                fields.append(String(raw[start...]))
                break
            }
        }
        return shouldForwardFields(fields, selfPlayerId: selfPlayerId)
    }

    /// Zero-JSON-allocation fast path extracting the first 8 string items from `"line":[...]`
    /// directly over UTF-8 bytes (~10x faster than JSONSerialization on the 90% dropped lines).
    private static func fastExtractLineFields(from text: String) -> [String]? {
        let utf8 = text.utf8
        guard let lineRange = text.range(of: "\"line\":[") else { return nil }
        var idx = lineRange.upperBound
        let end = text.endIndex
        var fields: [String] = []
        fields.reserveCapacity(8)

        while fields.count < 8 && idx < end {
            while idx < end && (utf8[idx] == 32 || utf8[idx] == 44 || utf8[idx] == 9) {
                idx = utf8.index(after: idx)
            }
            guard idx < end else { break }
            let ch = utf8[idx]
            if ch == 93 { break } // ']'
            guard ch == 34 else { return nil } // must start with '"'
            idx = utf8.index(after: idx)
            let start = idx
            while idx < end {
                let b = utf8[idx]
                if b == 92 { return nil } // escaped char -> fall back to JSONSerialization
                if b == 34 { break }      // closing '"'
                idx = utf8.index(after: idx)
            }
            guard idx < end else { return nil }
            fields.append(String(text[start..<idx]))
            idx = utf8.index(after: idx)
        }
        return fields.isEmpty ? nil : fields
    }

    static func extractPrimaryPlayerId(from text: String) -> String? {
        guard text.contains("ChangePrimaryPlayer") || text.contains("\"02\"") else { return nil }
        guard let data = text.data(using: .utf8),
              let obj = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
              let type = obj["type"] as? String
        else { return nil }
        if type == "ChangePrimaryPlayer" {
            if let num = obj["charID"] as? Int, num > 0 {
                return String(format: "%08X", num)
            }
        } else if type == "LogLine", let arr = obj["line"] as? [Any],
                  (arr.first as? String) == "02",
                  arr.count > 2,
                  let hex = arr[2] as? String,
                  isPlayerId(hex) {
            return hex.uppercased()
        }
        return nil
    }

    static func evaluateWSMessage(_ text: String, selfPlayerId: String? = nil) -> (forward: Bool, wasLogLine: Bool) {
        guard text.contains("\"LogLine\"") else { return (true, false) }

        // Fast zero-JSON path for standard OverlayPlugin `{"type":"LogLine","line":[...]}` messages
        if text.contains("\"type\":\"LogLine\""), let fields = fastExtractLineFields(from: text) {
            return (shouldForwardFields(fields, selfPlayerId: selfPlayerId), true)
        }

        guard let data = text.data(using: .utf8),
              let obj = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
              (obj["type"] as? String) == "LogLine"
        else {
            return (true, false)
        }

        if let arr = obj["line"] as? [Any] {
            let fields = arr.prefix(8).map { ($0 as? String) ?? "" }
            return (shouldForwardFields(fields, selfPlayerId: selfPlayerId), true)
        }
        if let raw = obj["rawLine"] as? String {
            return (shouldForwardRawLine(raw, selfPlayerId: selfPlayerId), true)
        }
        return (true, true)
    }
}

/// Lightweight in-process Swift WebSocket pre-filter proxy fallback.
/// Used automatically when the external Rust `aether-proxy` binary is not bundled yet.
final class BuiltInProxy: @unchecked Sendable {
    private let port: UInt16
    private let upstreamWS: String
    private let upstreamHost: String
    private let upstreamPort: UInt16
    private let queue = DispatchQueue(label: "dev.aetherglass.builtin-proxy", qos: .userInteractive)
    private var listener: NWListener?
    private var probeTimer: DispatchSourceTimer?

    private let lock = NSLock()
    private var sessions: [ObjectIdentifier: BuiltInWSSession] = [:]
    private var remoteCache: [String: (contentType: String, body: Data)] = [:]
    private var remoteCacheOrder: [String] = []
    private var remoteCacheBytes: Int = 0
    private static let maxRemoteCacheBytes = 16 * 1024 * 1024 // 16 MB cap
    private var staticDirURL: URL?
    private var interceptTTS: Bool = false
    private var onInterceptTTS: (@Sendable (String) -> Void)?
    private var onFilteredEvent: (@Sendable (String) -> Void)?
    private var upstreamReachable = false
    private var activeClients = 0
    private var totalLogLines: UInt64 = 0
    private var forwardedLogLines: UInt64 = 0
    private var droppedLogLines: UInt64 = 0
    private var trackSelf: Bool = true
    private var primaryPlayerId: String?

    init(
        port: Int,
        upstreamWS: String,
        staticDir: String? = nil,
        interceptTTS: Bool = false,
        onInterceptTTS: (@Sendable (String) -> Void)? = nil,
        onFilteredEvent: (@Sendable (String) -> Void)? = nil
    ) {
        self.port = UInt16(clamping: port)
        self.upstreamWS = upstreamWS
        let parsed = URL(string: upstreamWS)
        self.upstreamHost = parsed?.host ?? "127.0.0.1"
        self.upstreamPort = UInt16(parsed?.port ?? 10501)
        if let dir = staticDir, !dir.isEmpty {
            let expanded = (dir as NSString).expandingTildeInPath
            self.staticDirURL = URL(fileURLWithPath: expanded, isDirectory: true).standardizedFileURL
        }
        self.interceptTTS = interceptTTS
        self.onInterceptTTS = onInterceptTTS
        self.onFilteredEvent = onFilteredEvent
    }

    func updateTrackSelf(enabled: Bool, playerId: String? = nil) {
        lock.lock()
        trackSelf = enabled
        if let pid = playerId?.trimmingCharacters(in: .whitespacesAndNewlines).uppercased(),
           pid.count == 8, pid.hasPrefix("10") {
            primaryPlayerId = pid
        }
        lock.unlock()
    }

    fileprivate func activeSelfPlayerId(updatingFrom text: String) -> String? {
        if let extracted = LogFilter.extractPrimaryPlayerId(from: text) {
            lock.lock()
            primaryPlayerId = extracted
            let res = trackSelf ? extracted : nil
            lock.unlock()
            return res
        }
        lock.lock()
        let res = trackSelf ? primaryPlayerId : nil
        lock.unlock()
        return res
    }

    fileprivate func dispatchFilteredEvent(_ text: String) {
        onFilteredEvent?(text)
    }

    func updateRuntimeOptions(staticDir: String?, interceptTTS: Bool) {
        lock.lock()
        if let dir = staticDir, !dir.isEmpty {
            let expanded = (dir as NSString).expandingTildeInPath
            self.staticDirURL = URL(fileURLWithPath: expanded, isDirectory: true).standardizedFileURL
        } else {
            self.staticDirURL = nil
        }
        self.interceptTTS = interceptTTS
        lock.unlock()
    }

    fileprivate func tryInterceptClientTTS(_ jsonText: String) -> String? {
        lock.lock()
        let enabled = interceptTTS
        let handler = onInterceptTTS
        lock.unlock()
        guard enabled, let handler else { return nil }
        guard jsonText.contains("\"cactbotSay\"") || jsonText.contains("\"say\"") else { return nil }
        guard let data = jsonText.data(using: .utf8),
              let obj = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
              let call = obj["call"] as? String,
              (call == "cactbotSay" || call == "say"),
              let text = obj["text"] as? String
        else {
            return nil
        }
        handler(text)
        if let rseq = obj["rseq"] {
            if let rseqData = try? JSONSerialization.data(withJSONObject: ["rseq": rseq]),
               let rseqStr = String(data: rseqData, encoding: .utf8) {
                return rseqStr
            }
        }
        return "{}"
    }

    func start() throws {
        guard let nwPort = NWEndpoint.Port(rawValue: port) else { return }
        let params = NWParameters.tcp
        params.allowLocalEndpointReuse = true
        let l = try NWListener(using: params, on: nwPort)
        l.newConnectionHandler = { [weak self] conn in
            self?.handleConnection(conn)
        }
        l.start(queue: queue)
        self.listener = l
        startUpstreamProbe()
        NSLog("AetherGlass: started built-in Swift pre-filter proxy on 127.0.0.1:%u -> %@", port, upstreamWS)
    }

    func stop() {
        probeTimer?.cancel()
        probeTimer = nil
        listener?.cancel()
        listener = nil
    }

    func snapshotStats() -> ProxyStats {
        lock.lock()
        let reachable = upstreamReachable
        let clients = activeClients
        let total = totalLogLines
        let forwarded = forwardedLogLines
        let dropped = droppedLogLines
        lock.unlock()

        let ratio = total > 0 ? ((Double(dropped) / Double(total)) * 1000.0).rounded() / 10.0 : 0.0
        return ProxyStats(
            upstream: upstreamWS,
            upstream_reachable: reachable,
            active_clients: clients,
            total_log_lines: total,
            forwarded_log_lines: forwarded,
            dropped_log_lines: dropped,
            drop_ratio_pct: ratio
        )
    }

    private func recordLog(forwarded: Bool) {
        lock.lock()
        totalLogLines += 1
        if forwarded {
            forwardedLogLines += 1
        } else {
            droppedLogLines += 1
        }
        lock.unlock()
    }

    private func setReachable(_ val: Bool) {
        lock.lock()
        upstreamReachable = val
        lock.unlock()
    }

    private func adjustClients(_ delta: Int) {
        lock.lock()
        activeClients = max(0, activeClients + delta)
        lock.unlock()
    }

    private func startUpstreamProbe() {
        let timer = DispatchSource.makeTimerSource(queue: queue)
        timer.schedule(deadline: .now(), repeating: .seconds(2))
        timer.setEventHandler { [weak self] in
            self?.probeUpstreamOnce()
        }
        timer.resume()
        self.probeTimer = timer
    }

    private func probeUpstreamOnce() {
        guard let nwPort = NWEndpoint.Port(rawValue: upstreamPort) else { return }
        let conn = NWConnection(host: NWEndpoint.Host(upstreamHost), port: nwPort, using: .tcp)
        let probeQueue = DispatchQueue(label: "dev.aetherglass.probe")
        var settled = false
        let finish: (Bool) -> Void = { [weak self] ok in
            guard !settled else { return }
            settled = true
            self?.setReachable(ok)
            conn.cancel()
        }
        conn.stateUpdateHandler = { state in
            switch state {
            case .ready:
                finish(true)
            case .failed, .cancelled:
                finish(false)
            default:
                break
            }
        }
        conn.start(queue: probeQueue)
        probeQueue.asyncAfter(deadline: .now() + 0.5) {
            finish(false)
        }
    }

    private func handleConnection(_ conn: NWConnection) {
        let connQueue = DispatchQueue(label: "dev.aetherglass.client.\(UUID().uuidString)")
        conn.start(queue: connQueue)
        readHTTPHeader(conn: conn, buffer: Data(), queue: connQueue)
    }

    private func readHTTPHeader(conn: NWConnection, buffer: Data, queue: DispatchQueue) {
        conn.receive(minimumIncompleteLength: 1, maximumLength: 8192) { [weak self] data, _, isComplete, error in
            guard let self else { conn.cancel(); return }
            if error != nil || (data == nil && isComplete) {
                conn.cancel()
                return
            }
            var acc = buffer
            if let data { acc.append(data) }
            let delimiter = Data("\r\n\r\n".utf8)
            if let range = acc.range(of: delimiter) {
                let headerData = acc[..<range.lowerBound]
                let leftover = Data(acc[range.upperBound...])
                self.dispatchHTTP(conn: conn, headerData: headerData, leftover: leftover, queue: queue)
            } else if acc.count > 16384 {
                conn.cancel()
            } else {
                self.readHTTPHeader(conn: conn, buffer: acc, queue: queue)
            }
        }
    }

    private func dispatchHTTP(conn: NWConnection, headerData: Data, leftover: Data, queue: DispatchQueue) {
        guard let headerStr = String(data: headerData, encoding: .utf8) else {
            conn.cancel()
            return
        }
        let lines = headerStr.components(separatedBy: "\r\n")
        guard let requestLine = lines.first else { conn.cancel(); return }
        let parts = requestLine.split(separator: " ")
        guard parts.count >= 2 else { conn.cancel(); return }
        let rawPath = String(parts[1])
        let path = rawPath.split(separator: "?").first.map(String.init) ?? rawPath

        var headers: [String: String] = [:]
        for line in lines.dropFirst() {
            if let colon = line.firstIndex(of: ":") {
                let k = line[..<colon].trimmingCharacters(in: .whitespaces).lowercased()
                let v = line[line.index(after: colon)...].trimmingCharacters(in: .whitespaces)
                headers[k] = v
            }
        }

        if path == "/health" {
            sendHTTPResponse(conn: conn, status: "200 OK", contentType: "text/plain", body: Data("ok".utf8))
            return
        }
        if path == "/stats" {
            let stats = snapshotStats()
            let json = """
            {"upstream":"\(stats.upstream)","upstream_reachable":\(stats.upstream_reachable),"active_clients":\(stats.active_clients),"total_log_lines":\(stats.total_log_lines),"forwarded_log_lines":\(stats.forwarded_log_lines),"dropped_log_lines":\(stats.dropped_log_lines),"drop_ratio_pct":\(stats.drop_ratio_pct)}
            """
            sendHTTPResponse(conn: conn, status: "200 OK", contentType: "application/json", body: Data(json.utf8))
            return
        }
        if path == "/config" || path.hasPrefix("/config?") {
            if let comps = URLComponents(string: "http://127.0.0.1\(path)"), let items = comps.queryItems {
                var newEnabled: Bool?
                var newPid: String?
                for item in items {
                    if item.name == "track_self", let v = item.value?.lowercased() {
                        newEnabled = (v == "1" || v == "true" || v == "yes" || v == "on")
                    } else if item.name == "player_id", let v = item.value {
                        newPid = v
                    }
                }
                lock.lock()
                if let e = newEnabled { trackSelf = e }
                if let p = newPid?.trimmingCharacters(in: .whitespacesAndNewlines).uppercased(), p.count == 8, p.hasPrefix("10") {
                    primaryPlayerId = p
                }
                let curEnabled = trackSelf
                let curPid = primaryPlayerId
                lock.unlock()
                let pidJson = curPid.map { "\"\($0)\"" } ?? "null"
                sendHTTPResponse(conn: conn, status: "200 OK", contentType: "application/json", body: Data("{\"track_self\":\(curEnabled),\"player_id\":\(pidJson)}".utf8))
                return
            }
        }

        if path.hasPrefix("/cactbot/") || path == "/cactbot" {
            handleLocalStatic(conn: conn, path: path)
            return
        }

        if path.hasPrefix("/remote/") {
            handleRemoteProxy(conn: conn, path: path)
            return
        }

        let isFilteredWS = (path == "/ws")
        let isRawWS = (path == "/ws/raw" || path == "/MiniParse" || path == "/BeforeLogLineRead")
        if (isFilteredWS || isRawWS), let wsKey = headers["sec-websocket-key"] {
            let accept = computeWebSocketAccept(wsKey)
            var upgrade = "HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: \(accept)\r\n"
            if let proto = headers["sec-websocket-protocol"], let firstProto = proto.split(separator: ",").first {
                upgrade += "Sec-WebSocket-Protocol: \(firstProto.trimmingCharacters(in: .whitespaces))\r\n"
            }
            upgrade += "\r\n"
            let applyFilter = isFilteredWS
            let targetUpstream = resolveUpstreamURL(forClientPath: path)
            conn.send(content: Data(upgrade.utf8), completion: .contentProcessed { [weak self] err in
                guard let self, err == nil else { conn.cancel(); return }
                let session = BuiltInWSSession(
                    clientConn: conn,
                    clientQueue: queue,
                    upstreamWS: targetUpstream,
                    applyFilter: applyFilter,
                    initialLeftover: leftover,
                    proxy: self
                )
                self.registerSession(session)
                session.start()
            })
            return
        }

        sendHTTPResponse(conn: conn, status: "404 Not Found", contentType: "text/plain", body: Data("not found".utf8))
    }

    /// Serves local offline cactbot static files from `staticDirURL` at `/cactbot/*`
    /// with strict canonicalized path-traversal protection (parity with Rust ServeDir).
    private func handleLocalStatic(conn: NWConnection, path: String) {
        lock.lock()
        let baseDir = staticDirURL
        lock.unlock()
        guard let baseDir else {
            sendHTTPResponse(conn: conn, status: "404 Not Found", contentType: "text/plain", body: Data("staticCactbotDir not configured".utf8))
            return
        }

        var rel = path.hasPrefix("/cactbot/") ? String(path.dropFirst("/cactbot/".count)) : ""
        if rel.isEmpty || rel.hasSuffix("/") {
            rel += "index.html"
        }
        let decoded = rel.removingPercentEncoding ?? rel
        let candidate = baseDir.appendingPathComponent(decoded).standardizedFileURL
        let basePrefix = baseDir.path.hasSuffix("/") ? baseDir.path : baseDir.path + "/"
        guard candidate.path.hasPrefix(basePrefix) || candidate.path == baseDir.path else {
            sendHTTPResponse(conn: conn, status: "403 Forbidden", contentType: "text/plain", body: Data("forbidden".utf8))
            return
        }

        guard let data = try? Data(contentsOf: candidate) else {
            sendHTTPResponse(conn: conn, status: "404 Not Found", contentType: "text/plain", body: Data("not found".utf8))
            return
        }
        sendHTTPResponse(conn: conn, status: "200 OK", contentType: Self.guessContentType(for: candidate.path), body: data)
    }

    /// Proxies HTTPS overlay assets (e.g. `overlayplugin.github.io/cactbot/...`) over same-origin
    /// `http://127.0.0.1:<port>/remote/<host>/<path>` so WKWebView can connect to `ws://127.0.0.1:<port>/ws`
    /// without WebKit Mixed Content blocking.
    private func handleRemoteProxy(conn: NWConnection, path: String) {
        let stripped = String(path.dropFirst("/remote/".count))
        guard !stripped.isEmpty, let upstreamURL = URL(string: "https://\(stripped)") else {
            sendHTTPResponse(conn: conn, status: "400 Bad Request", contentType: "text/plain", body: Data("invalid remote url".utf8))
            return
        }

        let cacheKey = upstreamURL.absoluteString
        lock.lock()
        let cached = remoteCache[cacheKey]
        lock.unlock()
        if let cached {
            sendHTTPResponse(conn: conn, status: "200 OK", contentType: cached.contentType, body: cached.body)
            return
        }

        var req = URLRequest(url: upstreamURL)
        req.timeoutInterval = 15.0
        URLSession.shared.dataTask(with: req) { [weak self] data, response, error in
            guard let self else { conn.cancel(); return }
            guard error == nil, let http = response as? HTTPURLResponse, let data else {
                let msg = error?.localizedDescription ?? "upstream fetch failed"
                self.sendHTTPResponse(conn: conn, status: "502 Bad Gateway", contentType: "text/plain", body: Data(msg.utf8))
                return
            }
            let ct = http.value(forHTTPHeaderField: "Content-Type") ?? Self.guessContentType(for: path)
            if http.statusCode == 200 {
                // Bounded 16 MB LRU/FIFO cache (skip caching single multi-MB bundles above 8 MB)
                if data.count <= 8 * 1024 * 1024 {
                    self.lock.lock()
                    while self.remoteCacheBytes + data.count > Self.maxRemoteCacheBytes, !self.remoteCacheOrder.isEmpty {
                        let evictKey = self.remoteCacheOrder.removeFirst()
                        if let old = self.remoteCache.removeValue(forKey: evictKey) {
                            self.remoteCacheBytes = max(0, self.remoteCacheBytes - old.body.count)
                        }
                    }
                    if self.remoteCache[cacheKey] == nil {
                        self.remoteCacheOrder.append(cacheKey)
                    } else if let prev = self.remoteCache[cacheKey] {
                        self.remoteCacheBytes = max(0, self.remoteCacheBytes - prev.body.count)
                    }
                    self.remoteCache[cacheKey] = (ct, data)
                    self.remoteCacheBytes += data.count
                    self.lock.unlock()
                }
                self.sendHTTPResponse(conn: conn, status: "200 OK", contentType: ct, body: data)
            } else {
                let status = "\(http.statusCode) \(HTTPURLResponse.localizedString(forStatusCode: http.statusCode))"
                self.sendHTTPResponse(conn: conn, status: status, contentType: ct, body: data)
            }
        }.resume()
    }

    private static func guessContentType(for path: String) -> String {
        let lower = path.lowercased()
        if lower.hasSuffix(".html") || lower.hasSuffix(".htm") { return "text/html; charset=utf-8" }
        if lower.hasSuffix(".js") || lower.hasSuffix(".mjs") { return "application/javascript; charset=utf-8" }
        if lower.hasSuffix(".css") { return "text/css; charset=utf-8" }
        if lower.hasSuffix(".json") { return "application/json; charset=utf-8" }
        if lower.hasSuffix(".svg") { return "image/svg+xml" }
        if lower.hasSuffix(".png") { return "image/png" }
        if lower.hasSuffix(".ogg") { return "audio/ogg" }
        if lower.hasSuffix(".wav") { return "audio/wav" }
        if lower.hasSuffix(".mp3") { return "audio/mpeg" }
        if lower.hasSuffix(".woff2") { return "font/woff2" }
        return "application/octet-stream"
    }

    private func sendHTTPResponse(conn: NWConnection, status: String, contentType: String, body: Data) {
        let head = "HTTP/1.1 \(status)\r\nContent-Type: \(contentType)\r\nAccess-Control-Allow-Origin: *\r\nContent-Length: \(body.count)\r\nConnection: close\r\n\r\n"
        var resp = Data(head.utf8)
        resp.append(body)
        conn.send(content: resp, completion: .contentProcessed { _ in
            conn.cancel()
        })
    }

    private func resolveUpstreamURL(forClientPath path: String) -> String {
        if path == "/MiniParse" || path == "/BeforeLogLineRead" {
            if var comps = URLComponents(string: upstreamWS) {
                comps.path = path
                if let url = comps.string { return url }
            }
        }
        return upstreamWS
    }

    private func computeWebSocketAccept(_ key: String) -> String {
        let combined = key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"
        let digest = Insecure.SHA1.hash(data: Data(combined.utf8))
        return Data(digest).base64EncodedString()
    }

    fileprivate func registerSession(_ session: BuiltInWSSession) {
        lock.lock()
        sessions[ObjectIdentifier(session)] = session
        lock.unlock()
    }

    fileprivate func unregisterSession(_ session: BuiltInWSSession) {
        lock.lock()
        sessions.removeValue(forKey: ObjectIdentifier(session))
        lock.unlock()
    }

    fileprivate func clientConnected() {
        setReachable(true)
        adjustClients(1)
    }

    fileprivate func clientDisconnected() {
        adjustClients(-1)
    }

    fileprivate func recordFilteredLog(forwarded: Bool) {
        recordLog(forwarded: forwarded)
    }
}

private final class BuiltInWSSession: @unchecked Sendable {
    private let clientConn: NWConnection
    private let clientQueue: DispatchQueue
    private let upstreamWS: String
    private let applyFilter: Bool
    private weak var proxy: BuiltInProxy?

    private var upstreamTask: URLSessionWebSocketTask?
    private var readBuffer: Data
    private var fragmentedOpcode: UInt8 = 0
    private var fragmentedPayload = Data()
    private var closed = false

    init(
        clientConn: NWConnection,
        clientQueue: DispatchQueue,
        upstreamWS: String,
        applyFilter: Bool,
        initialLeftover: Data,
        proxy: BuiltInProxy
    ) {
        self.clientConn = clientConn
        self.clientQueue = clientQueue
        self.upstreamWS = upstreamWS
        self.applyFilter = applyFilter
        self.readBuffer = initialLeftover
        self.proxy = proxy
    }

    func start() {
        guard let url = URL(string: upstreamWS) else {
            closeBoth()
            return
        }
        let task = URLSession.shared.webSocketTask(with: url)
        self.upstreamTask = task
        task.resume()

        // Verify upstream is reachable by kicking off both loops.
        proxy?.clientConnected()
        receiveFromUpstream()
        processClientBuffer()
        receiveFromClient()
    }

    private func receiveFromUpstream() {
        upstreamTask?.receive { [weak self] result in
            guard let self else { return }
            switch result {
            case .success(let msg):
                switch msg {
                case .string(let text):
                    if self.applyFilter {
                        let selfPid = self.proxy?.activeSelfPlayerId(updatingFrom: text)
                        let (forward, wasLog) = LogFilter.evaluateWSMessage(text, selfPlayerId: selfPid)
                        if wasLog {
                            self.proxy?.recordFilteredLog(forwarded: forward)
                            if !forward {
                                self.receiveFromUpstream()
                                return
                            }
                        }
                        self.proxy?.dispatchFilteredEvent(text)
                    }
                    self.sendFrameToClient(opcode: 0x1, payload: Data(text.utf8))
                case .data(let data):
                    self.sendFrameToClient(opcode: 0x2, payload: data)
                @unknown default:
                    break
                }
                self.receiveFromUpstream()
            case .failure:
                self.closeBoth()
            }
        }
    }

    private func receiveFromClient() {
        clientConn.receive(minimumIncompleteLength: 1, maximumLength: 65536) { [weak self] data, _, isComplete, error in
            guard let self else { return }
            if let data, !data.isEmpty {
                self.readBuffer.append(data)
                self.processClientBuffer()
            }
            if error != nil || isComplete {
                self.closeBoth()
                return
            }
            if !self.closed {
                self.receiveFromClient()
            }
        }
    }

    private func processClientBuffer() {
        while readBuffer.count >= 2 {
            let base = readBuffer.startIndex
            let b0 = readBuffer[base]
            let b1 = readBuffer[base + 1]
            let fin = (b0 & 0x80) != 0
            let opcode = b0 & 0x0F
            let masked = (b1 & 0x80) != 0
            var payloadLen = UInt64(b1 & 0x7F)
            var offset = 2

            if payloadLen == 126 {
                guard readBuffer.count >= 4 else { return }
                payloadLen = UInt64(readBuffer[base + 2]) << 8 | UInt64(readBuffer[base + 3])
                offset = 4
            } else if payloadLen == 127 {
                guard readBuffer.count >= 10 else { return }
                payloadLen = 0
                for i in 0..<8 {
                    payloadLen = (payloadLen << 8) | UInt64(readBuffer[base + 2 + i])
                }
                offset = 10
            }

            let maskLen = masked ? 4 : 0
            let totalLen = offset + maskLen + Int(payloadLen)
            guard readBuffer.count >= totalLen else { return }

            let maskStart = base + offset
            let payloadStart = base + offset + maskLen
            var payload = Data(readBuffer[payloadStart..<(base + totalLen)])
            if masked {
                let m0 = readBuffer[maskStart]
                let m1 = readBuffer[maskStart + 1]
                let m2 = readBuffer[maskStart + 2]
                let m3 = readBuffer[maskStart + 3]
                let mask = [m0, m1, m2, m3]
                for i in 0..<payload.count {
                    payload[i] ^= mask[i & 3]
                }
            }

            readBuffer = Data(readBuffer.dropFirst(totalLen))
            handleClientFrame(fin: fin, opcode: opcode, payload: payload)
        }
    }

    private func handleClientFrame(fin: Bool, opcode: UInt8, payload: Data) {
        switch opcode {
        case 0x8: // Close
            sendFrameToClient(opcode: 0x8, payload: Data())
            closeBoth()
        case 0x9: // Ping
            sendFrameToClient(opcode: 0xA, payload: payload)
        case 0xA: // Pong
            break
        case 0x1, 0x2:
            if fin {
                forwardClientMessage(opcode: opcode, payload: payload)
            } else {
                fragmentedOpcode = opcode
                fragmentedPayload = payload
            }
        case 0x0: // Continuation
            fragmentedPayload.append(payload)
            if fin {
                let op = fragmentedOpcode
                let full = fragmentedPayload
                fragmentedOpcode = 0
                fragmentedPayload = Data()
                forwardClientMessage(opcode: op, payload: full)
            }
        default:
            break
        }
    }

    private func forwardClientMessage(opcode: UInt8, payload: Data) {
        guard let upstreamTask else { return }
        if opcode == 0x1, let str = String(data: payload, encoding: .utf8) {
            if let ttsAck = proxy?.tryInterceptClientTTS(str) {
                if ttsAck != "{}" {
                    sendFrameToClient(opcode: 0x1, payload: Data(ttsAck.utf8))
                }
                return
            }
            upstreamTask.send(.string(str)) { [weak self] err in
                if err != nil { self?.closeBoth() }
            }
        } else if opcode == 0x2 {
            upstreamTask.send(.data(payload)) { [weak self] err in
                if err != nil { self?.closeBoth() }
            }
        }
    }

    private func sendFrameToClient(opcode: UInt8, payload: Data) {
        clientQueue.async { [weak self] in
            guard let self, !self.closed else { return }
            var frame = Data()
            frame.reserveCapacity(payload.count + 10)
            frame.append(0x80 | opcode)
            let count = payload.count
            if count < 126 {
                frame.append(UInt8(count))
            } else if count <= 65535 {
                frame.append(126)
                frame.append(UInt8((count >> 8) & 0xFF))
                frame.append(UInt8(count & 0xFF))
            } else {
                frame.append(127)
                let len64 = UInt64(count)
                for shift in stride(from: 56, through: 0, by: -8) {
                    frame.append(UInt8((len64 >> shift) & 0xFF))
                }
            }
            frame.append(payload)
            self.clientConn.send(content: frame, completion: .contentProcessed { _ in })
        }
    }

    private func closeBoth() {
        clientQueue.async { [weak self] in
            guard let self, !self.closed else { return }
            self.closed = true
            self.upstreamTask?.cancel(with: .goingAway, reason: nil)
            self.upstreamTask = nil
            // Flush a clean WebSocket close frame before closing TCP so buffered frames arrive intact.
            let closeFrame = Data([0x88, 0x00])
            self.clientConn.send(content: closeFrame, completion: .contentProcessed { [weak self] _ in
                self?.clientConn.cancel()
                if let self {
                    self.proxy?.clientDisconnected()
                    self.proxy?.unregisterSession(self)
                }
            })
        }
    }
}
