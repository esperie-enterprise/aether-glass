#![cfg_attr(windows, windows_subsystem = "windows")]
#![cfg_attr(not(windows), allow(dead_code))]

mod audio;
mod combat_suite;
mod config;
mod rotation_coach;
mod runtime;
mod win32_ui;

use config::WinConfig;

fn main() {
    let cfg = WinConfig::load();
    win32_ui::platform::run_win32_app(cfg);
}
