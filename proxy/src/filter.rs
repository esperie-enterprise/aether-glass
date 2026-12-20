//! Zero-regex, O(1) ACT / OverlayPlugin `LogLine` pre-filter for cactbot raidboss.
//!
//! Drops high-frequency player combat noise (auto-attacks, player skills, player buffs,
//! DoT/HoT ticks, HP updates, movement packets, chat spam) before JSON hits the overlay
//! browser's JavaScript regex engine, while preserving every boss/NPC/system/mechanic
//! event required by cactbot triggers and timelines.

use serde_json::Value;

/// Player spell casts (`20|StartsUsing`) kept for live Rez Triage tracking.
const KEPT_PLAYER_CASTS: &[&str] = &[
    "7D",   // Raise (WHM)
    "AD",   // Resurrection (SCH/SMN)
    "E13",  // Ascend (AST)
    "5EDF", // Egeiro (SGE)
    "1D63", // Verraise (RDM)
    "478D", // Angel Whisper (BLU)
];

/// Player utility abilities (`21`/`22`) kept for cactbot triggers + Combat Suite
/// (Role mits, Party mits, 2-min Raid Buffs, Interrupts, Raises, Stances, Esuna).
const KEPT_PLAYER_ABILITIES: &[&str] = &[
    // Role utility & interrupts
    "1D6D", // Provoke
    "1D71", // Shirk
    "1D6F", // Reprisal
    "1D7D", // Feint
    "1D88", // Addle
    "1D72", // Interject
    "1D7F", // Head Graze
    "1D90", // Esuna
    // Tank party mitigations
    "DD4",  // Divine Veil
    "1CD9", // Passage of Arms
    "1CDC", // Shake It Off
    "4057", // Dark Missionary
    "3F20", // Heart of Light
    // Healer party mitigations
    "4098", // Temperance
    "6506", // Liturgy of the Bell
    "BC",   // Sacred Soil
    "650C", // Expedient
    "E01",  // Deployment Tactics
    "E1D",  // Collective Unconscious
    "40AF", // Neutral Sect
    "90A7", // Sun Sign
    "5EEA", // Kerachole
    "5EF6", // Holos
    "5EF7", // Panhaima
    "90AB", // Philosophia
    // DPS party mitigations
    "1CED", // Troubadour
    "41F9", // Tactician
    "3E8C", // Shield Samba
    "6501", // Magick Barrier
    // 2-minute raid buffs
    "DE5",  // Battle Litany
    "1CE4", // Brotherhood
    "905D", // Dokumori
    "8C8",  // Mug
    "5F55", // Arcane Circle
    "76",   // Battle Voice
    "64B9", // Radiant Finale
    "3E84", // Technical Finish
    "3F44", // Quadruple Technical Finish
    "64C9", // Searing Light
    "1D60", // Embolden
    "8773", // Starry Muse
    "40A8", // Divination
    "1D0C", // Chain Stratagem
    // Raises & role stances/partners
    "7D", "AD", "E13", "5EDF", "1D63", "478D",
    "1C", "30", "E2D", "3F0E", "5EDD", "3E86",
];

/// Player-sourced status effects (`26`/`30`) kept for Death Recap mitigation tracking,
/// Role/Stance Watchdog, and Rez Triage (~0.1% of log volume).
const KEPT_PLAYER_EFFECTS: &[&str] = &[
    // Tank stances & partner buffs
    "4F", "5B", "2E7", "729", "A2C", "A2D", "71F", "720",
    // Active party/role mitigations
    "4A9", "835", "4AB", "889", "4B3", "7C4", "72F", "766", "A3A", "BBB",
    "750", "751", "12A", "12B", "A4D", "A4E", "78E", "79F", "722", "A93", "A97", "F38",
    // Raise / Transcendent
    "94", "1A2",
];

