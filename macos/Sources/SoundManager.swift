import AppKit
import Foundation

/// Zero-dependency native macOS audio chimes (Alarm / Alert / Info) synthesized in memory as
/// tiny PCM WAV buffers (~15 KB total) and played via AppKit `NSSound` with <5 ms latency.
@MainActor
final class SoundManager {
    var enabled: Bool = true
    var volume: Float = 0.65

    private var alarmWav: Data?
    private var alertWav: Data?
    private var infoWav: Data?

    func configure(from config: AppConfig) {
        self.enabled = config.resolvedNativeChimes
        self.volume = Float(min(max(config.resolvedChimesVolume, 0.0), 1.0))
    }

    func play(level: HudAlertLevel) {
        guard enabled, volume > 0.01 else { return }
        let data: Data
        switch level {
        case .alarm:
            if alarmWav == nil {
                // Urgent crisp two-tone rising bell (A5 -> D6)
                alarmWav = Self.synthesizeChime(notes: [(880.0, 0.0, 0.09), (1174.66, 0.08, 0.14)], totalDur: 0.24)
            }
            data = alarmWav!
        case .alert:
            if alertWav == nil {
                // Warm clear two-note alert chime (E5 -> A5)
                alertWav = Self.synthesizeChime(notes: [(659.25, 0.0, 0.08), (880.0, 0.065, 0.12)], totalDur: 0.20)
            }
            data = alertWav!
        case .info:
            if infoWav == nil {
                // Soft single glass ping (C5 + subtle octave)
                infoWav = Self.synthesizeChime(notes: [(523.25, 0.0, 0.12)], totalDur: 0.14)
            }
            data = infoWav!
        }

        if let sound = NSSound(data: data) {
            sound.volume = volume
            sound.play()
        }
    }

    private static func synthesizeChime(notes: [(freq: Double, start: Double, dur: Double)], totalDur: Double) -> Data {
        let sampleRate = 22050
        let sampleCount = Int(totalDur * Double(sampleRate))
        var pcm = Data(capacity: sampleCount * 2)

        for i in 0..<sampleCount {
            let t = Double(i) / Double(sampleRate)
            var mix = 0.0
            for note in notes {
                let lt = t - note.start
                if lt >= 0 && lt < note.dur {
                    let attack = min(1.0, lt / 0.008)
                    let decay = exp(-lt * 18.0)
                    let env = attack * decay
                    let fundamental = sin(2.0 * .pi * note.freq * lt)
                    let overtone = 0.25 * sin(2.0 * .pi * note.freq * 2.0 * lt)
                    mix += (fundamental + overtone) * env * 0.55
                }
            }
            let clamped = max(-0.98, min(0.98, mix))
            var sample = Int16(clamped * Double(Int16.max)).littleEndian
            withUnsafeBytes(of: &sample) { pcm.append(contentsOf: $0) }
        }

        return wrapPCMAsWAV(pcm: pcm, sampleRate: UInt32(sampleRate), channels: 1, bitsPerSample: 16)
    }

    private static func wrapPCMAsWAV(pcm: Data, sampleRate: UInt32, channels: UInt16, bitsPerSample: UInt16) -> Data {
        let byteRate = sampleRate * UInt32(channels) * UInt32(bitsPerSample / 8)
        let blockAlign = channels * (bitsPerSample / 8)
        let dataSize = UInt32(pcm.count)
        let riffSize = 36 + dataSize

        var wav = Data(capacity: 44 + pcm.count)
        func appendLE<T: FixedWidthInteger>(_ val: T) {
            var v = val.littleEndian
            withUnsafeBytes(of: &v) { wav.append(contentsOf: $0) }
        }

        wav.append(contentsOf: "RIFF".utf8)
        appendLE(riffSize)
        wav.append(contentsOf: "WAVE".utf8)
        wav.append(contentsOf: "fmt ".utf8)
        appendLE(UInt32(16))
        appendLE(UInt16(1)) // PCM
        appendLE(channels)
        appendLE(sampleRate)
        appendLE(byteRate)
        appendLE(blockAlign)
        appendLE(bitsPerSample)
        wav.append(contentsOf: "data".utf8)
        appendLE(dataSize)
        wav.append(pcm)
        return wav
    }
}
