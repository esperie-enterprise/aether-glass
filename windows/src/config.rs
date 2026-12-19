use serde::{Deserialize, Serialize};
use std::path::PathBuf;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WinConfig {
    #[serde(default = "default_upstream")]
    pub upstream_ws: String,
    #[serde(default = "default_proxy_port")]
    pub proxy_port: u16,
    #[serde(default = "default_true")]
    pub auto_hide_when_inactive: bool,
    #[serde(default = "default_true")]
    pub native_tts: bool,
    #[serde(default = "default_tts_rate")]
    pub tts_rate: i32,
    #[serde(default = "default_tts_volume")]
    pub tts_volume: u16,
    #[serde(default = "default_true")]
    pub native_chimes: bool,

    #[serde(default = "default_true")]
    pub hud_enabled: bool,
    #[serde(default = "default_hud_x")]
    pub hud_x: i32,
    #[serde(default = "default_hud_y")]
    pub hud_y: i32,
    #[serde(default = "default_hud_w")]
    pub hud_width: i32,
    #[serde(default = "default_hud_h")]
    pub hud_height: i32,
    #[serde(default = "default_hud_opacity")]
    pub hud_opacity: f32,

    #[serde(default = "default_true")]
    pub dps_enabled: bool,
    #[serde(default)]
    pub dps_auto_hide_out_of_combat: bool,
    #[serde(default)]
    pub dps_show_hps: bool,
    #[serde(default = "default_dps_x")]
    pub dps_x: i32,
    #[serde(default = "default_dps_y")]
    pub dps_y: i32,
    #[serde(default = "default_dps_w")]
    pub dps_width: i32,
    #[serde(default = "default_dps_h")]
    pub dps_height: i32,
    #[serde(default = "default_dps_opacity")]
    pub dps_opacity: f32,
}

fn default_upstream() -> String {
    "ws://127.0.0.1:10501/ws".to_string()
}
fn default_proxy_port() -> u16 {
    10502
}
fn default_true() -> bool {
    true
}
fn default_tts_rate() -> i32 {
    1
}
fn default_tts_volume() -> u16 {
    100
}
fn default_hud_x() -> i32 {
    700
}
fn default_hud_y() -> i32 {
    120
}
fn default_hud_w() -> i32 {
    520
}
fn default_hud_h() -> i32 {
    340
}
fn default_hud_opacity() -> f32 {
    0.96
}
fn default_dps_x() -> i32 {
    40
}
fn default_dps_y() -> i32 {
    620
}
fn default_dps_w() -> i32 {
    380
}
fn default_dps_h() -> i32 {
    240
}
fn default_dps_opacity() -> f32 {
    0.94
}

impl Default for WinConfig {
    fn default() -> Self {
        Self {
            upstream_ws: default_upstream(),
            proxy_port: default_proxy_port(),
            auto_hide_when_inactive: true,
            native_tts: true,
            tts_rate: default_tts_rate(),
            tts_volume: default_tts_volume(),
            native_chimes: true,
            hud_enabled: true,
            hud_x: default_hud_x(),
            hud_y: default_hud_y(),
            hud_width: default_hud_w(),
            hud_height: default_hud_h(),
            hud_opacity: default_hud_opacity(),
            dps_enabled: true,
            dps_auto_hide_out_of_combat: false,
            dps_show_hps: false,
            dps_x: default_dps_x(),
            dps_y: default_dps_y(),
            dps_width: default_dps_w(),
            dps_height: default_dps_h(),
            dps_opacity: default_dps_opacity(),
        }
    }
}

impl WinConfig {
    pub fn config_dir() -> PathBuf {
        if let Ok(appdata) = std::env::var("APPDATA") {
            return PathBuf::from(appdata).join("AetherGlass");
        }
        if let Ok(home) = std::env::var("HOME") {
            return PathBuf::from(home).join(".config/aether-glass");
        }
        PathBuf::from(".")
    }

    pub fn config_path() -> PathBuf {
        Self::config_dir().join("config.json")
    }

    pub fn load() -> Self {
        let p = Self::config_path();
        if let Ok(text) = std::fs::read_to_string(&p) {
            if let Ok(cfg) = serde_json::from_str::<WinConfig>(&text) {
                return cfg;
            }
        }
        let cfg = Self::default();
        cfg.save();
        cfg
    }

    pub fn save(&self) {
        let dir = Self::config_dir();
        let _ = std::fs::create_dir_all(&dir);
        if let Ok(json) = serde_json::to_string_pretty(self) {
            let _ = std::fs::write(Self::config_path(), json);
        }
    }

    /// Resolves split IR directory: `%APPDATA%\AetherGlass\ir` -> `<exe_dir>\ir` -> `resources\ir`.
    pub fn resolve_ir_dir() -> Option<PathBuf> {
        let mut candidates = vec![Self::config_dir().join("ir")];
        if let Ok(exe) = std::env::current_exe() {
            if let Some(parent) = exe.parent() {
                candidates.push(parent.join("ir"));
            }
        }
        candidates.push(PathBuf::from("resources/ir"));
        candidates
            .into_iter()
            .find(|d| d.join("index.json").is_file())
    }
}