/// Game/system/boss chat codes on line type `00` that triggers or timelines may match.
const KEPT_CHAT_CODES: &[&str] = &[
    "0839", // System / seal / unseal / arena messages
    "0044", // NPC / boss dialogue
    "0039", // System messages
    "003D", // NPC dialogue
    "00B9", // Boss emote / dialogue
    "0038", // Echo (used for custom triggers / testing)
    "003E", // Loot / system notices
    "083B", // Instance system messages
    "001D", // Custom emotes (e.g. Middle La Noscea test dummy poke)
];

#[inline]
fn is_player_id(id: &str) -> bool {
    id.len() == 8 && id.starts_with("10")
}

/// Returns true when an HP field represents a low non-zero value (`1..=99`),
/// such as Ridorana Lighthouse Construct 7's Subtract math mechanic (`1..=9` HP).
#[inline]
fn is_low_hp(val: &str) -> bool {
    !val.is_empty() && val.len() <= 2 && val != "0" && val.bytes().all(|b| b.is_ascii_digit())
}

/// Core filter predicate operating directly on the parsed `line` fields of a `LogLine` event.
///
/// Returns `true` if the line should be forwarded to cactbot raidboss, or `false` if it can
/// be safely dropped.
pub fn should_forward_log_fields(fields: &[&str]) -> bool {
    should_forward_log_fields_with_self(fields, None)
}

/// Same O(1) predicate, additionally preserving the local player's own rotation lines
/// (`20`/`21`/`22` where `sourceId == self_player_id`, and `26`/`30` where `sourceId` or
/// `targetId == self_player_id`) when Rotation Coach (`track_self`) is active (`~0.60%` overhead).
pub fn should_forward_log_fields_with_self(fields: &[&str], self_player_id: Option<&str>) -> bool {
    let Some(&code) = fields.first() else {
        return true;
    };

    match code {
        // High-frequency state/telemetry lines never used by raidboss triggers or timelines:
        // 24=NetworkDoT, 31=NetworkGauge, 37=NetworkEffectResult, 42=StatusList3,
        // 250=ProcessInfo, 251=Debug, 252=PacketDump, 270=ActorMove
        "24" | "31" | "37" | "42" | "250" | "251" | "252" | "270" => false,

        // StatusEffect (`38|ts|id|name|jobFlags|curHp|maxHp|...`) & NetworkUpdateHP (`39|ts|id|name|curHp|maxHp|...`):
        // Normally dropped (high frequency), EXCEPT when a player's HP/MaxHP drops to 1..=99
        // (e.g., Ridorana Lighthouse Construct 7 Subtract math phase) -> ~0% overhead, 100% accuracy.
        "38" => {
            fields.get(2).map(|id| is_player_id(id)).unwrap_or(false)
                && (fields.get(5).map(|h| is_low_hp(h)).unwrap_or(false)
                    || fields.get(6).map(|h| is_low_hp(h)).unwrap_or(false))
        }
        "39" => {
            fields.get(2).map(|id| is_player_id(id)).unwrap_or(false)
                && (fields.get(4).map(|h| is_low_hp(h)).unwrap_or(false)
                    || fields.get(5).map(|h| is_low_hp(h)).unwrap_or(false))
        }

        // Chat / GameLog (`00|ts|chatCode|speaker|text`)
        "00" => fields
            .get(2)
            .map(|c| KEPT_CHAT_CODES.contains(c))
            .unwrap_or(false),

        // StartsUsing (`20|ts|sourceId|source|abilityId|...`) — drop player casts except Raises or tracked self
        "20" => {
            if let Some(&src) = fields.get(2) {
                if is_player_id(src) {
                    if self_player_id.is_some_and(|pid| src.eq_ignore_ascii_case(pid)) {
                        return true;
                    }
                    return fields
                        .get(4)
                        .map(|ab| KEPT_PLAYER_CASTS.contains(ab))
                        .unwrap_or(false);
                }
            }
            true
        }

        // Ability / AOEAbility (`21`/`22|ts|sourceId|source|abilityId|...`)
        "21" | "22" => {
            if let Some(&src) = fields.get(2) {
                if is_player_id(src) {
                    if self_player_id.is_some_and(|pid| src.eq_ignore_ascii_case(pid)) {
                        return true;
                    }
                    return fields
                        .get(4)
                        .map(|ab| KEPT_PLAYER_ABILITIES.contains(ab))
                        .unwrap_or(false);
                }
            }
            true
        }

        // GainsEffect / LosesEffect (`26`/`30|ts|effectId|effect|dur|sourceId|source|targetId|...`)
        // Drop high-frequency player rotation buffs; keep boss/NPC effects + tracked mits/stances/raise + tracked self.
        "26" | "30" => {
            if let Some(&src) = fields.get(5) {
                if is_player_id(src) {
                    if let Some(pid) = self_player_id {
                        if src.eq_ignore_ascii_case(pid)
                            || fields
                                .get(7)
                                .is_some_and(|tgt| tgt.eq_ignore_ascii_case(pid))
                        {
                            return true;
                        }
                    }
                    return fields
                        .get(2)
                        .map(|ef| KEPT_PLAYER_EFFECTS.contains(ef))
                        .unwrap_or(false);
                }
            }
            true
        }

        // CombatantMemory (`261|ts|changeType|id|...`) — drop frequent player `Change` spam
        "261" => {
            let is_change = fields.get(2).copied() == Some("Change");
            let is_player = fields.get(3).map(|id| is_player_id(id)).unwrap_or(false);
            !(is_change && is_player)
        }

        // StartsUsingExtra (`263|ts|sourceId|...`) & AbilityExtra (`264|ts|sourceId|...`)
        "263" | "264" => !fields.get(2).map(|id| is_player_id(id)).unwrap_or(false),

        // ActorSetPos (`271|ts|id|...`) — keep boss/NPC repositioning, drop player position updates
        "271" => !fields.get(2).map(|id| is_player_id(id)).unwrap_or(false),

        // Everything else (01 ChangeZone, 02 ChangePrimaryPlayer, 03/04 Add/RemoveCombatant,
        // 11 PartyList, 25 WasDefeated, 27 TargetIcon/HeadMarker, 33 ActorControl, 34 NameToggle,
        // 35 Tether, 41 SystemLogMessage, 257 MapEffect, 260 InCombat, 266 NpcYell, 267 BattleTalk2,
        // 268/269 Countdown, 272 SpawnNpcExtra, 273/274 ActorControlExtra) is ALWAYS forwarded.
        _ => true,
    }
}

