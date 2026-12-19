//! Pure-Rust synthesized PCM WAV chimes + Windows SAPI 5 native TTS (`ISpVoice` STA worker).

use std::sync::mpsc::{self, Sender};
use std::thread;

#[derive(Debug, Clone, Copy)]
pub enum ChimeLevel {
    Alarm,
    Alert,
    Info,
}

enum AudioCmd {
    Speak { text: String, rate: i32, volume: u16 },
    Chime(ChimeLevel),
    Shutdown,
}

pub struct AudioEngine {
    tx: Sender<AudioCmd>,
}

impl AudioEngine {
    pub fn new() -> Self {
        let (tx, rx) = mpsc::channel::<AudioCmd>();
        let alarm_wav = synthesize_chime(&[(880.0, 0.0, 0.09), (1174.66, 0.08, 0.14)], 0.24);
        let alert_wav = synthesize_chime(&[(659.25, 0.0, 0.08), (880.0, 0.065, 0.12)], 0.20);
        let info_wav = synthesize_chime(&[(523.25, 0.0, 0.12)], 0.14);

        thread::spawn(move || {
            #[cfg(windows)]
            win_audio_loop(rx, &alarm_wav, &alert_wav, &info_wav);

            #[cfg(not(windows))]
            {
                let _ = (&alarm_wav, &alert_wav, &info_wav);
                while let Ok(cmd) = rx.recv() {
                    if matches!(cmd, AudioCmd::Shutdown) {
                        break;
                    }
                }
            }
        });

        Self { tx }
    }

    pub fn speak(&self, text: String, rate: i32, volume: u16) {
        if text.trim().is_empty() {
            return;
        }
        let _ = self.tx.send(AudioCmd::Speak { text, rate, volume });
    }

    pub fn play_chime(&self, level: ChimeLevel) {
        let _ = self.tx.send(AudioCmd::Chime(level));
    }

    pub fn shutdown(&self) {
        let _ = self.tx.send(AudioCmd::Shutdown);
    }
}

pub fn synthesize_chime(notes: &[(f64, f64, f64)], total_dur: f64) -> Vec<u8> {
    let sample_rate: u32 = 22050;
    let sample_count = (total_dur * sample_rate as f64) as usize;
    let mut pcm = Vec::with_capacity(sample_count * 2);

    for i in 0..sample_count {
        let t = i as f64 / sample_rate as f64;
        let mut mix = 0.0_f64;
        for &(freq, start, dur) in notes {
            let lt = t - start;
            if lt >= 0.0 && lt < dur {
                let attack = (lt / 0.008).min(1.0);
                let decay = (-lt * 18.0).exp();
                let env = attack * decay;
                let fundamental = (2.0 * std::f64::consts::PI * freq * lt).sin();
                let overtone = 0.25 * (2.0 * std::f64::consts::PI * freq * 2.0 * lt).sin();
                mix += (fundamental + overtone) * env * 0.55;
            }
        }
        let clamped = mix.clamp(-0.98, 0.98);
        let sample = (clamped * i16::MAX as f64) as i16;
        pcm.extend_from_slice(&sample.to_le_bytes());
    }

    let data_size = pcm.len() as u32;
    let riff_size = 36 + data_size;
    let byte_rate = sample_rate * 2;
    let mut wav = Vec::with_capacity(44 + pcm.len());
    wav.extend_from_slice(b"RIFF");
    wav.extend_from_slice(&riff_size.to_le_bytes());
    wav.extend_from_slice(b"WAVE");
    wav.extend_from_slice(b"fmt ");
    wav.extend_from_slice(&16u32.to_le_bytes());
    wav.extend_from_slice(&1u16.to_le_bytes()); // PCM
    wav.extend_from_slice(&1u16.to_le_bytes()); // Mono
    wav.extend_from_slice(&sample_rate.to_le_bytes());
    wav.extend_from_slice(&byte_rate.to_le_bytes());
    wav.extend_from_slice(&2u16.to_le_bytes()); // Block align
    wav.extend_from_slice(&16u16.to_le_bytes()); // Bits per sample
    wav.extend_from_slice(b"data");
    wav.extend_from_slice(&data_size.to_le_bytes());
    wav.extend_from_slice(&pcm);
    wav
}

#[cfg(windows)]
fn win_audio_loop(
    rx: mpsc::Receiver<AudioCmd>,
    alarm_wav: &[u8],
    alert_wav: &[u8],
    info_wav: &[u8],
) {
    use windows::core::PCWSTR;
    use windows::Win32::Media::Audio::{PlaySoundW, SND_ASYNC, SND_MEMORY, SND_NODEFAULT};
    use windows::Win32::Media::Speech::{ISpVoice, SpVoice, SPF_ASYNC, SPF_IS_NOT_XML};
    use windows::Win32::System::Com::{
        CoCreateInstance, CoInitializeEx, CoUninitialize, CLSCTX_ALL, COINIT_APARTMENTTHREADED,
    };

    unsafe {
        let _ = CoInitializeEx(None, COINIT_APARTMENTTHREADED);
        let mut voice: Option<ISpVoice> = None;

        while let Ok(cmd) = rx.recv() {
            match cmd {
                AudioCmd::Shutdown => break,
                AudioCmd::Chime(level) => {
                    let buf = match level {
                        ChimeLevel::Alarm => alarm_wav,
                        ChimeLevel::Alert => alert_wav,
                        ChimeLevel::Info => info_wav,
                    };
                    let _ = PlaySoundW(
                        PCWSTR(buf.as_ptr() as *const u16),
                        None,
                        SND_MEMORY | SND_ASYNC | SND_NODEFAULT,
                    );
                }
                AudioCmd::Speak { text, rate, volume } => {
                    if voice.is_none() {
                        voice = CoCreateInstance(&SpVoice, None, CLSCTX_ALL).ok();
                    }
                    if let Some(ref v) = voice {
                        let _ = v.SetRate(rate.clamp(-10, 10));
                        let _ = v.SetVolume(volume.min(100));
                        let wide: Vec<u16> = text.encode_utf16().chain(std::iter::once(0)).collect();
                        let _ = v.Speak(
                            PCWSTR(wide.as_ptr()),
                            (SPF_ASYNC.0 | SPF_IS_NOT_XML.0) as u32,
                            None,
                        );
                    }
                }
            }
        }

        drop(voice);
        CoUninitialize();
    }
}
