import AVFoundation
import Foundation

struct VoiceOption: Sendable {
    let identifier: String
    let displayName: String
}

/// Native macOS AVSpeechSynthesizer TTS engine for zero-latency cactbot callouts.
@MainActor
final class TTSManager {
    private var synthesizer: AVSpeechSynthesizer?
    var enabled: Bool = true
    var voiceIdentifier: String?
    var rate: Float = AVSpeechUtteranceDefaultSpeechRate
    var volume: Float = 1.0

    private func ensureSynthesizer() -> AVSpeechSynthesizer {
        if let s = synthesizer { return s }
        let s = AVSpeechSynthesizer()
        synthesizer = s
        return s
    }

    func configure(from config: AppConfig) {
        self.enabled = config.resolvedNativeTTS
        self.voiceIdentifier = config.ttsVoice
        self.rate = Float(min(max(config.resolvedTTSRate, 0.1), 0.9))
        self.volume = Float(min(max(config.resolvedTTSVolume, 0.0), 1.0))
    }

    func speak(_ rawText: String) {
        guard enabled else { return }
        let text = rawText.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty else { return }

        let utterance = AVSpeechUtterance(string: text)
        if let voiceId = voiceIdentifier, !voiceId.isEmpty,
           let voice = AVSpeechSynthesisVoice(identifier: voiceId) {
            utterance.voice = voice
        } else {
            utterance.voice = AVSpeechSynthesisVoice(language: Locale.current.identifier)
                ?? AVSpeechSynthesisVoice(language: "en-US")
        }
        utterance.rate = rate
        utterance.volume = volume
        ensureSynthesizer().speak(utterance)
    }

    func stopSpeaking() {
        if let s = synthesizer, s.isSpeaking {
            s.stopSpeaking(at: .immediate)
        }
    }

    func testVoice() {
        let wasEnabled = enabled
        enabled = true
        stopSpeaking()
        speak("AetherGlass native voice ready. Tank buster incoming.")
        enabled = wasEnabled
    }

    static func availableVoices() -> [VoiceOption] {
        let all = AVSpeechSynthesisVoice.speechVoices()
        // Prioritize English & Enhanced/Premium voices at top, then sort by language & name.
        let sorted = all.sorted { a, b in
            let aEn = a.language.hasPrefix("en")
            let bEn = b.language.hasPrefix("en")
            if aEn != bEn { return aEn }
            if a.quality.rawValue != b.quality.rawValue {
                return a.quality.rawValue > b.quality.rawValue
            }
            if a.language != b.language { return a.language < b.language }
            return a.name < b.name
        }
        return sorted.map { v in
            let tag: String
            switch v.quality {
            case .premium: tag = " [Premium]"
            case .enhanced: tag = " [Enhanced]"
            default: tag = ""
            }
            return VoiceOption(
                identifier: v.identifier,
                displayName: "\(v.name) (\(v.language))\(tag)"
            )
        }
    }
}
