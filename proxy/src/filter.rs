//! Zero-regex, O(1) ACT / OverlayPlugin `LogLine` pre-filter for cactbot raidboss.
//!
//! Drops high-frequency player combat noise (auto-attacks, player skills, player buffs,
//! DoT/HoT ticks, HP updates, movement packets, chat spam) before JSON hits the overlay
//! browser's JavaScript regex engine, while preserving every boss/NPC/system/mechanic
//! event required by cactbot triggers and timelines.

use serde_json::Value;

/// Player utility abilities that cactbot triggers occasionally watch
/// (Provoke, Shirk, Reprisal, Feint, Addle, Interject, Head Graze).
const KEPT_PLAYER_ABILITIES: &[&str] = &[
    "1D6D", // Provoke
    "1D71", // Shirk
    "1D6F", // Reprisal
    "1D7D", // Feint
    "1D88", // Addle
    "1D72", // Interject
    "1D7F", // Head Graze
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

        // StartsUsing (`20|ts|sourceId|...`) — drop player spell casts
        "20" => !fields.get(2).map(|id| is_player_id(id)).unwrap_or(false),

        // Ability / AOEAbility (`21`/`22|ts|sourceId|source|abilityId|...`)
        "21" | "22" => {
            if fields.get(2).map(|id| is_player_id(id)).unwrap_or(false) {
                fields
                    .get(4)
                    .map(|ab| KEPT_PLAYER_ABILITIES.contains(ab))
                    .unwrap_or(false)
            } else {
                true
            }
        }

        // GainsEffect / LosesEffect (`26`/`30|ts|effectId|effect|dur|sourceId|...`)
        // Drop player-sourced personal/party buffs; keep all boss/NPC/environment effects.
        "26" | "30" => !fields.get(5).map(|id| is_player_id(id)).unwrap_or(false),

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
    let mut fields = [""; 7];
    let mut count = 0;
    for part in raw.split('|').take(7) {
        fields[count] = part;
        count += 1;
    }
    should_forward_log_fields(&fields[..count])
}

/// Evaluates an OverlayPlugin WebSocket JSON message payload.
///
/// Non-`LogLine` events (RPC `rseq` responses, `ChangeZone`, `ChangePrimaryPlayer`,
/// `PartyChanged`, `CombatData`, `EnmityTargetData`, etc.) are always forwarded untouched.
///
/// Returns `(should_forward, was_log_line)`.
pub fn evaluate_ws_message(text: &str) -> (bool, bool) {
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
        let mut fields = [""; 7];
        let count = arr.len().min(7);
        for (i, item) in arr.iter().take(count).enumerate() {
            fields[i] = item.as_str().unwrap_or("");
        }
        return (should_forward_log_fields(&fields[..count]), true);
    }

    if let Some(raw) = val.get("rawLine").and_then(Value::as_str) {
        return (should_forward_raw_line(raw), true);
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
        ];

        for line in must_keep {
            assert!(should_forward_raw_line(line), "should have KEPT: {line}");
        }
    }

    #[test]
    fn drops_high_frequency_player_noise() {
        let must_drop = [
            "00|2026-12-19T13:15:14.000+07:00|000E|Some Player|hello party|hash",
            "20|2026-12-19T13:15:14.000+07:00|1048311F|Momo Pomomo|0E01|Glare III|40001438|Boss|1.500",
            "21|2026-12-19T13:15:14.000+07:00|1048311F|Momo Pomomo|0007|attack|40001438|Boss",
            "22|2026-12-19T13:15:14.000+07:00|1048311F|Momo Pomomo|4098|Holy|40001438|Boss",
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
    }
}
