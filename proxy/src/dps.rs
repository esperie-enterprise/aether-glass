//! OverlayPlugin `CombatData` JSON parser for native DPS meters (macOS & Windows parity).

use serde::Serialize;
use serde_json::Value;

#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct DpsCombatant {
    pub name: String,
    pub job: String,
    pub dps: f64,
    pub hps: f64,
    pub dmg_pct: String,
    pub crit_pct: String,
    pub dh_pct: String,
    pub deaths: u32,
}

#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct DpsSnapshot {
    pub title: String,
    pub duration: String,
    pub total_dps: f64,
    pub is_active: bool,
    pub combatants: Vec<DpsCombatant>,
}

fn parse_num(v: Option<&Value>) -> f64 {
    let Some(val) = v else { return 0.0 };
    if let Some(f) = val.as_f64() {
        return if f.is_finite() { f } else { 0.0 };
    }
    if let Some(i) = val.as_i64() {
        return i as f64;
    }
    if let Some(s) = val.as_str() {
        let cleaned = s.replace(',', "");
        if let Ok(f) = cleaned.parse::<f64>() {
            return if f.is_finite() { f } else { 0.0 };
        }
    }
    0.0
}

/// Parses an OverlayPlugin `{"type":"CombatData", ...}` JSON payload into a `DpsSnapshot`.
pub fn parse_combat_data(json_text: &str) -> Option<DpsSnapshot> {
    if !json_text.contains("\"CombatData\"") {
        return None;
    }
    let val: Value = serde_json::from_str(json_text).ok()?;
    if val.get("type").and_then(Value::as_str) != Some("CombatData") {
        return None;
    }

    let is_active = match val.get("isActive") {
        Some(Value::Bool(b)) => *b,
        Some(Value::String(s)) => s.eq_ignore_ascii_case("true"),
        _ => false,
    };

    let mut title = "Encounter".to_string();
    let mut duration = "00:00".to_string();
    let mut total_dps = 0.0;

    if let Some(enc) = val.get("Encounter").and_then(Value::as_object) {
        let raw_title = enc
            .get("title")
            .and_then(Value::as_str)
            .unwrap_or("Encounter");
        let zone_name = enc
            .get("CurrentZoneName")
            .and_then(Value::as_str)
            .unwrap_or("Encounter");
        title = if raw_title == "Encounter" {
            zone_name.to_string()
        } else {
            raw_title.to_string()
        };
        if let Some(d) = enc.get("duration").and_then(Value::as_str) {
            duration = d.to_string();
        }
        total_dps = parse_num(enc.get("encdps").or_else(|| enc.get("ENCDPS")));
    }

    let mut combatants = Vec::new();
    if let Some(map) = val.get("Combatant").and_then(Value::as_object) {
        for (fallback_name, item) in map {
            let Some(c) = item.as_object() else { continue };
            let name = c
                .get("name")
                .and_then(Value::as_str)
                .unwrap_or(fallback_name)
                .to_string();
            let job = c
                .get("Job")
                .and_then(Value::as_str)
                .unwrap_or("")
                .to_uppercase();
            let dps = parse_num(c.get("encdps").or_else(|| c.get("ENCDPS")));
            let hps = parse_num(c.get("enchps").or_else(|| c.get("ENCHPS")));
            let dmg_pct = c
                .get("damage%")
                .and_then(Value::as_str)
                .unwrap_or("0%")
                .to_string();
            let crit_pct = c
                .get("crithit%")
                .and_then(Value::as_str)
                .unwrap_or("0%")
                .to_string();
            let dh_pct = c
                .get("DirectHitPct")
                .and_then(Value::as_str)
                .unwrap_or("0%")
                .to_string();
            let deaths = parse_num(c.get("deaths")).max(0.0) as u32;

            if dps > 0.0 || hps > 0.0 || !job.is_empty() {
                combatants.push(DpsCombatant {
                    name,
                    job,
                    dps,
                    hps,
                    dmg_pct,
                    crit_pct,
                    dh_pct,
                    deaths,
                });
            }
        }
    }

    combatants.sort_by(|a, b| {
        b.dps
            .partial_cmp(&a.dps)
            .unwrap_or(std::cmp::Ordering::Equal)
    });
    if combatants.len() > 24 {
        let you_extra = combatants
            .iter()
            .skip(24)
            .find(|c| c.name.eq_ignore_ascii_case("YOU"))
            .cloned();
        combatants.truncate(24);
        if let Some(you) = you_extra {
            combatants[23] = you;
        }
    }

    Some(DpsSnapshot {
        title,
        duration,
        total_dps,
        is_active,
        combatants,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_overlayplugin_combat_data_and_sorts_by_dps() {
        let payload = r#"{
          "type": "CombatData",
          "isActive": "true",
          "Encounter": {
            "title": "Eye of the Scorpion",
            "CurrentZoneName": "the Clyteum",
            "duration": "02:15",
            "encdps": "118,450.5"
          },
          "Combatant": {
            "Heal Ally": { "name": "Heal Ally", "Job": "Whm", "encdps": "21000", "enchps": "18500", "damage%": "18%", "crithit%": "22%", "DirectHitPct": "10%", "deaths": "0" },
            "YOU": { "name": "YOU", "Job": "Pct", "encdps": "36,400", "enchps": "0", "damage%": "31%", "crithit%": "34%", "DirectHitPct": "41%", "deaths": "1" }
          }
        }"#;

        let snap = parse_combat_data(payload).expect("should parse CombatData");
        assert!(snap.is_active);
        assert_eq!(snap.title, "Eye of the Scorpion");
        assert_eq!(snap.duration, "02:15");
        assert!((snap.total_dps - 118450.5).abs() < 0.01);
        assert_eq!(snap.combatants.len(), 2);
        assert_eq!(snap.combatants[0].name, "YOU");
        assert_eq!(snap.combatants[0].job, "PCT");
        assert_eq!(snap.combatants[0].deaths, 1);
        assert_eq!(snap.combatants[1].name, "Heal Ally");
        assert_eq!(snap.combatants[1].hps, 18500.0);
    }
}