/// Filter predicate for a raw ACT pipe-delimited log line string.
pub fn should_forward_raw_line(raw: &str) -> bool {
    should_forward_raw_line_with_self(raw, None)
}

pub fn should_forward_raw_line_with_self(raw: &str, self_player_id: Option<&str>) -> bool {
    let mut fields = [""; 8];
    let mut count = 0;
    for part in raw.split('|').take(8) {
        fields[count] = part;
        count += 1;
    }
    should_forward_log_fields_with_self(&fields[..count], self_player_id)
}

/// Extracts the 8-char uppercase player ID from `ChangePrimaryPlayer` WS events or ACT `02` log lines.
pub fn extract_primary_player_id(text: &str) -> Option<String> {
    if !text.contains("ChangePrimaryPlayer") && !text.contains("\"02\"") {
        return None;
    }
    let val = serde_json::from_str::<Value>(text).ok()?;
    let msg_type = val.get("type").and_then(Value::as_str)?;
    if msg_type == "ChangePrimaryPlayer" {
        if let Some(id) = val.get("charID").and_then(Value::as_u64) {
            if id > 0 {
                return Some(format!("{id:08X}"));
            }
        }
    } else if msg_type == "LogLine" {
        if let Some(arr) = val.get("line").and_then(Value::as_array) {
            if arr.first().and_then(Value::as_str) == Some("02") {
                if let Some(hex) = arr.get(2).and_then(Value::as_str) {
                    if is_player_id(hex) {
                        return Some(hex.to_ascii_uppercase());
                    }
                }
            }
        }
    }
    None
}

/// Evaluates an OverlayPlugin WebSocket JSON message payload.
///
/// Non-`LogLine` events (RPC `rseq` responses, `ChangeZone`, `ChangePrimaryPlayer`,
/// `PartyChanged`, `CombatData`, `EnmityTargetData`, etc.) are always forwarded untouched.
///
/// Returns `(should_forward, was_log_line)`.
pub fn evaluate_ws_message(text: &str) -> (bool, bool) {
    evaluate_ws_message_with_self(text, None)
}

pub fn evaluate_ws_message_with_self(text: &str, self_player_id: Option<&str>) -> (bool, bool) {
    // Fast-path: skip JSON parsing entirely for messages that are definitely not `LogLine`.
    if !text.contains("\"LogLine\"") {
        return (true, false);
    }

    let Ok(val) = serde_json::from_str::<Value>(text) else {
        return (true, false);
    };

    if val.get("type").and_then(Value::as_str) != Some("LogLine") {
        return (true, false);
    }

    if let Some(arr) = val.get("line").and_then(Value::as_array) {
        let mut fields = [""; 8];
        let count = arr.len().min(8);
        for (i, item) in arr.iter().take(count).enumerate() {
            fields[i] = item.as_str().unwrap_or("");
        }
        return (
            should_forward_log_fields_with_self(&fields[..count], self_player_id),
            true,
        );
    }

    if let Some(raw) = val.get("rawLine").and_then(Value::as_str) {
        return (should_forward_raw_line_with_self(raw, self_player_id), true);
    }

    (true, true)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn keeps_all_critical_boss_and_mechanic_lines() {
        let must_keep = [
            "01|2026-12-19T13:09:47.055+07:00|541|the Clyteum|hash",
            "00|2026-12-19T13:15:14.778+07:00|0839||Forum Floricomum will be sealed off in 15 seconds!|hash",
            "00|2026-12-19T13:15:14.802+07:00|0044|Eye of the Scorpion|Your world is forfeit!|hash",
            "20|2026-12-19T13:15:19.100+07:00|40001438|Eye of the Scorpion|BF00|Eyes on Me|40001438|Eye of the Scorpion|4.700",
            "21|2026-12-19T13:15:40.417+07:00|40001438|Eye of the Scorpion|C3FF|Petrifying Beam|40001438|Eye of the Scorpion",
            "22|2026-12-19T13:15:24.100+07:00|40001438|Eye of the Scorpion|BF00|Eyes on Me|1048311F|Momo Pomomo",
            "26|2026-12-19T13:16:17.800+07:00|1447|Motion Tracker|4.00|E0000000||1048311F|Momo Pomomo|00",
            "27|2026-12-19T13:16:29.500+07:00|1048311F|Momo Pomomo|0000|0000|008B",
            "33|2026-12-19T13:10:29.502+07:00|80030068|40000001|1518|00|00|00",
            "35|2026-12-19T13:15:00.000+07:00|40001234|Boss|1048311F|Player|0000|0000|0054",
            "41|2026-12-19T13:15:14.755+07:00|80030068|7DC|02|1583|0F|hash",
            "257|2026-12-19T13:15:00.000+07:00|80030068|00020001|1F|0002|0001",
            "260|2026-12-19T13:15:14.000+07:00|1|1|1|1",
            "263|2026-12-19T13:15:14.000+07:00|40001234|C30D|100.00|100.00|0.00|0.00",
            "271|2026-12-19T13:15:14.000+07:00|40001234|0.00|100.00|100.00|0.00",
            "273|2026-12-19T13:15:14.000+07:00|40001234|003F|1C|00|00|00",
            // Kept player utility skill (Provoke)
            "21|2026-12-19T13:15:15.000+07:00|1048311F|Momo Pomomo|1D6D|Provoke|40001438|Boss",
            // Combat Suite v1.0.0: player Raise cast (20), 2-min raid buff & party mit (21/22), stances & active mits (26/30)
            "20|2026-12-19T13:15:20.000+07:00|1048311F|Momo Pomomo|7D|Raise|1048322F|Fallen Tank|7.600",
            "21|2026-12-19T13:15:21.000+07:00|1048311F|Momo Pomomo|8773|Starry Muse|1048311F|Momo Pomomo",
            "22|2026-12-19T13:15:22.000+07:00|1048311F|Momo Pomomo|5EEA|Kerachole|1048322F|Fallen Tank",
            "26|2026-12-19T13:15:23.000+07:00|4F|Iron Will|9999.00|1048322F|Fallen Tank|1048322F|Fallen Tank|00",
            "26|2026-12-19T13:15:24.000+07:00|835|Reprisal|15.00|1048322F|Fallen Tank|40001438|Boss|00",
            "30|2026-12-19T13:15:39.000+07:00|835|Reprisal|0.00|1048322F|Fallen Tank|40001438|Boss|00",
        ];

        for line in must_keep {
            assert!(should_forward_raw_line(line), "should have KEPT: {line}");
        }
    }

    #[test]
    fn drops_high_frequency_player_noise() {
        let must_drop = [
            "00|2026-12-19T13:15:14.000+07:00|000E|Some Player|hello party|hash",
            "20|2026-12-19T13:15:14.000+07:00|1048311F|Momo Pomomo|6503|Glare III|40001438|Boss|1.500",
            "21|2026-12-19T13:15:14.000+07:00|1048311F|Momo Pomomo|0007|attack|40001438|Boss",
            "22|2026-12-19T13:15:14.000+07:00|1048311F|Momo Pomomo|6504|Holy III|40001438|Boss",
            "24|2026-12-19T13:15:14.000+07:00|1048311F|Momo Pomomo|DoT|0|1234",
            "26|2026-12-19T13:15:14.000+07:00|009E|Regen|18.00|1048311F|Momo Pomomo|1048311F|Momo Pomomo",
            "30|2026-12-19T13:15:14.000+07:00|009E|Regen|0.00|1048311F|Momo Pomomo|1048311F|Momo Pomomo",
            "37|2026-12-19T13:15:14.000+07:00|1048311F|Momo Pomomo|0001|100000|100000",
            "38|2026-12-19T13:15:14.000+07:00|1048311F|Momo Pomomo|0000|100000|100000",
            "39|2026-12-19T13:15:14.000+07:00|1048311F|Momo Pomomo|100000|100000",
            "261|2026-12-19T13:15:14.000+07:00|Change|1048311F|PosX|100.0",
            "264|2026-12-19T13:15:14.000+07:00|1048311F|0007|100.00|100.00|0.00",
            "270|2026-12-19T13:15:14.000+07:00|40001438|0.00|100.00|100.00|0.00",
            "271|2026-12-19T13:15:14.000+07:00|1048311F|0.00|100.00|100.00|0.00",
        ];

        for line in must_drop {
            assert!(!should_forward_raw_line(line), "should have DROPPED: {line}");
        }
    }

    #[test]
    fn evaluates_ws_json_messages_correctly() {
        let rpc = r#"{"rseq":0,"userLocation":"/Users/test/cactbot_user"}"#;
        assert_eq!(evaluate_ws_message(rpc), (true, false));

        let combat_data = r#"{"type":"CombatData","Encounter":{"encdps":"12345"}}"#;
        assert_eq!(evaluate_ws_message(combat_data), (true, false));

        let boss_cast = r#"{"type":"LogLine","line":["20","2026-12-19T13:15:19Z","40001438","Eye of the Scorpion","BF00","Eyes on Me"]}"#;
        assert_eq!(evaluate_ws_message(boss_cast), (true, true));

        let player_auto = r#"{"type":"LogLine","line":["21","2026-12-19T13:15:19Z","1048311F","Momo Pomomo","0007","attack"]}"#;
        assert_eq!(evaluate_ws_message(player_auto), (false, true));
        // With track_self enabled for 1048311F, own rotation lines pass while other players stay dropped
        assert_eq!(
            evaluate_ws_message_with_self(player_auto, Some("1048311F")),
            (true, true)
        );
        assert_eq!(
            evaluate_ws_message_with_self(player_auto, Some("10999999")),
            (false, true)
        );
        assert_eq!(
            extract_primary_player_id(r#"{"type":"ChangePrimaryPlayer","charID":273166623,"charName":"Test"}"#).as_deref(),
            Some("1048311F")
        );
    }
}
