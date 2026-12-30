//! Pure-Rust Win32 Dark Control Panel, Per-Monitor-V2 DPI Scaling, Layered Per-Pixel-Alpha
//! Overlays (Raidboss HUD + Boss Castbar, 24-Man DPS Meter, Raid Suite, 21-Job Rotation Coach),
//! System Tray, Global Hotkey (`Ctrl+Alt+L`), and Smart `ffxiv_dx11.exe` Auto-Hide.

#[cfg(windows)]
pub mod platform {
    use crate::audio::ChimeLevel;
    use crate::config::WinConfig;
    use crate::runtime::{RuntimeBridge, RuntimeCommand, SharedOverlayState};
    use aether_proxy::crafting::{
        curated_presets, solve_optimal_macro, CrafterStatsInput, SolveRequest, SolveResponse,
    };
    use aether_proxy::dps::DpsCombatant;
    use std::ffi::c_void;
    use std::sync::{Arc, Mutex, OnceLock};
    use windows::core::{w, PCWSTR};
    use windows::Win32::Foundation::{COLORREF, HWND, LPARAM, LRESULT, POINT, RECT, SIZE, WPARAM};
    use windows::Win32::Graphics::Dwm::{DwmSetWindowAttribute, DWMWA_USE_IMMERSIVE_DARK_MODE};
    use windows::Win32::Graphics::Gdi::{
        BeginPaint, BitBlt, CreateCompatibleDC, CreateDIBSection, CreateFontW, DeleteDC,
        DeleteObject, DrawTextW, EndPaint, InvalidateRect, SelectObject, SetBkMode, SetTextColor,
        AC_SRC_ALPHA, AC_SRC_OVER, BI_RGB, BITMAPINFO, BITMAPINFOHEADER, BLENDFUNCTION,
        CLEARTYPE_QUALITY, DIB_RGB_COLORS, DT_CENTER, DT_END_ELLIPSIS, DT_LEFT, DT_RIGHT,
        DT_SINGLELINE, DT_VCENTER, FW_BOLD, FW_MEDIUM, FW_SEMIBOLD, HFONT, PAINTSTRUCT, SRCCOPY,
        TRANSPARENT,
    };
    use windows::Win32::System::DataExchange::{
        CloseClipboard, EmptyClipboard, OpenClipboard, SetClipboardData,
    };
    use windows::Win32::System::LibraryLoader::GetModuleHandleW;
    use windows::Win32::System::Memory::{GlobalAlloc, GlobalLock, GlobalUnlock, GMEM_MOVEABLE};
    use windows::Win32::System::Threading::{
        OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_WIN32,
        PROCESS_QUERY_LIMITED_INFORMATION,
    };
    use windows::Win32::UI::HiDpi::{
        GetDpiForWindow, SetProcessDpiAwarenessContext, DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2,
    };
    use windows::Win32::UI::Input::KeyboardAndMouse::{
        RegisterHotKey, UnregisterHotKey, MOD_ALT, MOD_CONTROL,
    };
    use windows::Win32::UI::Shell::{
        ShellExecuteW, Shell_NotifyIconW, NIF_ICON, NIF_MESSAGE, NIF_TIP, NIM_ADD, NIM_DELETE,
        NOTIFYICONDATAW,
    };
    use windows::Win32::UI::WindowsAndMessaging::{
        AdjustWindowRectEx, AppendMenuW, CreateIconFromResourceEx, CreatePopupMenu,
        CreateWindowExW, DefWindowProcW, DestroyMenu, DestroyWindow, DispatchMessageW,
        GetClientRect, GetCursorPos, GetForegroundWindow, GetMessageW, GetWindowLongW,
        GetWindowRect, GetWindowThreadProcessId, IsWindowVisible, KillTimer, LoadCursorW,
        LoadIconW, PostMessageW, PostQuitMessage, RegisterClassW, SetForegroundWindow, SetTimer,
        SetWindowLongW, ShowWindow, TrackPopupMenu, TranslateMessage, UpdateLayeredWindow,
        GWL_EXSTYLE, HICON, HTBOTTOMRIGHT, HTCAPTION, HTCLIENT, IDC_ARROW, IDI_APPLICATION,
        LR_DEFAULTCOLOR, MF_CHECKED, MF_GRAYED, MF_SEPARATOR, MF_STRING, MF_UNCHECKED, MSG,
        SW_HIDE, SW_RESTORE, SW_SHOW, SW_SHOWNOACTIVATE, TPM_BOTTOMALIGN, TPM_LEFTALIGN,
        ULW_ALPHA, WINDOW_EX_STYLE, WM_APP, WM_CLOSE, WM_COMMAND, WM_DESTROY, WM_ERASEBKGND,
        WM_EXITSIZEMOVE, WM_HOTKEY, WM_LBUTTONDBLCLK, WM_LBUTTONDOWN, WM_LBUTTONUP, WM_MOUSEMOVE,
        WM_NCHITTEST, WM_PAINT, WM_RBUTTONUP, WM_TIMER, WNDCLASSW, WS_CAPTION, WS_EX_LAYERED,
        WS_EX_NOACTIVATE, WS_EX_TOOLWINDOW, WS_EX_TOPMOST, WS_EX_TRANSPARENT, WS_MINIMIZEBOX,
        WS_OVERLAPPED, WS_POPUP, WS_SYSMENU,
    };

    const APP_ICON_ICO: &[u8] = include_bytes!("../assets/aetherglass.ico");

    const WM_TRAY: u32 = WM_APP + 1;
    const WM_UI_DIRTY: u32 = WM_APP + 2;
    const HOTKEY_LOCK_ID: i32 = 1;
    const TIMER_ANIM_ID: usize = 101;
    const TIMER_AUTOHIDE_ID: usize = 102;
    const TIMER_PANEL_REFRESH_ID: usize = 103;

    const MENU_SHOW_PANEL: usize = 1000;
    const MENU_UNLOCK: usize = 1001;
    const MENU_REPLAY: usize = 1002;
    const MENU_HUD_TOGGLE: usize = 1003;
    const MENU_DPS_TOGGLE: usize = 1004;
    const MENU_DPS_AUTOHIDE: usize = 1005;
    const MENU_DPS_HPS: usize = 1006;
    const MENU_DPS_RESET: usize = 1007;
    const MENU_TTS_TOGGLE: usize = 1008;
    const MENU_CHIMES_TOGGLE: usize = 1009;
    const MENU_TEST_VOICE: usize = 1010;
    const MENU_AUTOHIDE: usize = 1011;
    const MENU_OPEN_CONFIG: usize = 1012;
    const MENU_QUIT: usize = 1013;
    const MENU_CASTBAR_TOGGLE: usize = 1014;
    const MENU_RAID_SUITE_TOGGLE: usize = 1015;
    const MENU_STANCE_TOGGLE: usize = 1016;
    const MENU_ESUNA_TTS_TOGGLE: usize = 1017;
    const MENU_COACH_TOGGLE: usize = 1018;

    const PANEL_BASE_W: i32 = 540;
    const PANEL_BASE_H: i32 = 720;

    #[derive(Clone, Copy, PartialEq, Eq)]
    enum PanelAction {
        ToggleLock,
        ReplayTest,
        ResetDps,
        TestVoice,
        ToggleHud,
        HudOpacity,
        ToggleDps,
        DpsOpacity,
        ToggleDpsAutoHide,
        ToggleDpsHps,
        ToggleCastbar,
        ToggleRaidSuite,
        ToggleStance,
        ToggleEsunaTts,
        ToggleCoach,
        ToggleTts,
        ToggleChimes,
        ToggleAutoHide,
        CraftPrevPreset,
        CraftNextPreset,
        CraftToggleAdversarial,
        CraftSolve,
        CraftCopyMacro1,
        CraftCopyMacro2,
        CraftCopyMacro3,
        OpenConfig,
        HidePanel,
        QuitApp,
    }

    #[derive(Clone, Copy)]
    struct HitRegion {
        x: i32,
        y: i32,
        w: i32,
        h: i32,
        action: PanelAction,
    }

    struct GlobalUi {
        bridge: RuntimeBridge,
        ctrl_hwnd: HWND,
        panel_hwnd: HWND,
        hud_hwnd: HWND,
        dps_hwnd: HWND,
        raid_suite_hwnd: HWND,
        coach_hwnd: HWND,
        anim_running: std::sync::atomic::AtomicBool,
        panel_hits: Mutex<Vec<HitRegion>>,
        hover_action: Mutex<Option<PanelAction>>,
        craft_adversarial: Mutex<bool>,
        craft_result: Mutex<Option<SolveResponse>>,
        craft_toast: Mutex<String>,
    }

    // SAFETY: Accessed on the single Win32 UI thread (except `ctrl_hwnd` used with thread-safe `PostMessageW`).
    unsafe impl Send for GlobalUi {}
    unsafe impl Sync for GlobalUi {}

    static UI: OnceLock<GlobalUi> = OnceLock::new();

    pub fn run_win32_app(config: WinConfig) {
        unsafe {
            // Enable Per-Monitor-V2 DPI awareness for crisp Windows 10/11 text & layout
            let _ = SetProcessDpiAwarenessContext(DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2);

            let hinst = GetModuleHandleW(None).unwrap();

            register_class(hinst.into(), w!("AetherGlassCtrl"), Some(ctrl_wnd_proc));
            register_class(hinst.into(), w!("AetherGlassPanel"), Some(panel_wnd_proc));
            register_class(hinst.into(), w!("AetherGlassHud"), Some(hud_wnd_proc));
            register_class(hinst.into(), w!("AetherGlassDps"), Some(dps_wnd_proc));
            register_class(
                hinst.into(),
                w!("AetherGlassRaidSuite"),
                Some(raid_suite_wnd_proc),
            );
            register_class(hinst.into(), w!("AetherGlassCoach"), Some(coach_wnd_proc));

            let ctrl_hwnd = CreateWindowExW(
                WS_EX_TOOLWINDOW,
                w!("AetherGlassCtrl"),
                w!("AetherGlass"),
                WS_POPUP,
                0,
                0,
                1,
                1,
                None,
                None,
                hinst,
                None,
            )
            .unwrap();

            // Create native Windows 11 dark Control Panel window
            let panel_style = WS_OVERLAPPED | WS_CAPTION | WS_SYSMENU | WS_MINIMIZEBOX;
            let mut wr = RECT {
                left: 0,
                top: 0,
                right: PANEL_BASE_W,
                bottom: PANEL_BASE_H,
            };
            let _ = AdjustWindowRectEx(&mut wr, panel_style, false, WINDOW_EX_STYLE(0));
            let panel_hwnd = CreateWindowExW(
                WINDOW_EX_STYLE(0),
                w!("AetherGlassPanel"),
                w!("AetherGlass — Native FFXIV Overlays"),
                panel_style,
                config.control_panel_x,
                config.control_panel_y,
                wr.right - wr.left,
                wr.bottom - wr.top,
                None,
                None,
                hinst,
                None,
            )
            .unwrap();

            // Enable native Windows 11 dark titlebar
            let dark_mode: i32 = 1;
            let _ = DwmSetWindowAttribute(
                panel_hwnd,
                DWMWA_USE_IMMERSIVE_DARK_MODE,
                (&dark_mode as *const i32) as *const c_void,
                std::mem::size_of::<i32>() as u32,
            );

            // Resize panel for current monitor DPI
            let dpi = GetDpiForWindow(panel_hwnd).max(96) as i32;
            if dpi != 96 {
                let mut scaled_rc = RECT {
                    left: 0,
                    top: 0,
                    right: (PANEL_BASE_W * dpi) / 96,
                    bottom: (PANEL_BASE_H * dpi) / 96,
                };
                let _ = AdjustWindowRectEx(&mut scaled_rc, panel_style, false, WINDOW_EX_STYLE(0));
                let _ = windows::Win32::UI::WindowsAndMessaging::SetWindowPos(
                    panel_hwnd,
                    None,
                    config.control_panel_x,
                    config.control_panel_y,
                    scaled_rc.right - scaled_rc.left,
                    scaled_rc.bottom - scaled_rc.top,
                    windows::Win32::UI::WindowsAndMessaging::SWP_NOZORDER
                        | windows::Win32::UI::WindowsAndMessaging::SWP_NOACTIVATE,
                );
            }

            let base_ex = WS_EX_LAYERED
                | WS_EX_TRANSPARENT
                | WS_EX_TOPMOST
                | WS_EX_NOACTIVATE
                | WS_EX_TOOLWINDOW;

            let hud_hwnd = CreateWindowExW(
                base_ex,
                w!("AetherGlassHud"),
                w!("AetherGlass HUD"),
                WS_POPUP,
                config.hud_x,
                config.hud_y,
                config.hud_width,
                config.hud_height,
                None,
                None,
                hinst,
                None,
            )
            .unwrap();

            let dps_hwnd = CreateWindowExW(
                base_ex,
                w!("AetherGlassDps"),
                w!("AetherGlass DPS"),
                WS_POPUP,
                config.dps_x,
                config.dps_y,
                config.dps_width,
                config.dps_height,
                None,
                None,
                hinst,
                None,
            )
            .unwrap();

            let raid_suite_hwnd = CreateWindowExW(
                base_ex,
                w!("AetherGlassRaidSuite"),
                w!("AetherGlass Raid Suite"),
                WS_POPUP,
                config.raid_suite_x,
                config.raid_suite_y,
                config.raid_suite_width,
                config.raid_suite_height,
                None,
                None,
                hinst,
                None,
            )
            .unwrap();

            let coach_hwnd = CreateWindowExW(
                base_ex,
                w!("AetherGlassCoach"),
                w!("AetherGlass Rotation Coach"),
                WS_POPUP,
                config.rotation_coach_x,
                config.rotation_coach_y,
                config.rotation_coach_width,
                config.rotation_coach_height,
                None,
                None,
                hinst,
                None,
            )
            .unwrap();

            let show_panel = config.control_panel_visible;
            let ctrl_raw = ctrl_hwnd.0 as usize;
            let notifier: Arc<dyn Fn() + Send + Sync> = Arc::new(move || {
                let _ = PostMessageW(
                    HWND(ctrl_raw as *mut c_void),
                    WM_UI_DIRTY,
                    WPARAM(0),
                    LPARAM(0),
                );
            });

            let bridge = RuntimeBridge::start(config, notifier);
            let _ = UI.set(GlobalUi {
                bridge,
                ctrl_hwnd,
                panel_hwnd,
                hud_hwnd,
                dps_hwnd,
                raid_suite_hwnd,
                coach_hwnd,
                anim_running: std::sync::atomic::AtomicBool::new(false),
                panel_hits: Mutex::new(Vec::new()),
                hover_action: Mutex::new(None),
                craft_adversarial: Mutex::new(false),
                craft_result: Mutex::new(None),
                craft_toast: Mutex::new(String::new()),
            });

            add_tray_icon(ctrl_hwnd);
            let _ = RegisterHotKey(ctrl_hwnd, HOTKEY_LOCK_ID, MOD_CONTROL | MOD_ALT, 'L' as u32);
            let _ = SetTimer(ctrl_hwnd, TIMER_AUTOHIDE_ID, 2000, None);
            let _ = SetTimer(ctrl_hwnd, TIMER_PANEL_REFRESH_ID, 1000, None);

            if show_panel {
                let _ = ShowWindow(panel_hwnd, SW_SHOW);
            }
            refresh_all_overlays();

            let mut msg = MSG::default();
            while GetMessageW(&mut msg, None, 0, 0).into() {
                let _ = TranslateMessage(&msg);
                DispatchMessageW(&msg);
            }

            let _ = UnregisterHotKey(ctrl_hwnd, HOTKEY_LOCK_ID);
            remove_tray_icon(ctrl_hwnd);
            if let Some(ui) = UI.get() {
                ui.bridge.audio.shutdown();
            }
        }
    }

    unsafe fn load_embedded_crystal_icon(target_px: u8) -> HICON {
        if APP_ICON_ICO.len() >= 22 {
            let count = u16::from_le_bytes([APP_ICON_ICO[4], APP_ICON_ICO[5]]) as usize;
            let mut best_slice: Option<&[u8]> = None;
            for i in 0..count {
                let off = 6 + i * 16;
                if off + 16 > APP_ICON_ICO.len() {
                    break;
                }
                let w = APP_ICON_ICO[off];
                let len = u32::from_le_bytes([
                    APP_ICON_ICO[off + 8],
                    APP_ICON_ICO[off + 9],
                    APP_ICON_ICO[off + 10],
                    APP_ICON_ICO[off + 11],
                ]) as usize;
                let img_off = u32::from_le_bytes([
                    APP_ICON_ICO[off + 12],
                    APP_ICON_ICO[off + 13],
                    APP_ICON_ICO[off + 14],
                    APP_ICON_ICO[off + 15],
                ]) as usize;
                if img_off + len <= APP_ICON_ICO.len() {
                    let slice = &APP_ICON_ICO[img_off..img_off + len];
                    if w == target_px {
                        best_slice = Some(slice);
                        break;
                    }
                    if best_slice.is_none() {
                        best_slice = Some(slice);
                    }
                }
            }
            if let Some(png_bytes) = best_slice {
                if let Ok(hicon) = CreateIconFromResourceEx(
                    png_bytes,
                    true,
                    0x0003_0000,
                    target_px as i32,
                    target_px as i32,
                    LR_DEFAULTCOLOR,
                ) {
                    return hicon;
                }
            }
        }
        LoadIconW(None, IDI_APPLICATION).unwrap_or_default()
    }

    unsafe fn register_class(
        hinst: windows::Win32::Foundation::HINSTANCE,
        name: PCWSTR,
        proc: windows::Win32::UI::WindowsAndMessaging::WNDPROC,
    ) {
        let wc = WNDCLASSW {
            lpfnWndProc: proc,
            hInstance: hinst,
            hIcon: load_embedded_crystal_icon(48),
            hCursor: LoadCursorW(None, IDC_ARROW).unwrap_or_default(),
            lpszClassName: name,
            ..Default::default()
        };
        RegisterClassW(&wc);
    }

    unsafe fn add_tray_icon(hwnd: HWND) {
        let mut nid = NOTIFYICONDATAW {
            cbSize: std::mem::size_of::<NOTIFYICONDATAW>() as u32,
            hWnd: hwnd,
            uID: 1,
            uFlags: NIF_ICON | NIF_MESSAGE | NIF_TIP,
            uCallbackMessage: WM_TRAY,
            hIcon: load_embedded_crystal_icon(32),
            ..Default::default()
        };
        let tip: Vec<u16> = "AetherGlass — Left-click for Control Panel · Right-click for Menu"
            .encode_utf16()
            .collect();
        for (i, ch) in tip.iter().take(nid.szTip.len() - 1).enumerate() {
            nid.szTip[i] = *ch;
        }
        let _ = Shell_NotifyIconW(NIM_ADD, &nid);
    }

    unsafe fn remove_tray_icon(hwnd: HWND) {
        let nid = NOTIFYICONDATAW {
            cbSize: std::mem::size_of::<NOTIFYICONDATAW>() as u32,
            hWnd: hwnd,
            uID: 1,
            ..Default::default()
        };
        let _ = Shell_NotifyIconW(NIM_DELETE, &nid);
    }

    unsafe fn show_control_panel() {
        let Some(ui) = UI.get() else { return };
        if let Ok(mut st) = ui.bridge.shared.lock() {
            st.config.control_panel_visible = true;
            st.config.save();
        }
        let _ = ShowWindow(ui.panel_hwnd, SW_RESTORE);
        let _ = ShowWindow(ui.panel_hwnd, SW_SHOW);
        let _ = SetForegroundWindow(ui.panel_hwnd);
        let _ = InvalidateRect(ui.panel_hwnd, None, false);
    }

    unsafe fn hide_control_panel() {
        let Some(ui) = UI.get() else { return };
        if let Ok(mut st) = ui.bridge.shared.lock() {
            st.config.control_panel_visible = false;
            st.config.save();
        }
        let _ = ShowWindow(ui.panel_hwnd, SW_HIDE);
    }

    unsafe fn show_tray_menu(hwnd: HWND) {
        let Some(ui) = UI.get() else { return };
        let stats = ui.bridge.stats();
        let (cfg, is_locked, zones, active_zone) = {
            let Ok(st) = ui.bridge.shared.lock() else { return };
            (
                st.config.clone(),
                st.is_locked,
                st.zone_count,
                st.active_zone.clone(),
            )
        };

        let Ok(menu) = CreatePopupMenu() else { return };
        let status_txt = if stats.upstream_reachable {
            format!(
                "ACT: Connected · Dropped {:.1}% ({}/{})",
                stats.drop_ratio_pct, stats.dropped_log_lines, stats.total_log_lines
            )
        } else {
            format!("ACT: Waiting for {}", stats.upstream)
        };
        append_menu(menu, 0, &status_txt, MF_STRING | MF_GRAYED);
        let ir_txt = if active_zone.is_empty() {
            format!("Native IR: {zones} zones (ARR-DT)")
        } else {
            format!("Native IR: {zones} zones · {active_zone}")
        };
        append_menu(menu, 0, &ir_txt, MF_STRING | MF_GRAYED);
        let _ = AppendMenuW(menu, MF_SEPARATOR, 0, PCWSTR::null());

        append_menu(menu, MENU_SHOW_PANEL, "Open Control Panel...", MF_STRING);
        let lock_lbl = if is_locked {
            "Unlock Overlays (Ctrl+Alt+L)"
        } else {
            "Lock Overlays (Ctrl+Alt+L)"
        };
        append_menu(menu, MENU_UNLOCK, lock_lbl, MF_STRING);
        append_menu(menu, MENU_REPLAY, "Replay Test Fight", MF_STRING);
        let _ = AppendMenuW(menu, MF_SEPARATOR, 0, PCWSTR::null());

        append_menu(
            menu,
            MENU_HUD_TOGGLE,
            "Raidboss HUD",
            MF_STRING | if cfg.hud_enabled { MF_CHECKED } else { MF_UNCHECKED },
        );
        append_menu(
            menu,
            MENU_CASTBAR_TOGGLE,
            "  Boss Castbar",
            MF_STRING | if cfg.boss_castbar_enabled { MF_CHECKED } else { MF_UNCHECKED },
        );
        append_menu(
            menu,
            MENU_DPS_TOGGLE,
            "Native DPS Meter",
            MF_STRING | if cfg.dps_enabled { MF_CHECKED } else { MF_UNCHECKED },
        );
        append_menu(
            menu,
            MENU_DPS_AUTOHIDE,
            "  Hide DPS Out of Combat",
            MF_STRING | if cfg.dps_auto_hide_out_of_combat { MF_CHECKED } else { MF_UNCHECKED },
        );
        append_menu(
            menu,
            MENU_DPS_HPS,
            "  Show DH% / HPS",
            MF_STRING | if cfg.dps_show_hps { MF_CHECKED } else { MF_UNCHECKED },
        );
        append_menu(menu, MENU_DPS_RESET, "  Reset DPS Encounter", MF_STRING);
        append_menu(
            menu,
            MENU_RAID_SUITE_TOGGLE,
            "Raid Suite (Mits · 2m · Esuna/Rez)",
            MF_STRING | if cfg.raid_suite_enabled { MF_CHECKED } else { MF_UNCHECKED },
        );
        append_menu(
            menu,
            MENU_STANCE_TOGGLE,
            "  Stance Watchdog",
            MF_STRING | if cfg.stance_watchdog_enabled { MF_CHECKED } else { MF_UNCHECKED },
        );
        append_menu(
            menu,
            MENU_ESUNA_TTS_TOGGLE,
            "  Esuna TTS Hints",
            MF_STRING | if cfg.esuna_tts_hint_enabled { MF_CHECKED } else { MF_UNCHECKED },
        );
        append_menu(
            menu,
            MENU_COACH_TOGGLE,
            "Rotation Coach (21 Jobs)",
            MF_STRING | if cfg.rotation_coach_enabled { MF_CHECKED } else { MF_UNCHECKED },
        );
        let _ = AppendMenuW(menu, MF_SEPARATOR, 0, PCWSTR::null());

        append_menu(
            menu,
            MENU_TTS_TOGGLE,
            "Native Windows TTS (SAPI)",
            MF_STRING | if cfg.native_tts { MF_CHECKED } else { MF_UNCHECKED },
        );
        append_menu(
            menu,
            MENU_CHIMES_TOGGLE,
            "Audio Chimes (Alarm/Alert/Info)",
            MF_STRING | if cfg.native_chimes { MF_CHECKED } else { MF_UNCHECKED },
        );
        // Double ampersand (`&&`) renders a literal `&` in Win32 menus
        append_menu(menu, MENU_TEST_VOICE, "Test Voice && Chime", MF_STRING);
        let _ = AppendMenuW(menu, MF_SEPARATOR, 0, PCWSTR::null());

        append_menu(
            menu,
            MENU_AUTOHIDE,
            "Auto-Hide When FFXIV Inactive",
            MF_STRING | if cfg.auto_hide_when_inactive { MF_CHECKED } else { MF_UNCHECKED },
        );
        append_menu(menu, MENU_OPEN_CONFIG, "Open config.json", MF_STRING);
        let _ = AppendMenuW(menu, MF_SEPARATOR, 0, PCWSTR::null());
        append_menu(menu, MENU_QUIT, "Quit AetherGlass", MF_STRING);

        let mut pt = POINT::default();
        let _ = GetCursorPos(&mut pt);
        let _ = SetForegroundWindow(hwnd);
        let _ = TrackPopupMenu(menu, TPM_LEFTALIGN | TPM_BOTTOMALIGN, pt.x, pt.y, 0, hwnd, None);
        let _ = DestroyMenu(menu);
    }

    unsafe fn append_menu(
        menu: windows::Win32::UI::WindowsAndMessaging::HMENU,
        id: usize,
        text: &str,
        flags: windows::Win32::UI::WindowsAndMessaging::MENU_ITEM_FLAGS,
    ) {
        let wide: Vec<u16> = text.encode_utf16().chain(std::iter::once(0)).collect();
        let _ = AppendMenuW(menu, flags, id, PCWSTR(wide.as_ptr()));
    }

    unsafe fn toggle_lock() {
        let Some(ui) = UI.get() else { return };
        let locked = {
            let Ok(mut st) = ui.bridge.shared.lock() else { return };
            st.is_locked = !st.is_locked;
            st.is_locked
        };
        for hwnd in [
            ui.hud_hwnd,
            ui.dps_hwnd,
            ui.raid_suite_hwnd,
            ui.coach_hwnd,
        ] {
            let ex = GetWindowLongW(hwnd, GWL_EXSTYLE);
            let new_ex = if locked {
                ex | (WS_EX_TRANSPARENT.0 as i32)
            } else {
                ex & !(WS_EX_TRANSPARENT.0 as i32)
            };
            SetWindowLongW(hwnd, GWL_EXSTYLE, new_ex);
        }
        refresh_all_overlays();
    }

    unsafe fn is_ffxiv_foreground_or_visible() -> bool {
        let fg = GetForegroundWindow();
        if fg.0.is_null() {
            return false;
        }
        let mut pid = 0u32;
        GetWindowThreadProcessId(fg, Some(&mut pid));
        if pid == 0 {
            return false;
        }
        if let Ok(proc_h) = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid) {
            let mut buf = [0u16; 260];
            let mut len = buf.len() as u32;
            let ok = QueryFullProcessImageNameW(
                proc_h,
                PROCESS_NAME_WIN32,
                windows::core::PWSTR(buf.as_mut_ptr()),
                &mut len,
            )
            .is_ok();
            let _ = windows::Win32::Foundation::CloseHandle(proc_h);
            if ok {
                let path = String::from_utf16_lossy(&buf[..len as usize]).to_lowercase();
                if path.contains("ffxiv_dx11.exe") || path.contains("aetherglass.exe") {
                    return true;
                }
            }
        }
        false
    }

    unsafe fn refresh_all_overlays() {
        let Some(ui) = UI.get() else { return };
        let snap = {
            let Ok(mut st) = ui.bridge.shared.lock() else { return };
            st.prune_expired_alerts();
            st.clone()
        };

        let needs_anim = snap.needs_animation_tick();
        let was_running = ui
            .anim_running
            .swap(needs_anim, std::sync::atomic::Ordering::Relaxed);
        if needs_anim && !was_running {
            let _ = SetTimer(ui.ctrl_hwnd, TIMER_ANIM_ID, 33, None);
        } else if !needs_anim && was_running {
            let _ = KillTimer(ui.ctrl_hwnd, TIMER_ANIM_ID);
        }

        let visible = !snap.config.auto_hide_when_inactive
            || !snap.is_locked
            || snap.is_replaying
            || is_ffxiv_foreground_or_visible();

        if visible && snap.config.hud_enabled {
            let _ = ShowWindow(ui.hud_hwnd, SW_SHOWNOACTIVATE);
            render_hud_window(ui.hud_hwnd, &snap);
        } else {
            let _ = ShowWindow(ui.hud_hwnd, SW_HIDE);
        }

        let hide_dps_ooc = snap.config.dps_auto_hide_out_of_combat
            && snap.is_locked
            && !snap.dps.as_ref().map(|d| d.is_active).unwrap_or(false);
        if visible && snap.config.dps_enabled && !hide_dps_ooc {
            let _ = ShowWindow(ui.dps_hwnd, SW_SHOWNOACTIVATE);
            render_dps_window(ui.dps_hwnd, &snap);
        } else {
            let _ = ShowWindow(ui.dps_hwnd, SW_HIDE);
        }

        let cs = &snap.combat_suite;
        let has_raid_suite_content = !snap.is_locked
            || cs.stance_warning.is_some()
            || !cs.active_mits.is_empty()
            || !cs.active_bursts.is_empty()
            || !cs.esuna_targets.is_empty()
            || !cs.dead_members.is_empty();
        if visible && snap.config.raid_suite_enabled && has_raid_suite_content {
            let _ = ShowWindow(ui.raid_suite_hwnd, SW_SHOWNOACTIVATE);
            render_raid_suite_window(ui.raid_suite_hwnd, &snap);
        } else {
            let _ = ShowWindow(ui.raid_suite_hwnd, SW_HIDE);
        }

        let rc = &snap.rotation_coach;
        let has_coach_content =
            !snap.is_locked || rc.in_combat || rc.last_report.is_some() || snap.is_replaying;
        if visible && snap.config.rotation_coach_enabled && has_coach_content {
            let _ = ShowWindow(ui.coach_hwnd, SW_SHOWNOACTIVATE);
            render_coach_window(ui.coach_hwnd, &snap);
        } else {
            let _ = ShowWindow(ui.coach_hwnd, SW_HIDE);
        }

        if IsWindowVisible(ui.panel_hwnd).as_bool() {
            let _ = InvalidateRect(ui.panel_hwnd, None, false);
        }
    }

    // MARK: - 32-bit Premultiplied BGRA DIB Helpers

    unsafe fn draw_layered_surface<F>(hwnd: HWND, opacity: f32, draw_fn: F)
    where
        F: FnOnce(&mut [u32], i32, i32, windows::Win32::Graphics::Gdi::HDC),
    {
        let mut rc = RECT::default();
        if GetWindowRect(hwnd, &mut rc).is_err() {
            return;
        }
        let w = (rc.right - rc.left).max(1);
        let h = (rc.bottom - rc.top).max(1);

        let hdc = CreateCompatibleDC(None);
        let bmi = BITMAPINFO {
            bmiHeader: BITMAPINFOHEADER {
                biSize: std::mem::size_of::<BITMAPINFOHEADER>() as u32,
                biWidth: w,
                biHeight: -h,
                biPlanes: 1,
                biBitCount: 32,
                biCompression: BI_RGB.0,
                ..Default::default()
            },
            ..Default::default()
        };

        let mut bits: *mut c_void = std::ptr::null_mut();
        let Ok(hbmp) = CreateDIBSection(hdc, &bmi, DIB_RGB_COLORS, &mut bits, None, 0) else {
            let _ = DeleteDC(hdc);
            return;
        };
        let old = SelectObject(hdc, hbmp);
        let pixels = std::slice::from_raw_parts_mut(bits as *mut u32, (w * h) as usize);
        pixels.fill(0);

        draw_fn(pixels, w, h, hdc);

        let pt_src = POINT { x: 0, y: 0 };
        let pt_dst = POINT { x: rc.left, y: rc.top };
        let size = SIZE { cx: w, cy: h };
        let blend = BLENDFUNCTION {
            BlendOp: AC_SRC_OVER as u8,
            BlendFlags: 0,
            SourceConstantAlpha: (opacity.clamp(0.2, 1.0) * 255.0) as u8,
            AlphaFormat: AC_SRC_ALPHA as u8,
        };
        let _ = UpdateLayeredWindow(
            hwnd,
            None,
            Some(&pt_dst),
            Some(&size),
            hdc,
            Some(&pt_src),
            COLORREF(0),
            Some(&blend),
            ULW_ALPHA,
        );

        SelectObject(hdc, old);
        let _ = DeleteObject(hbmp);
        let _ = DeleteDC(hdc);
    }

    #[inline]
    fn premul(a: u8, r: u8, g: u8, b: u8) -> u32 {
        let af = a as u32;
        let pr = (r as u32 * af) / 255;
        let pg = (g as u32 * af) / 255;
        let pb = (b as u32 * af) / 255;
        (af << 24) | (pr << 16) | (pg << 8) | pb
    }

    #[inline]
    fn solid(r: u8, g: u8, b: u8) -> u32 {
        0xFF00_0000 | ((r as u32) << 16) | ((g as u32) << 8) | (b as u32)
    }

    /// Win32 GDI `COLORREF` is `0x00BBGGRR`.
    #[inline]
    fn rgb(r: u8, g: u8, b: u8) -> u32 {
        ((b as u32) << 16) | ((g as u32) << 8) | (r as u32)
    }

    fn fill_rect_alpha(
        pixels: &mut [u32],
        buf_w: i32,
        buf_h: i32,
        x: i32,
        y: i32,
        rw: i32,
        rh: i32,
        color: u32,
    ) {
        let x0 = x.max(0).min(buf_w);
        let y0 = y.max(0).min(buf_h);
        let x1 = (x + rw).max(0).min(buf_w);
        let y1 = (y + rh).max(0).min(buf_h);
        for py in y0..y1 {
            let row = (py * buf_w) as usize;
            for px in x0..x1 {
                pixels[row + px as usize] = color;
            }
        }
    }

    fn draw_border_alpha(
        pixels: &mut [u32],
        buf_w: i32,
        buf_h: i32,
        x: i32,
        y: i32,
        rw: i32,
        rh: i32,
        thick: i32,
        color: u32,
    ) {
        fill_rect_alpha(pixels, buf_w, buf_h, x, y, rw, thick, color);
        fill_rect_alpha(pixels, buf_w, buf_h, x, y + rh - thick, rw, thick, color);
        fill_rect_alpha(pixels, buf_w, buf_h, x, y, thick, rh, color);
        fill_rect_alpha(pixels, buf_w, buf_h, x + rw - thick, y, thick, rh, color);
    }

    unsafe fn draw_gdi_text(
        hdc: windows::Win32::Graphics::Gdi::HDC,
        pixels: &mut [u32],
        buf_w: i32,
        buf_h: i32,
        text: &str,
        x: i32,
        y: i32,
        w: i32,
        h: i32,
        size: i32,
        weight: i32,
        color_ref: u32,
        align: u32,
    ) {
        let font: HFONT = CreateFontW(
            -size,
            0,
            0,
            0,
            weight,
            0,
            0,
            0,
            0,
            0,
            0,
            CLEARTYPE_QUALITY.0 as u32,
            0,
            w!("Segoe UI"),
        );
        let old = SelectObject(hdc, font);
        SetBkMode(hdc, TRANSPARENT);
        SetTextColor(hdc, COLORREF(color_ref));
        let mut rect = RECT {
            left: x,
            top: y,
            right: x + w,
            bottom: y + h,
        };
        let mut wide: Vec<u16> = text.encode_utf16().collect();
        let _ = DrawTextW(
            hdc,
            &mut wide,
            &mut rect,
            windows::Win32::Graphics::Gdi::DRAW_TEXT_FORMAT(
                align | DT_VCENTER.0 | DT_SINGLELINE.0 | DT_END_ELLIPSIS.0,
            ),
        );
        SelectObject(hdc, old);
        let _ = DeleteObject(font);

        let x0 = x.max(0).min(buf_w);
        let y0 = y.max(0).min(buf_h);
        let x1 = (x + w).max(0).min(buf_w);
        let y1 = (y + h).max(0).min(buf_h);
        for py in y0..y1 {
            let row = (py * buf_w) as usize;
            for px in x0..x1 {
                let idx = row + px as usize;
                let p = pixels[idx];
                if (p & 0xFF00_0000) == 0 && (p & 0x00FF_FFFF) != 0 {
                    pixels[idx] = p | 0xFF00_0000;
                }
            }
        }
    }

    // MARK: - Dark Native Windows 11 Control Panel Renderer

    unsafe fn paint_control_panel(hwnd: HWND) {
        let Some(ui) = UI.get() else { return };
        let mut ps = PAINTSTRUCT::default();
        let win_hdc = BeginPaint(hwnd, &mut ps);

        let mut crc = RECT::default();
        let _ = GetClientRect(hwnd, &mut crc);
        let w = (crc.right - crc.left).max(1);
        let h = (crc.bottom - crc.top).max(1);
        let dpi = GetDpiForWindow(hwnd).max(96) as f32;
        let sc = |v: i32| -> i32 { ((v as f32) * (dpi / 96.0)).round() as i32 };

        let mem_dc = CreateCompatibleDC(win_hdc);
        let bmi = BITMAPINFO {
            bmiHeader: BITMAPINFOHEADER {
                biSize: std::mem::size_of::<BITMAPINFOHEADER>() as u32,
                biWidth: w,
                biHeight: -h,
                biPlanes: 1,
                biBitCount: 32,
                biCompression: BI_RGB.0,
                ..Default::default()
            },
            ..Default::default()
        };
        let mut bits: *mut c_void = std::ptr::null_mut();
        let Ok(hbmp) = CreateDIBSection(mem_dc, &bmi, DIB_RGB_COLORS, &mut bits, None, 0) else {
            let _ = DeleteDC(mem_dc);
            let _ = EndPaint(hwnd, &ps);
            return;
        };
        let old_bmp = SelectObject(mem_dc, hbmp);
        let px = std::slice::from_raw_parts_mut(bits as *mut u32, (w * h) as usize);

        let stats = ui.bridge.stats();
        let snap = ui.bridge.shared.lock().map(|s| s.clone()).ok();
        let hovered = ui.hover_action.lock().ok().and_then(|g| *g);
        let mut hits: Vec<HitRegion> = Vec::new();

        // Dark slate background (#181C24)
        px.fill(solid(24, 28, 36));
        let pad = sc(18);
        let cw = w - pad * 2;

        if let Some(snap) = snap {
            let cfg = &snap.config;
            let mut y = sc(14);

            // Title & Version Badge
            draw_gdi_text(
                mem_dc,
                px,
                w,
                h,
                "AetherGlass — Native Windows FFXIV Overlays",
                pad,
                y,
                cw - sc(62),
                sc(24),
                sc(16),
                FW_BOLD.0 as i32,
                rgb(242, 245, 250),
                DT_LEFT.0,
            );
            fill_rect_alpha(px, w, h, pad + cw - sc(56), y + sc(2), sc(56), sc(20), solid(34, 48, 72));
            draw_border_alpha(px, w, h, pad + cw - sc(56), y + sc(2), sc(56), sc(20), 1, solid(66, 130, 224));
            draw_gdi_text(
                mem_dc,
                px,
                w,
                h,
                "v1.6.1",
                pad + cw - sc(56),
                y + sc(2),
                sc(56),
                sc(20),
                sc(11),
                FW_SEMIBOLD.0 as i32,
                rgb(138, 198, 255),
                DT_CENTER.0,
            );
            y += sc(26);

            // Live ACT Connection Status
            let (status_line, status_col) = if stats.upstream_reachable {
                (
                    format!("● ACT: Connected · Embedded Rust Proxy (:{})", cfg.proxy_port),
                    rgb(74, 222, 128),
                )
            } else {
                (
                    format!("● ACT: Waiting for {} (OverlayPlugin WSServer)", cfg.upstream_ws),
                    rgb(251, 191, 36),
                )
            };
            draw_gdi_text(
                mem_dc,
                px,
                w,
                h,
                &status_line,
                pad,
                y,
                cw,
                sc(20),
                sc(13),
                FW_SEMIBOLD.0 as i32,
                status_col,
                DT_LEFT.0,
            );
            y += sc(20);

            // Telemetry Line
            let zone_suffix = if snap.active_zone.is_empty() {
                "Ready".to_string()
            } else {
                format!("{} [{}]", snap.active_zone, snap.active_zone_mode)
            };
            let telem = format!(
                "Dropped: {} / {} ({:.1}%) · Native IR: {} zones · {}",
                stats.dropped_log_lines,
                stats.total_log_lines,
                stats.drop_ratio_pct,
                snap.zone_count,
                zone_suffix
            );
            draw_gdi_text(
                mem_dc,
                px,
                w,
                h,
                &telem,
                pad,
                y,
                cw,
                sc(18),
                sc(11),
                FW_MEDIUM.0 as i32,
                rgb(154, 166, 188),
                DT_LEFT.0,
            );
            y += sc(24);

            // Divider
            fill_rect_alpha(px, w, h, pad, y, cw, 1, solid(48, 56, 72));
            y += sc(12);

            // Quick Action Row (3 buttons)
            let gap = sc(8);
            let bw3 = (cw - gap * 2) / 3;
            let bh = sc(30);
            let lock_txt = if snap.is_locked {
                "Unlock Overlays (Ctrl+Alt+L)"
            } else {
                "Lock Overlays (Ctrl+Alt+L)"
            };
            draw_button(
                mem_dc,
                px,
                w,
                h,
                pad,
                y,
                bw3 + sc(26),
                bh,
                lock_txt,
                !snap.is_locked,
                hovered == Some(PanelAction::ToggleLock),
                sc(12),
            );
            hits.push(HitRegion {
                x: pad,
                y,
                w: bw3 + sc(26),
                h: bh,
                action: PanelAction::ToggleLock,
            });

            let x2 = pad + bw3 + sc(26) + gap;
            let bw_mid = (cw - (bw3 + sc(26)) - gap * 2) / 2;
            draw_button(
                mem_dc,
                px,
                w,
                h,
                x2,
                y,
                bw_mid,
                bh,
                "Replay Test Fight",
                snap.is_replaying,
                hovered == Some(PanelAction::ReplayTest),
                sc(12),
            );
            hits.push(HitRegion {
                x: x2,
                y,
                w: bw_mid,
                h: bh,
                action: PanelAction::ReplayTest,
            });

            let x3 = x2 + bw_mid + gap;
            draw_button(
                mem_dc,
                px,
                w,
                h,
                x3,
                y,
                cw - (x3 - pad),
                bh,
                "Reset DPS",
                false,
                hovered == Some(PanelAction::ResetDps),
                sc(12),
            );
            hits.push(HitRegion {
                x: x3,
                y,
                w: cw - (x3 - pad),
                h: bh,
                action: PanelAction::ResetDps,
            });
            y += bh + sc(14);

            // Section: Overlays & Opacity
            draw_section_header(mem_dc, px, w, h, pad, y, cw, "OVERLAYS & OPACITY", sc(11));
            y += sc(20);

            // Card container for Overlays
            let card1_h = sc(100);
            fill_rect_alpha(px, w, h, pad, y, cw, card1_h, solid(30, 36, 48));
            draw_border_alpha(px, w, h, pad, y, cw, card1_h, 1, solid(48, 58, 76));

            let mut cy = y + sc(10);
            let cpad = pad + sc(12);
            let check_w = sc(190);
            let slider_x = cpad + check_w;
            let slider_w = cw - check_w - sc(74);

            // Row 1: Raidboss HUD + Opacity Slider
            draw_checkbox(
                mem_dc,
                px,
                w,
                h,
                cpad,
                cy,
                check_w,
                sc(22),
                "Raidboss HUD",
                cfg.hud_enabled,
                hovered == Some(PanelAction::ToggleHud),
                sc(13),
            );
            hits.push(HitRegion {
                x: cpad,
                y: cy,
                w: check_w,
                h: sc(22),
                action: PanelAction::ToggleHud,
            });
            draw_slider(
                mem_dc,
                px,
                w,
                h,
                slider_x,
                cy,
                slider_w,
                sc(22),
                cfg.hud_opacity,
                sc(12),
            );
            hits.push(HitRegion {
                x: slider_x,
                y: cy,
                w: slider_w,
                h: sc(22),
                action: PanelAction::HudOpacity,
            });
            cy += sc(28);

            // Row 2: Native DPS Meter + Opacity Slider
            draw_checkbox(
                mem_dc,
                px,
                w,
                h,
                cpad,
                cy,
                check_w,
                sc(22),
                "Native DPS Meter (24m)",
                cfg.dps_enabled,
                hovered == Some(PanelAction::ToggleDps),
                sc(13),
            );
            hits.push(HitRegion {
                x: cpad,
                y: cy,
                w: check_w,
                h: sc(22),
                action: PanelAction::ToggleDps,
            });
            draw_slider(
                mem_dc,
                px,
                w,
                h,
                slider_x,
                cy,
                slider_w,
                sc(22),
                cfg.dps_opacity,
                sc(12),
            );
            hits.push(HitRegion {
                x: slider_x,
                y: cy,
                w: slider_w,
                h: sc(22),
                action: PanelAction::DpsOpacity,
            });
            cy += sc(28);

            // Row 3: DPS options + Boss Castbar
            let col3 = (cw - sc(24)) / 3;
            draw_checkbox(
                mem_dc,
                px,
                w,
                h,
                cpad,
                cy,
                col3,
                sc(22),
                "Hide DPS OOC",
                cfg.dps_auto_hide_out_of_combat,
                hovered == Some(PanelAction::ToggleDpsAutoHide),
                sc(12),
            );
            hits.push(HitRegion {
                x: cpad,
                y: cy,
                w: col3,
                h: sc(22),
                action: PanelAction::ToggleDpsAutoHide,
            });
            draw_checkbox(
                mem_dc,
                px,
                w,
                h,
                cpad + col3,
                cy,
                col3,
                sc(22),
                "Show DH% / HPS",
                cfg.dps_show_hps,
                hovered == Some(PanelAction::ToggleDpsHps),
                sc(12),
            );
            hits.push(HitRegion {
                x: cpad + col3,
                y: cy,
                w: col3,
                h: sc(22),
                action: PanelAction::ToggleDpsHps,
            });
            draw_checkbox(
                mem_dc,
                px,
                w,
                h,
                cpad + col3 * 2,
                cy,
                col3,
                sc(22),
                "Boss Castbar",
                cfg.boss_castbar_enabled,
                hovered == Some(PanelAction::ToggleCastbar),
                sc(12),
            );
            hits.push(HitRegion {
                x: cpad + col3 * 2,
                y: cy,
                w: col3,
                h: sc(22),
                action: PanelAction::ToggleCastbar,
            });
            y += card1_h + sc(14);

            // Section: Combat Suite & Rotation Coach
            draw_section_header(
                mem_dc,
                px,
                w,
                h,
                pad,
                y,
                cw,
                "COMBAT SUITE & ROTATION COACH",
                sc(11),
            );
            y += sc(20);

            let card2_h = sc(96);
            fill_rect_alpha(px, w, h, pad, y, cw, card2_h, solid(30, 36, 48));
            draw_border_alpha(px, w, h, pad, y, cw, card2_h, 1, solid(48, 58, 76));

            let mut cy2 = y + sc(10);
            let half = (cw - sc(24)) / 2;

            draw_checkbox(
                mem_dc,
                px,
                w,
                h,
                cpad,
                cy2,
                cw - sc(24),
                sc(22),
                "Raid Suite (Party Mits · 2m Burst · Esuna / Rez Triage)",
                cfg.raid_suite_enabled,
                hovered == Some(PanelAction::ToggleRaidSuite),
                sc(13),
            );
            hits.push(HitRegion {
                x: cpad,
                y: cy2,
                w: cw - sc(24),
                h: sc(22),
                action: PanelAction::ToggleRaidSuite,
            });
            cy2 += sc(26);

            draw_checkbox(
                mem_dc,
                px,
                w,
                h,
                cpad,
                cy2,
                half,
                sc(22),
                "Stance / Kardia Watchdog",
                cfg.stance_watchdog_enabled,
                hovered == Some(PanelAction::ToggleStance),
                sc(12),
            );
            hits.push(HitRegion {
                x: cpad,
                y: cy2,
                w: half,
                h: sc(22),
                action: PanelAction::ToggleStance,
            });
            draw_checkbox(
                mem_dc,
                px,
                w,
                h,
                cpad + half,
                cy2,
                half,
                sc(22),
                "Esuna TTS Callouts",
                cfg.esuna_tts_hint_enabled,
                hovered == Some(PanelAction::ToggleEsunaTts),
                sc(12),
            );
            hits.push(HitRegion {
                x: cpad + half,
                y: cy2,
                w: half,
                h: sc(22),
                action: PanelAction::ToggleEsunaTts,
            });
            cy2 += sc(28);

            draw_checkbox(
                mem_dc,
                px,
                w,
                h,
                cpad,
                cy2,
                cw - sc(24),
                sc(22),
                "Rotation Coach (21 Jobs · Level-Synced ABC / CDs / Live Priority)",
                cfg.rotation_coach_enabled,
                hovered == Some(PanelAction::ToggleCoach),
                sc(13),
            );
            hits.push(HitRegion {
                x: cpad,
                y: cy2,
                w: cw - sc(24),
                h: sc(22),
                action: PanelAction::ToggleCoach,
            });
            y += card2_h + sc(14);

            // Section: Audio & Window Behavior
            draw_section_header(mem_dc, px, w, h, pad, y, cw, "AUDIO & SYSTEM", sc(11));
            y += sc(20);

            let card3_h = sc(68);
            fill_rect_alpha(px, w, h, pad, y, cw, card3_h, solid(30, 36, 48));
            draw_border_alpha(px, w, h, pad, y, cw, card3_h, 1, solid(48, 58, 76));

            let mut cy3 = y + sc(10);
            draw_checkbox(
                mem_dc,
                px,
                w,
                h,
                cpad,
                cy3,
                half,
                sc(22),
                "Native Windows TTS (SAPI)",
                cfg.native_tts,
                hovered == Some(PanelAction::ToggleTts),
                sc(12),
            );
            hits.push(HitRegion {
                x: cpad,
                y: cy3,
                w: half,
                h: sc(22),
                action: PanelAction::ToggleTts,
            });
            draw_checkbox(
                mem_dc,
                px,
                w,
                h,
                cpad + half,
                cy3,
                half,
                sc(22),
                "Audio Chimes (Alarm/Alert/Info)",
                cfg.native_chimes,
                hovered == Some(PanelAction::ToggleChimes),
                sc(12),
            );
            hits.push(HitRegion {
                x: cpad + half,
                y: cy3,
                w: half,
                h: sc(22),
                action: PanelAction::ToggleChimes,
            });
            cy3 += sc(28);

            draw_checkbox(
                mem_dc,
                px,
                w,
                h,
                cpad,
                cy3,
                cw - sc(150),
                sc(22),
                "Auto-Hide Overlays When FFXIV Inactive",
                cfg.auto_hide_when_inactive,
                hovered == Some(PanelAction::ToggleAutoHide),
                sc(12),
            );
            hits.push(HitRegion {
                x: cpad,
                y: cy3,
                w: cw - sc(150),
                h: sc(22),
                action: PanelAction::ToggleAutoHide,
            });

            let tv_w = sc(126);
            draw_button(
                mem_dc,
                px,
                w,
                h,
                pad + cw - tv_w - sc(10),
                cy3 - sc(2),
                tv_w,
                sc(24),
                "Test Voice & Chime",
                false,
                hovered == Some(PanelAction::TestVoice),
                sc(11),
            );
            hits.push(HitRegion {
                x: pad + cw - tv_w - sc(10),
                y: cy3 - sc(2),
                w: tv_w,
                h: sc(24),
                action: PanelAction::TestVoice,
            });
            y += card3_h + sc(14);

            // Live Death Recap & Oopsy Summary Card
            draw_section_header(mem_dc, px, w, h, pad, y, cw, "DEATH RECAP & OOPSY LITE", sc(11));
            y += sc(20);

            let card4_h = sc(62);
            fill_rect_alpha(px, w, h, pad, y, cw, card4_h, solid(26, 31, 42));
            draw_border_alpha(px, w, h, pad, y, cw, card4_h, 1, solid(48, 58, 76));

            let death_summary = if let Some(d) = snap.combat_suite.death_recaps.first() {
                if let Some(last_hit) = d.hits.last() {
                    format!(
                        "Last Death: {} ← {} ({} {} dmg)",
                        d.victim_name,
                        last_hit.ability_name,
                        last_hit.amount,
                        if last_hit.is_magic { "MAG" } else { "PHY" }
                    )
                } else {
                    format!("Last Death: {}", d.victim_name)
                }
            } else {
                "Deaths: 0 this zone — clean pull!".to_string()
            };
            let oopsy_summary = if snap.combat_suite.oopsy_list.is_empty() {
                "Oopsy: 0 avoidable Vulnerability Up / Damage Down stacks".to_string()
            } else {
                let top: Vec<String> = snap
                    .combat_suite
                    .oopsy_list
                    .iter()
                    .take(3)
                    .map(|o| format!("{} x{}", o.player_name, o.count))
                    .collect();
                format!("Oopsy Vulns: {}", top.join(" · "))
            };
            draw_gdi_text(
                mem_dc,
                px,
                w,
                h,
                &death_summary,
                cpad,
                y + sc(8),
                cw - sc(24),
                sc(20),
                sc(12),
                FW_SEMIBOLD.0 as i32,
                if snap.combat_suite.death_recaps.is_empty() {
                    rgb(148, 163, 184)
                } else {
                    rgb(252, 165, 165)
                },
                DT_LEFT.0,
            );
            draw_gdi_text(
                mem_dc,
                px,
                w,
                h,
                &oopsy_summary,
                cpad,
                y + sc(32),
                cw - sc(24),
                sc(20),
                sc(11),
                FW_MEDIUM.0 as i32,
                if snap.combat_suite.oopsy_list.is_empty() {
                    rgb(134, 239, 172)
                } else {
                    rgb(253, 224, 71)
                },
                DT_LEFT.0,
            );
            y += card4_h + sc(14);

            // Optimal Crafting Planner & Macro Generator Card (raphael-rs)
            draw_section_header(
                mem_dc,
                px,
                w,
                h,
                pad,
                y,
                cw,
                "OPTIMAL CRAFTING PLANNER & MACRO GENERATOR (RAPHAEL-RS)",
                sc(11),
            );
            y += sc(20);

            let card5_h = sc(84);
            fill_rect_alpha(px, w, h, pad, y, cw, card5_h, solid(26, 33, 46));
            draw_border_alpha(px, w, h, pad, y, cw, card5_h, 1, solid(56, 82, 128));

            let presets = curated_presets();
            let pidx = cfg.craft_preset_idx.min(presets.len().saturating_sub(1));
            let preset_label = presets
                .get(pidx)
                .map(|p| {
                    let exp = if p.is_expert { " [EXPERT]" } else { "" };
                    format!("[{} r{}] {}{}", p.job, p.rlvl, p.name, exp)
                })
                .unwrap_or_else(|| "DT Master Recipe".to_string());
            let adversarial = ui.craft_adversarial.lock().map(|g| *g).unwrap_or(false);

            let mut cy5 = y + sc(8);
            let nav_w = sc(24);
            draw_button(mem_dc, px, w, h, cpad, cy5, nav_w, sc(22), "<", false, hovered == Some(PanelAction::CraftPrevPreset), sc(11));
            hits.push(HitRegion { x: cpad, y: cy5, w: nav_w, h: sc(22), action: PanelAction::CraftPrevPreset });
            draw_button(mem_dc, px, w, h, cpad + nav_w + sc(4), cy5, nav_w, sc(22), ">", false, hovered == Some(PanelAction::CraftNextPreset), sc(11));
            hits.push(HitRegion { x: cpad + nav_w + sc(4), y: cy5, w: nav_w, h: sc(22), action: PanelAction::CraftNextPreset });

            draw_gdi_text(
                mem_dc,
                px,
                w,
                h,
                &preset_label,
                cpad + nav_w * 2 + sc(10),
                cy5,
                cw - nav_w * 2 - sc(140),
                sc(22),
                sc(11),
                FW_SEMIBOLD.0 as i32,
                rgb(226, 232, 240),
                DT_LEFT.0,
            );
            let adv_w = sc(100);
            draw_button(
                mem_dc,
                px,
                w,
                h,
                pad + cw - adv_w - sc(10),
                cy5,
                adv_w,
                sc(22),
                if adversarial { "Poor-Proof: ON" } else { "Poor-Proof: OFF" },
                adversarial,
                hovered == Some(PanelAction::CraftToggleAdversarial),
                sc(10),
            );
            hits.push(HitRegion { x: pad + cw - adv_w - sc(10), y: cy5, w: adv_w, h: sc(22), action: PanelAction::CraftToggleAdversarial });
            cy5 += sc(26);

            let craft_res = ui.craft_result.lock().ok().and_then(|g| g.clone());
            let toast = ui.craft_toast.lock().map(|g| g.clone()).unwrap_or_default();
            let craft_line = if let Some(ref cr) = craft_res {
                if !cr.ok {
                    format!("Error: {}", cr.error.as_deref().unwrap_or("Solve failed"))
                } else if let Some(ref reason) = cr.macro_disabled_reason {
                    format!("{}% HQ ({} steps, {} ms) · {}", cr.hq_chance, cr.total_steps, cr.solve_ms, reason)
                } else {
                    format!(
                        "{}% HQ · {} steps ({}s) · {} macros ready ({} ms)",
                        cr.hq_chance, cr.total_steps, cr.total_wait_secs, cr.macros.len(), cr.solve_ms
                    )
                }
            } else {
                format!(
                    "Lv{} · Craft {} · Ctrl {} · CP {} — Click Solve Craft",
                    cfg.crafter_level, cfg.crafter_craftsmanship, cfg.crafter_control, cfg.crafter_cp
                )
            };
            draw_gdi_text(
                mem_dc,
                px,
                w,
                h,
                &craft_line,
                cpad,
                cy5,
                cw - sc(24),
                sc(18),
                sc(11),
                FW_SEMIBOLD.0 as i32,
                rgb(125, 211, 252),
                DT_LEFT.0,
            );
            cy5 += sc(22);

            let sb_w = sc(84);
            draw_button(mem_dc, px, w, h, cpad, cy5, sb_w, sc(22), "Solve Craft", true, hovered == Some(PanelAction::CraftSolve), sc(11));
            hits.push(HitRegion { x: cpad, y: cy5, w: sb_w, h: sc(22), action: PanelAction::CraftSolve });

            let m_w = sc(78);
            let has_m1 = craft_res.as_ref().map(|r| !r.macros.is_empty()).unwrap_or(false);
            let has_m2 = craft_res.as_ref().map(|r| r.macros.len() >= 2).unwrap_or(false);
            let has_m3 = craft_res.as_ref().map(|r| r.macros.len() >= 3).unwrap_or(false);

            draw_button(mem_dc, px, w, h, cpad + sb_w + sc(6), cy5, m_w, sc(22), "Macro 1", has_m1, hovered == Some(PanelAction::CraftCopyMacro1), sc(11));
            hits.push(HitRegion { x: cpad + sb_w + sc(6), y: cy5, w: m_w, h: sc(22), action: PanelAction::CraftCopyMacro1 });

            draw_button(mem_dc, px, w, h, cpad + sb_w + m_w + sc(12), cy5, m_w, sc(22), "Macro 2", has_m2, hovered == Some(PanelAction::CraftCopyMacro2), sc(11));
            hits.push(HitRegion { x: cpad + sb_w + m_w + sc(12), y: cy5, w: m_w, h: sc(22), action: PanelAction::CraftCopyMacro2 });

            draw_button(mem_dc, px, w, h, cpad + sb_w + m_w * 2 + sc(18), cy5, m_w, sc(22), "Macro 3", has_m3, hovered == Some(PanelAction::CraftCopyMacro3), sc(11));
            hits.push(HitRegion { x: cpad + sb_w + m_w * 2 + sc(18), y: cy5, w: m_w, h: sc(22), action: PanelAction::CraftCopyMacro3 });

            if !toast.is_empty() {
                draw_gdi_text(
                    mem_dc,
                    px,
                    w,
                    h,
                    &toast,
                    cpad + sb_w + m_w * 3 + sc(24),
                    cy5,
                    cw - sb_w - m_w * 3 - sc(44),
                    sc(22),
                    sc(10),
                    FW_BOLD.0 as i32,
                    rgb(74, 222, 128),
                    DT_LEFT.0,
                );
            }
            y += card5_h + sc(14);

            // Footer Buttons
            let fb_h = sc(28);
            let fb_w = sc(120);
            draw_button(
                mem_dc,
                px,
                w,
                h,
                pad,
                y,
                fb_w,
                fb_h,
                "Open config.json",
                false,
                hovered == Some(PanelAction::OpenConfig),
                sc(12),
            );
            hits.push(HitRegion {
                x: pad,
                y,
                w: fb_w,
                h: fb_h,
                action: PanelAction::OpenConfig,
            });

            draw_button(
                mem_dc,
                px,
                w,
                h,
                pad + fb_w + gap,
                y,
                sc(104),
                fb_h,
                "Hide to Tray",
                false,
                hovered == Some(PanelAction::HidePanel),
                sc(12),
            );
            hits.push(HitRegion {
                x: pad + fb_w + gap,
                y,
                w: sc(104),
                h: fb_h,
                action: PanelAction::HidePanel,
            });

            let quit_w = sc(84);
            draw_button(
                mem_dc,
                px,
                w,
                h,
                pad + cw - quit_w,
                y,
                quit_w,
                fb_h,
                "Quit",
                false,
                hovered == Some(PanelAction::QuitApp),
                sc(12),
            );
            hits.push(HitRegion {
                x: pad + cw - quit_w,
                y,
                w: quit_w,
                h: fb_h,
                action: PanelAction::QuitApp,
            });
            y += fb_h + sc(10);

            draw_gdi_text(
                mem_dc,
                px,
                w,
                h,
                "Tip: Press Ctrl+Alt+L anytime to Unlock/Lock overlays. Closing this window hides to the system tray.",
                pad,
                y,
                cw,
                sc(18),
                sc(10),
                FW_MEDIUM.0 as i32,
                rgb(118, 130, 152),
                DT_LEFT.0,
            );
        }

        if let Ok(mut guard) = ui.panel_hits.lock() {
            *guard = hits;
        }

        let _ = BitBlt(win_hdc, 0, 0, w, h, mem_dc, 0, 0, SRCCOPY);
        SelectObject(mem_dc, old_bmp);
        let _ = DeleteObject(hbmp);
        let _ = DeleteDC(mem_dc);
        let _ = EndPaint(hwnd, &ps);
    }

    unsafe fn draw_section_header(
        hdc: windows::Win32::Graphics::Gdi::HDC,
        px: &mut [u32],
        bw: i32,
        bh: i32,
        x: i32,
        y: i32,
        w: i32,
        label: &str,
        font_sz: i32,
    ) {
        draw_gdi_text(
            hdc,
            px,
            bw,
            bh,
            label,
            x,
            y,
            w,
            font_sz + 5,
            font_sz,
            FW_BOLD.0 as i32,
            rgb(122, 146, 184),
            DT_LEFT.0,
        );
    }

    unsafe fn draw_button(
        hdc: windows::Win32::Graphics::Gdi::HDC,
        px: &mut [u32],
        bw: i32,
        bh: i32,
        x: i32,
        y: i32,
        w: i32,
        h: i32,
        label: &str,
        active: bool,
        hovered: bool,
        font_sz: i32,
    ) {
        let (bg, border) = if active {
            (solid(37, 99, 235), solid(96, 165, 250))
        } else if hovered {
            (solid(52, 62, 82), solid(98, 118, 150))
        } else {
            (solid(40, 48, 64), solid(66, 78, 102))
        };
        fill_rect_alpha(px, bw, bh, x, y, w, h, bg);
        draw_border_alpha(px, bw, bh, x, y, w, h, 1, border);
        draw_gdi_text(
            hdc,
            px,
            bw,
            bh,
            label,
            x + 4,
            y,
            w - 8,
            h,
            font_sz,
            FW_SEMIBOLD.0 as i32,
            rgb(240, 244, 252),
            DT_CENTER.0,
        );
    }

    unsafe fn draw_checkbox(
        hdc: windows::Win32::Graphics::Gdi::HDC,
        px: &mut [u32],
        bw: i32,
        bh: i32,
        x: i32,
        y: i32,
        w: i32,
        h: i32,
        label: &str,
        checked: bool,
        hovered: bool,
        font_sz: i32,
    ) {
        let box_sz = (h - 6).clamp(12, 20);
        let by = y + (h - box_sz) / 2;
        let (bg, border) = if checked {
            (solid(37, 99, 235), solid(96, 165, 250))
        } else if hovered {
            (solid(48, 58, 76), solid(110, 128, 156))
        } else {
            (solid(22, 27, 36), solid(78, 92, 116))
        };
        fill_rect_alpha(px, bw, bh, x, by, box_sz, box_sz, bg);
        draw_border_alpha(px, bw, bh, x, by, box_sz, box_sz, 1, border);
        if checked {
            draw_gdi_text(
                hdc,
                px,
                bw,
                bh,
                "✓",
                x,
                by - 1,
                box_sz,
                box_sz + 1,
                box_sz - 2,
                FW_BOLD.0 as i32,
                rgb(255, 255, 255),
                DT_CENTER.0,
            );
        }
        draw_gdi_text(
            hdc,
            px,
            bw,
            bh,
            label,
            x + box_sz + 8,
            y,
            (w - box_sz - 10).max(10),
            h,
            font_sz,
            FW_MEDIUM.0 as i32,
            if hovered { rgb(255, 255, 255) } else { rgb(224, 230, 240) },
            DT_LEFT.0,
        );
    }

    unsafe fn draw_slider(
        hdc: windows::Win32::Graphics::Gdi::HDC,
        px: &mut [u32],
        bw: i32,
        bh: i32,
        x: i32,
        y: i32,
        w: i32,
        h: i32,
        value: f32,
        font_sz: i32,
    ) {
        let pct_w = 42;
        let track_w = (w - pct_w - 8).max(40);
        let track_h = 6;
        let ty = y + (h - track_h) / 2;
        let norm = ((value.clamp(0.25, 1.0) - 0.25) / 0.75).clamp(0.0, 1.0);
        let fill_w = (track_w as f32 * norm) as i32;

        fill_rect_alpha(px, bw, bh, x, ty, track_w, track_h, solid(20, 25, 34));
        fill_rect_alpha(px, bw, bh, x, ty, fill_w, track_h, solid(59, 130, 246));
        draw_border_alpha(px, bw, bh, x, ty, track_w, track_h, 1, solid(62, 74, 96));

        let knob = 12;
        let kx = (x + fill_w - knob / 2).clamp(x, x + track_w - knob);
        let ky = y + (h - knob) / 2;
        fill_rect_alpha(px, bw, bh, kx, ky, knob, knob, solid(238, 242, 250));

        let pct_txt = format!("{:.0}%", value.clamp(0.25, 1.0) * 100.0);
        draw_gdi_text(
            hdc,
            px,
            bw,
            bh,
            &pct_txt,
            x + track_w + 6,
            y,
            pct_w,
            h,
            font_sz,
            FW_SEMIBOLD.0 as i32,
            rgb(184, 198, 222),
            DT_RIGHT.0,
        );
    }

    unsafe fn handle_panel_click(mx: i32, my: i32) {
        let Some(ui) = UI.get() else { return };
        let hit = ui.panel_hits.lock().ok().and_then(|list| {
            list.iter()
                .find(|r| mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h)
                .copied()
        });
        let Some(r) = hit else { return };

        match r.action {
            PanelAction::ToggleLock => toggle_lock(),
            PanelAction::ReplayTest => ui.bridge.send_command(RuntimeCommand::ReplayTestFight),
            PanelAction::ResetDps => ui.bridge.send_command(RuntimeCommand::RequestEndEncounter),
            PanelAction::TestVoice => handle_menu_command(MENU_TEST_VOICE),
            PanelAction::ToggleHud => handle_menu_command(MENU_HUD_TOGGLE),
            PanelAction::HudOpacity => {
                let track_w = (r.w - 50).max(40) as f32;
                let frac = ((mx - r.x) as f32 / track_w).clamp(0.0, 1.0);
                let val = 0.25 + frac * 0.75;
                if let Ok(mut st) = ui.bridge.shared.lock() {
                    st.config.hud_opacity = val;
                    st.config.save();
                }
                refresh_all_overlays();
            }
            PanelAction::ToggleDps => handle_menu_command(MENU_DPS_TOGGLE),
            PanelAction::DpsOpacity => {
                let track_w = (r.w - 50).max(40) as f32;
                let frac = ((mx - r.x) as f32 / track_w).clamp(0.0, 1.0);
                let val = 0.25 + frac * 0.75;
                if let Ok(mut st) = ui.bridge.shared.lock() {
                    st.config.dps_opacity = val;
                    st.config.save();
                }
                refresh_all_overlays();
            }
            PanelAction::ToggleDpsAutoHide => handle_menu_command(MENU_DPS_AUTOHIDE),
            PanelAction::ToggleDpsHps => handle_menu_command(MENU_DPS_HPS),
            PanelAction::ToggleCastbar => handle_menu_command(MENU_CASTBAR_TOGGLE),
            PanelAction::ToggleRaidSuite => handle_menu_command(MENU_RAID_SUITE_TOGGLE),
            PanelAction::ToggleStance => handle_menu_command(MENU_STANCE_TOGGLE),
            PanelAction::ToggleEsunaTts => handle_menu_command(MENU_ESUNA_TTS_TOGGLE),
            PanelAction::ToggleCoach => handle_menu_command(MENU_COACH_TOGGLE),
            PanelAction::ToggleTts => handle_menu_command(MENU_TTS_TOGGLE),
            PanelAction::ToggleChimes => handle_menu_command(MENU_CHIMES_TOGGLE),
            PanelAction::ToggleAutoHide => handle_menu_command(MENU_AUTOHIDE),
            PanelAction::CraftPrevPreset => {
                let n = curated_presets().len().max(1);
                if let Ok(mut st) = ui.bridge.shared.lock() {
                    st.config.craft_preset_idx = (st.config.craft_preset_idx + n - 1) % n;
                    st.config.save();
                }
                if let Ok(mut g) = ui.craft_result.lock() {
                    *g = None;
                }
            }
            PanelAction::CraftNextPreset => {
                let n = curated_presets().len().max(1);
                if let Ok(mut st) = ui.bridge.shared.lock() {
                    st.config.craft_preset_idx = (st.config.craft_preset_idx + 1) % n;
                    st.config.save();
                }
                if let Ok(mut g) = ui.craft_result.lock() {
                    *g = None;
                }
            }
            PanelAction::CraftToggleAdversarial => {
                if let Ok(mut g) = ui.craft_adversarial.lock() {
                    *g = !*g;
                }
            }
            PanelAction::CraftSolve => run_win_craft_solve(ui),
            PanelAction::CraftCopyMacro1 => copy_win_craft_macro(ui, 0),
            PanelAction::CraftCopyMacro2 => copy_win_craft_macro(ui, 1),
            PanelAction::CraftCopyMacro3 => copy_win_craft_macro(ui, 2),
            PanelAction::OpenConfig => handle_menu_command(MENU_OPEN_CONFIG),
            PanelAction::HidePanel => hide_control_panel(),
            PanelAction::QuitApp => handle_menu_command(MENU_QUIT),
        }
        let _ = InvalidateRect(ui.panel_hwnd, None, false);
    }

    fn run_win_craft_solve(ui: &GlobalUi) {
        let cfg = match ui.bridge.shared.lock() {
            Ok(s) => s.config.clone(),
            Err(_) => return,
        };
        let presets = curated_presets();
        let pidx = cfg.craft_preset_idx.min(presets.len().saturating_sub(1));
        let Some(preset) = presets.get(pidx) else { return };
        let adversarial = ui.craft_adversarial.lock().map(|g| *g).unwrap_or(false);
        let req = SolveRequest {
            stats: CrafterStatsInput {
                level: cfg.crafter_level,
                craftsmanship: cfg.crafter_craftsmanship.min(20_000) as u16,
                control: cfg.crafter_control.min(20_000) as u16,
                cp: cfg.crafter_cp,
                manipulation: cfg.crafter_manipulation,
                heart_and_soul: cfg.crafter_specialist,
                quick_innovation: cfg.crafter_specialist,
            },
            recipe_id: Some(preset.recipe_id),
            custom_recipe: None,
            food_item_id: None,
            food_hq: true,
            potion_item_id: None,
            potion_hq: true,
            initial_quality: 0,
            adversarial,
            backload_progress: false,
            timeout_ms: 8_000,
        };
        match solve_optimal_macro(&req) {
            Ok(res) => {
                if let Ok(mut g) = ui.craft_result.lock() {
                    *g = Some(res);
                }
                if let Ok(mut t) = ui.craft_toast.lock() {
                    t.clear();
                }
            }
            Err(err) => {
                if let Ok(mut t) = ui.craft_toast.lock() {
                    *t = err;
                }
            }
        }
    }

    unsafe fn copy_win_craft_macro(ui: &GlobalUi, idx: usize) {
        let (maybe_txt, reason) = ui
            .craft_result
            .lock()
            .ok()
            .map(|g| match g.as_ref() {
                Some(r) => (r.macros.get(idx).cloned(), r.macro_disabled_reason.clone()),
                None => (None, Some("Solve first!".to_string())),
            })
            .unwrap_or((None, Some("Solve first!".to_string())));
        let Some(text) = maybe_txt else {
            if let Ok(mut t) = ui.craft_toast.lock() {
                *t = reason.unwrap_or_else(|| format!("No Macro {}", idx + 1));
            }
            return;
        };
        if set_clipboard_text(ui.panel_hwnd, &text) {
            if let Ok(mut t) = ui.craft_toast.lock() {
                *t = format!("Copied M{}!", idx + 1);
            }
        }
    }

    unsafe fn set_clipboard_text(hwnd: HWND, text: &str) -> bool {
        const CF_UNICODETEXT: u32 = 13;
        let wide: Vec<u16> = text.encode_utf16().chain(std::iter::once(0)).collect();
        let bytes = wide.len() * std::mem::size_of::<u16>();
        if OpenClipboard(hwnd).is_err() {
            return false;
        }
        let _ = EmptyClipboard();
        let ok = if let Ok(hmem) = GlobalAlloc(GMEM_MOVEABLE, bytes) {
            let ptr = GlobalLock(hmem) as *mut u16;
            if !ptr.is_null() {
                std::ptr::copy_nonoverlapping(wide.as_ptr(), ptr, wide.len());
                let _ = GlobalUnlock(hmem);
                SetClipboardData(
                    CF_UNICODETEXT,
                    windows::Win32::Foundation::HANDLE(hmem.0),
                )
                .is_ok()
            } else {
                false
            }
        } else {
            false
        };
        let _ = CloseClipboard();
        ok
    }

    // MARK: - Overlay Renderers (Raidboss HUD + Boss Castbar, DPS, Raid Suite, Rotation Coach)

    unsafe fn render_hud_window(hwnd: HWND, snap: &SharedOverlayState) {
        draw_layered_surface(hwnd, snap.config.hud_opacity, |pixels, w, h, hdc| {
            if !snap.is_locked {
                fill_rect_alpha(pixels, w, h, 0, 0, w, h, premul(80, 12, 20, 34));
                fill_rect_alpha(pixels, w, h, 0, 0, w, 24, premul(230, 18, 38, 64));
                draw_border_alpha(pixels, w, h, 0, 0, w, h, 2, premul(220, 90, 220, 255));
                draw_gdi_text(
                    hdc,
                    pixels,
                    w,
                    h,
                    "AetherGlass Native HUD — Drag Bar to Move · Corner to Resize",
                    8,
                    0,
                    w - 16,
                    24,
                    12,
                    FW_SEMIBOLD.0 as i32,
                    rgb(144, 232, 255),
                    DT_LEFT.0,
                );
            }

            let mut ay = 32;

            // Boss Castbar (top of HUD when enabled)
            if snap.config.boss_castbar_enabled {
                let cast_opt = if let Some(ref c) = snap.combat_suite.boss_cast {
                    let rem = ((c.started_at + c.duration) - snap.combat_suite.now_secs).max(0.0);
                    Some((
                        c.ability_name.as_str(),
                        c.duration,
                        rem,
                        c.interruptible,
                        c.damage_kind.as_str(),
                    ))
                } else if !snap.is_locked {
                    Some(("Eyes on Me (Boss Castbar)", 4.7, 2.3, false, "MAG"))
                } else {
                    None
                };

                if let Some((name, dur, rem, interruptible, kind)) = cast_opt {
                    let ch = 28;
                    let cw = w - 28;
                    let frac = (1.0 - (rem / dur.max(0.1))).clamp(0.0, 1.0);
                    let fill_w = ((cw - 2) as f64 * frac) as i32;
                    fill_rect_alpha(pixels, w, h, 14, ay, cw, ch, premul(220, 18, 22, 34));
                    let fill_col = if interruptible {
                        premul(230, 220, 42, 54)
                    } else if kind == "MAG" {
                        premul(215, 124, 58, 237)
                    } else if kind == "PHY" {
                        premul(215, 217, 119, 6)
                    } else {
                        premul(215, 37, 99, 235)
                    };
                    fill_rect_alpha(pixels, w, h, 15, ay + 1, fill_w, ch - 2, fill_col);
                    draw_border_alpha(
                        pixels,
                        w,
                        h,
                        14,
                        ay,
                        cw,
                        ch,
                        if interruptible { 2 } else { 1 },
                        if interruptible {
                            premul(255, 255, 92, 92)
                        } else {
                            premul(170, 148, 163, 184)
                        },
                    );
                    let badge = if interruptible { "INTERRUPT!" } else { kind };
                    let title = format!("[{badge}]  {name}");
                    draw_gdi_text(
                        hdc,
                        pixels,
                        w,
                        h,
                        &title,
                        22,
                        ay,
                        cw - 68,
                        ch,
                        13,
                        FW_BOLD.0 as i32,
                        rgb(255, 255, 255),
                        DT_LEFT.0,
                    );
                    let rem_txt = format!("{rem:.1}s");
                    draw_gdi_text(
                        hdc,
                        pixels,
                        w,
                        h,
                        &rem_txt,
                        w - 72,
                        ay,
                        50,
                        ch,
                        13,
                        FW_BOLD.0 as i32,
                        rgb(255, 240, 200),
                        DT_RIGHT.0,
                    );
                    ay += ch + 8;
                }
            }

            // Alerts region
            let alerts: Vec<(&str, &str)> = if !snap.alerts.is_empty() {
                snap.alerts
                    .iter()
                    .map(|a| (a.level.as_str(), a.text.as_str()))
                    .collect()
            } else if !snap.is_locked {
                vec![
                    ("alarm", "ALARM: Look Away!"),
                    ("alert", "ALERT: Tank Buster"),
                    ("info", "INFO: Raidwide AoE"),
                ]
            } else {
                Vec::new()
            };

            for (lvl, txt) in alerts {
                let (bg, border, bh, fsz) = match lvl {
                    "alarm" => (premul(235, 165, 22, 26), premul(245, 255, 96, 96), 42, 22),
                    "alert" => (premul(230, 175, 86, 12), premul(245, 255, 200, 64), 38, 19),
                    _ => (premul(225, 16, 92, 124), premul(235, 102, 220, 255), 34, 16),
                };
                fill_rect_alpha(pixels, w, h, 14, ay, w - 28, bh, bg);
                draw_border_alpha(pixels, w, h, 14, ay, w - 28, bh, 2, border);
                draw_gdi_text(
                    hdc,
                    pixels,
                    w,
                    h,
                    txt,
                    22,
                    ay,
                    w - 44,
                    bh,
                    fsz,
                    FW_BOLD.0 as i32,
                    rgb(255, 255, 255),
                    DT_CENTER.0,
                );
                ay += bh + 8;
            }

            // Timeline bars region (bottom)
            let bars: Vec<(String, f64)> = if snap.timeline_active && !snap.timeline_bars.is_empty()
            {
                let elapsed = snap.timeline_elapsed + snap.timeline_anchor.elapsed().as_secs_f64();
                snap.timeline_bars
                    .iter()
                    .filter_map(|b| {
                        let rem = b.target_time - elapsed;
                        if (-0.3..=30.0).contains(&rem) {
                            Some((b.label.clone(), rem.max(0.0)))
                        } else {
                            None
                        }
                    })
                    .take(6)
                    .collect()
            } else if !snap.is_locked {
                vec![
                    ("Eyes on Me (Raidwide)".into(), 2.4),
                    ("Petrifying Beam".into(), 6.1),
                    ("Motion Scanner".into(), 11.8),
                ]
            } else {
                Vec::new()
            };

            let bar_h = 24;
            let bar_gap = 4;
            let total_tl_h = (bars.len() as i32) * (bar_h + bar_gap);
            let mut ty = (h - total_tl_h - 10).max(ay + 8);
            let bar_w = w - 24;

            for (label, rem) in bars {
                if ty + bar_h > h - 4 {
                    break;
                }
                fill_rect_alpha(pixels, w, h, 12, ty, bar_w, bar_h, premul(210, 18, 26, 40));
                let frac = (1.0 - (rem / 15.0)).clamp(0.0, 1.0);
                let fill_w = ((bar_w - 2) as f64 * frac) as i32;
                let fill_col = if rem <= 3.0 {
                    premul(220, 215, 70, 40)
                } else if rem <= 7.0 {
                    premul(210, 210, 145, 30)
                } else {
                    premul(200, 42, 132, 198)
                };
                fill_rect_alpha(pixels, w, h, 13, ty + 1, fill_w, bar_h - 2, fill_col);
                draw_border_alpha(pixels, w, h, 12, ty, bar_w, bar_h, 1, premul(140, 68, 118, 168));
                draw_gdi_text(
                    hdc,
                    pixels,
                    w,
                    h,
                    &label,
                    20,
                    ty,
                    bar_w - 64,
                    bar_h,
                    13,
                    FW_SEMIBOLD.0 as i32,
                    rgb(255, 255, 255),
                    DT_LEFT.0,
                );
                let rem_str = format!("{rem:.1}s");
                draw_gdi_text(
                    hdc,
                    pixels,
                    w,
                    h,
                    &rem_str,
                    w - 66,
                    ty,
                    48,
                    bar_h,
                    13,
                    FW_BOLD.0 as i32,
                    rgb(255, 240, 200),
                    DT_RIGHT.0,
                );
                ty += bar_h + bar_gap;
            }
        });
    }

    fn job_bg_color(job: &str) -> u32 {
        match job {
            "PLD" | "WAR" | "DRK" | "GNB" | "GLA" | "MRD" => premul(200, 42, 108, 198),
            "WHM" | "SCH" | "AST" | "SGE" | "CNJ" => premul(200, 40, 158, 92),
            "MNK" | "DRG" | "NIN" | "SAM" | "RPR" | "VPR" => premul(200, 194, 52, 56),
            "BRD" | "MCH" | "DNC" => premul(200, 204, 118, 36),
            "BLM" | "SMN" | "RDM" | "PCT" | "BLU" => premul(200, 138, 62, 198),
            _ => premul(185, 82, 108, 138),
        }
    }

    fn fmt_dps(v: f64) -> String {
        if v >= 10000.0 {
            format!("{:.1}k", v / 1000.0)
        } else {
            format!("{:.0}", v)
        }
    }

    unsafe fn render_dps_window(hwnd: HWND, snap: &SharedOverlayState) {
        draw_layered_surface(hwnd, snap.config.dps_opacity, |pixels, w, h, hdc| {
            fill_rect_alpha(pixels, w, h, 0, 0, w, h, premul(205, 13, 18, 28));
            let border = if snap.is_locked {
                premul(145, 64, 92, 128)
            } else {
                premul(225, 90, 220, 255)
            };
            draw_border_alpha(pixels, w, h, 0, 0, w, h, if snap.is_locked { 1 } else { 2 }, border);

            let mut top_y = 6;
            if !snap.is_locked {
                fill_rect_alpha(pixels, w, h, 0, 0, w, 22, premul(230, 18, 38, 64));
                draw_gdi_text(
                    hdc,
                    pixels,
                    w,
                    h,
                    "Native DPS Meter — Drag Bar · Resize Corner",
                    8,
                    0,
                    w - 16,
                    22,
                    11,
                    FW_SEMIBOLD.0 as i32,
                    rgb(144, 232, 255),
                    DT_LEFT.0,
                );
                top_y = 26;
            }

            let (title, right_hdr, rows): (String, String, Vec<DpsCombatant>) =
                if let Some(ref d) = snap.dps {
                    (
                        d.title.clone(),
                        format!("{} · {} RDPS", d.duration, fmt_dps(d.total_dps)),
                        d.combatants.clone(),
                    )
                } else if !snap.is_locked {
                    (
                        "Native DPS Meter (Preview)".into(),
                        "03:12 · 118.4k RDPS".into(),
                        vec![
                            DpsCombatant { name: "YOU".into(), job: "PCT".into(), dps: 36400.0, hps: 0.0, dmg_pct: "31%".into(), crit_pct: "32%".into(), dh_pct: "38%".into(), deaths: 0 },
                            DpsCombatant { name: "Viper Ally".into(), job: "VPR".into(), dps: 34100.0, hps: 0.0, dmg_pct: "29%".into(), crit_pct: "28%".into(), dh_pct: "34%".into(), deaths: 0 },
                            DpsCombatant { name: "Warrior Tank".into(), job: "WAR".into(), dps: 25200.0, hps: 4200.0, dmg_pct: "21%".into(), crit_pct: "44%".into(), dh_pct: "19%".into(), deaths: 0 },
                            DpsCombatant { name: "White Mage".into(), job: "WHM".into(), dps: 22700.0, hps: 18500.0, dmg_pct: "19%".into(), crit_pct: "22%".into(), dh_pct: "12%".into(), deaths: 0 },
                        ],
                    )
                } else {
                    ("Native DPS · Ready".into(), "00:00".into(), Vec::new())
                };

            draw_gdi_text(
                hdc,
                pixels,
                w,
                h,
                &title,
                10,
                top_y,
                w / 2,
                20,
                12,
                FW_SEMIBOLD.0 as i32,
                rgb(255, 230, 184),
                DT_LEFT.0,
            );
            draw_gdi_text(
                hdc,
                pixels,
                w,
                h,
                &right_hdr,
                w / 2,
                top_y,
                w / 2 - 10,
                20,
                12,
                FW_BOLD.0 as i32,
                rgb(255, 255, 255),
                DT_RIGHT.0,
            );

            let max_dps = rows.first().map(|r| r.dps).unwrap_or(1.0).max(1.0);
            let mut ry = top_y + 24;
            let row_w = w - 16;
            let (row_h, row_gap, font_px) = if rows.len() > 14 {
                (14, 2, 10)
            } else if rows.len() > 8 {
                (17, 2, 11)
            } else {
                (22, 3, 12)
            };

            for c in rows.iter().take(24) {
                if ry + row_h > h - 4 {
                    break;
                }
                fill_rect_alpha(pixels, w, h, 8, ry, row_w, row_h, premul(195, 18, 22, 32));
                let frac = (c.dps / max_dps).clamp(0.02, 1.0);
                let fw = ((row_w - 2) as f64 * frac) as i32;
                fill_rect_alpha(pixels, w, h, 9, ry + 1, fw, row_h - 2, job_bg_color(&c.job));

                let left = format!("{}  {}", if c.job.is_empty() { "ADV" } else { &c.job }, c.name);
                let death = if c.deaths > 0 { format!(" x{}", c.deaths) } else { String::new() };
                let right = if snap.config.dps_show_hps {
                    format!("{}  DH {}  H {}{}", fmt_dps(c.dps), c.dh_pct, fmt_dps(c.hps), death)
                } else {
                    format!("{}  {}  CR {}{}", fmt_dps(c.dps), c.dmg_pct, c.crit_pct, death)
                };

                draw_gdi_text(hdc, pixels, w, h, &left, 14, ry, row_w / 2, row_h, font_px, FW_MEDIUM.0 as i32, rgb(255, 255, 255), DT_LEFT.0);
                draw_gdi_text(hdc, pixels, w, h, &right, row_w / 2, ry, row_w / 2, row_h, font_px - 1, FW_SEMIBOLD.0 as i32, rgb(255, 255, 255), DT_RIGHT.0);
                ry += row_h + row_gap;
            }
        });
    }

    unsafe fn render_raid_suite_window(hwnd: HWND, snap: &SharedOverlayState) {
        draw_layered_surface(hwnd, snap.config.raid_suite_opacity, |pixels, w, h, hdc| {
            fill_rect_alpha(pixels, w, h, 0, 0, w, h, premul(205, 14, 19, 30));
            let border = if snap.is_locked {
                premul(145, 72, 102, 144)
            } else {
                premul(225, 90, 220, 255)
            };
            draw_border_alpha(pixels, w, h, 0, 0, w, h, if snap.is_locked { 1 } else { 2 }, border);

            let mut y = 6;
            if !snap.is_locked {
                fill_rect_alpha(pixels, w, h, 0, 0, w, 22, premul(230, 18, 38, 64));
                draw_gdi_text(
                    hdc,
                    pixels,
                    w,
                    h,
                    "Raid Suite (Mits · 2m · Esuna/Rez) — Drag Bar",
                    8,
                    0,
                    w - 16,
                    22,
                    11,
                    FW_SEMIBOLD.0 as i32,
                    rgb(144, 232, 255),
                    DT_LEFT.0,
                );
                y = 26;
            }

            let cs = &snap.combat_suite;
            let now = cs.now_secs;

            // Stance Warning Banner
            if let Some(ref warn) = cs.stance_warning {
                fill_rect_alpha(pixels, w, h, 8, y, w - 16, 26, premul(235, 185, 28, 28));
                draw_border_alpha(pixels, w, h, 8, y, w - 16, 26, 1, premul(255, 252, 165, 165));
                draw_gdi_text(
                    hdc,
                    pixels,
                    w,
                    h,
                    warn,
                    12,
                    y,
                    w - 24,
                    26,
                    13,
                    FW_BOLD.0 as i32,
                    rgb(255, 255, 255),
                    DT_CENTER.0,
                );
                y += 30;
            }

            // Party Mitigations
            let mits: Vec<(String, f64, f64)> = if !cs.active_mits.is_empty() {
                cs.active_mits
                    .iter()
                    .map(|b| (b.label.clone(), (b.expires_at - now).max(0.0), b.duration))
                    .collect()
            } else if !snap.is_locked {
                vec![("Reprisal".into(), 11.2, 15.0), ("Kerachole".into(), 13.8, 15.0)]
            } else {
                Vec::new()
            };

            if !mits.is_empty() && y + 20 < h {
                draw_gdi_text(hdc, pixels, w, h, "PARTY MITIGATION", 10, y, w - 20, 16, 10, FW_BOLD.0 as i32, rgb(96, 165, 250), DT_LEFT.0);
                y += 18;
                for (lbl, rem, dur) in mits.iter().take(4) {
                    if y + 20 > h - 4 { break; }
                    let bw = w - 20;
                    let fw = ((bw - 2) as f64 * (rem / dur.max(1.0)).clamp(0.0, 1.0)) as i32;
                    fill_rect_alpha(pixels, w, h, 10, y, bw, 19, premul(195, 20, 28, 42));
                    fill_rect_alpha(pixels, w, h, 11, y + 1, fw, 17, premul(205, 37, 99, 235));
                    draw_gdi_text(hdc, pixels, w, h, lbl, 16, y, bw - 52, 19, 12, FW_SEMIBOLD.0 as i32, rgb(255, 255, 255), DT_LEFT.0);
                    draw_gdi_text(hdc, pixels, w, h, &format!("{rem:.1}s"), w - 58, y, 44, 19, 11, FW_BOLD.0 as i32, rgb(219, 234, 254), DT_RIGHT.0);
                    y += 22;
                }
            }

            // 2-Min Raid Buffs
            let bursts: Vec<(String, f64, f64)> = if !cs.active_bursts.is_empty() {
                cs.active_bursts
                    .iter()
                    .map(|b| (b.label.clone(), (b.expires_at - now).max(0.0), b.duration))
                    .collect()
            } else if !snap.is_locked {
                vec![("Starry Muse".into(), 16.4, 20.0)]
            } else {
                Vec::new()
            };

            if !bursts.is_empty() && y + 20 < h {
                y += 2;
                draw_gdi_text(hdc, pixels, w, h, "2-MIN RAID BURST", 10, y, w - 20, 16, 10, FW_BOLD.0 as i32, rgb(251, 191, 36), DT_LEFT.0);
                y += 18;
                for (lbl, rem, dur) in bursts.iter().take(4) {
                    if y + 20 > h - 4 { break; }
                    let bw = w - 20;
                    let fw = ((bw - 2) as f64 * (rem / dur.max(1.0)).clamp(0.0, 1.0)) as i32;
                    fill_rect_alpha(pixels, w, h, 10, y, bw, 19, premul(195, 28, 24, 18));
                    fill_rect_alpha(pixels, w, h, 11, y + 1, fw, 17, premul(205, 180, 83, 9));
                    draw_gdi_text(hdc, pixels, w, h, lbl, 16, y, bw - 52, 19, 12, FW_SEMIBOLD.0 as i32, rgb(255, 255, 255), DT_LEFT.0);
                    draw_gdi_text(hdc, pixels, w, h, &format!("{rem:.1}s"), w - 58, y, 44, 19, 11, FW_BOLD.0 as i32, rgb(254, 243, 199), DT_RIGHT.0);
                    y += 22;
                }
            }

            // Esuna & Rez Triage
            for e in cs.esuna_targets.iter().take(2) {
                if y + 22 > h - 4 { break; }
                let rem = (e.expires_at - now).max(0.0);
                fill_rect_alpha(pixels, w, h, 10, y, w - 20, 20, premul(220, 14, 116, 144));
                draw_gdi_text(hdc, pixels, w, h, &format!("ESUNA: {} ({} · {:.0}s)", e.target_name, e.debuff_name, rem), 14, y, w - 28, 20, 12, FW_BOLD.0 as i32, rgb(255, 255, 255), DT_LEFT.0);
                y += 23;
            }
            for d in cs.dead_members.iter().take(2) {
                if y + 22 > h - 4 { break; }
                let txt = if let Some(ref caster) = d.rez_caster {
                    format!("REZ INCOMING: {} (by {})", d.target_name, caster)
                } else {
                    format!("DEAD — NEEDS REZ: {}", d.target_name)
                };
                let bg = if d.rez_caster.is_some() {
                    premul(215, 22, 101, 52)
                } else {
                    premul(225, 153, 27, 27)
                };
                fill_rect_alpha(pixels, w, h, 10, y, w - 20, 20, bg);
                draw_gdi_text(hdc, pixels, w, h, &txt, 14, y, w - 28, 20, 12, FW_BOLD.0 as i32, rgb(255, 255, 255), DT_LEFT.0);
                y += 23;
            }
        });
    }

    unsafe fn render_coach_window(hwnd: HWND, snap: &SharedOverlayState) {
        draw_layered_surface(hwnd, snap.config.rotation_coach_opacity, |pixels, w, h, hdc| {
            fill_rect_alpha(pixels, w, h, 0, 0, w, h, premul(210, 14, 18, 28));
            let border = if snap.is_locked {
                premul(150, 124, 58, 237)
            } else {
                premul(225, 90, 220, 255)
            };
            draw_border_alpha(pixels, w, h, 0, 0, w, h, if snap.is_locked { 1 } else { 2 }, border);

            let mut y = 6;
            if !snap.is_locked {
                fill_rect_alpha(pixels, w, h, 0, 0, w, 22, premul(230, 18, 38, 64));
                draw_gdi_text(
                    hdc,
                    pixels,
                    w,
                    h,
                    "Rotation Coach (21 Jobs) — Drag Bar · Resize Corner",
                    8,
                    0,
                    w - 16,
                    22,
                    11,
                    FW_SEMIBOLD.0 as i32,
                    rgb(144, 232, 255),
                    DT_LEFT.0,
                );
                y = 26;
            }

            let rc = &snap.rotation_coach;
            let preview = !snap.is_locked && !rc.in_combat && rc.last_report.is_none();

            let job = if preview { "WAR" } else if rc.job.is_empty() { "ADV" } else { &rc.job };
            let lvl = if preview { 100 } else { rc.player_level };
            let abc = if preview { 97.4 } else { rc.abc_pct };
            let gcd = if preview { 2.48 } else { rc.observed_gcd };
            let dot_lbl = if preview { "Surging Tempest" } else { &rc.dot_label };
            let dot_rem = if preview { 24.5 } else { rc.dot_remaining };
            let next_gcd = if preview { "Fell Cleave / Storm's Path" } else { &rc.next_gcd };
            let weave = if preview { "Inner Release · Upheaval" } else { &rc.weave_now };

            // Header: Job Lv + ABC%
            let hdr_l = format!("ROTATION COACH · {} Lv.{}", job, lvl);
            let hdr_r = format!("ABC {:.1}% · {:.2}s GCD", abc, gcd);
            draw_gdi_text(hdc, pixels, w, h, &hdr_l, 10, y, w / 2 + 20, 20, 12, FW_BOLD.0 as i32, rgb(196, 181, 253), DT_LEFT.0);
            draw_gdi_text(
                hdc,
                pixels,
                w,
                h,
                &hdr_r,
                w / 2 - 10,
                y,
                w / 2,
                20,
                12,
                FW_BOLD.0 as i32,
                if abc >= 95.0 { rgb(74, 222, 128) } else if abc >= 85.0 { rgb(251, 191, 36) } else { rgb(248, 113, 113) },
                DT_RIGHT.0,
            );
            y += 22;

            // ABC Uptime Bar
            let bw = w - 20;
            fill_rect_alpha(pixels, w, h, 10, y, bw, 8, premul(200, 28, 34, 48));
            let abc_w = ((bw - 2) as f64 * (abc / 100.0).clamp(0.0, 1.0)) as i32;
            let abc_col = if abc >= 95.0 {
                premul(230, 34, 197, 94)
            } else if abc >= 85.0 {
                premul(230, 234, 179, 8)
            } else {
                premul(230, 239, 68, 68)
            };
            fill_rect_alpha(pixels, w, h, 11, y + 1, abc_w, 6, abc_col);
            y += 14;

            // Live Priority Advisor Cards (NEXT GCD + WEAVE NOW)
            let half = (bw - 6) / 2;
            fill_rect_alpha(pixels, w, h, 10, y, half, 44, premul(210, 24, 34, 54));
            draw_border_alpha(pixels, w, h, 10, y, half, 44, 1, premul(180, 59, 130, 246));
            draw_gdi_text(hdc, pixels, w, h, "▶ NEXT GCD", 16, y + 3, half - 12, 16, 10, FW_BOLD.0 as i32, rgb(96, 165, 250), DT_LEFT.0);
            draw_gdi_text(hdc, pixels, w, h, next_gcd, 16, y + 20, half - 12, 20, 12, FW_BOLD.0 as i32, rgb(255, 255, 255), DT_LEFT.0);

            fill_rect_alpha(pixels, w, h, 10 + half + 6, y, half, 44, premul(210, 36, 26, 54));
            draw_border_alpha(pixels, w, h, 10 + half + 6, y, half, 44, 1, premul(180, 168, 85, 247));
            draw_gdi_text(hdc, pixels, w, h, "⚡ WEAVE NOW", 16 + half + 6, y + 3, half - 12, 16, 10, FW_BOLD.0 as i32, rgb(216, 180, 254), DT_LEFT.0);
            draw_gdi_text(hdc, pixels, w, h, weave, 16 + half + 6, y + 20, half - 12, 20, 12, FW_BOLD.0 as i32, rgb(255, 255, 255), DT_LEFT.0);
            y += 50;

            // DoT / Self-Buff Status
            let dot_txt = if dot_rem > 0.1 {
                format!("{}: {:.1}s left", dot_lbl, dot_rem)
            } else {
                format!("{}: EXPIRED / READY", dot_lbl)
            };
            draw_gdi_text(
                hdc,
                pixels,
                w,
                h,
                &dot_txt,
                12,
                y,
                bw,
                18,
                12,
                FW_SEMIBOLD.0 as i32,
                if dot_rem > 4.0 { rgb(134, 239, 172) } else { rgb(253, 224, 71) },
                DT_LEFT.0,
            );
            y += 22;

            // Drift Alerts or Post-Pull Report Card
            if !rc.alerts.is_empty() {
                for al in rc.alerts.iter().take(2) {
                    if y + 22 > h - 4 { break; }
                    let bg = if al.severity == "warn" {
                        premul(215, 161, 98, 7)
                    } else {
                        premul(210, 30, 58, 138)
                    };
                    fill_rect_alpha(pixels, w, h, 10, y, bw, 20, bg);
                    draw_gdi_text(hdc, pixels, w, h, &al.text, 16, y, bw - 12, 20, 11, FW_BOLD.0 as i32, rgb(255, 255, 255), DT_LEFT.0);
                    y += 23;
                }
            } else if let Some(ref rep) = rc.last_report {
                if y + 28 <= h - 4 {
                    fill_rect_alpha(pixels, w, h, 10, y, bw, 26, premul(215, 22, 78, 99));
                    draw_border_alpha(pixels, w, h, 10, y, bw, 26, 1, premul(180, 56, 189, 248));
                    draw_gdi_text(hdc, pixels, w, h, &rep.summary, 14, y, bw - 8, 26, 12, FW_BOLD.0 as i32, rgb(224, 242, 254), DT_CENTER.0);
                }
            }
        });
    }

    // MARK: - Window Procedures

    unsafe extern "system" fn ctrl_wnd_proc(
        hwnd: HWND,
        msg: u32,
        wparam: WPARAM,
        lparam: LPARAM,
    ) -> LRESULT {
        match msg {
            WM_HOTKEY => {
                if wparam.0 as i32 == HOTKEY_LOCK_ID {
                    toggle_lock();
                }
                LRESULT(0)
            }
            WM_TRAY => {
                let ev = lparam.0 as u32;
                if ev == WM_RBUTTONUP {
                    show_tray_menu(hwnd);
                } else if ev == WM_LBUTTONUP || ev == WM_LBUTTONDBLCLK {
                    show_control_panel();
                }
                LRESULT(0)
            }
            WM_UI_DIRTY => {
                refresh_all_overlays();
                LRESULT(0)
            }
            WM_TIMER => {
                if wparam.0 == TIMER_PANEL_REFRESH_ID {
                    if let Some(ui) = UI.get() {
                        if IsWindowVisible(ui.panel_hwnd).as_bool() {
                            let _ = InvalidateRect(ui.panel_hwnd, None, false);
                        }
                    }
                } else {
                    refresh_all_overlays();
                }
                LRESULT(0)
            }
            WM_COMMAND => {
                handle_menu_command(wparam.0 & 0xFFFF);
                LRESULT(0)
            }
            WM_DESTROY => {
                PostQuitMessage(0);
                LRESULT(0)
            }
            _ => DefWindowProcW(hwnd, msg, wparam, lparam),
        }
    }

    unsafe extern "system" fn panel_wnd_proc(
        hwnd: HWND,
        msg: u32,
        wparam: WPARAM,
        lparam: LPARAM,
    ) -> LRESULT {
        match msg {
            WM_ERASEBKGND => LRESULT(1),
            WM_PAINT => {
                paint_control_panel(hwnd);
                LRESULT(0)
            }
            WM_MOUSEMOVE => {
                let mx = (lparam.0 & 0xFFFF) as i16 as i32;
                let my = ((lparam.0 >> 16) & 0xFFFF) as i16 as i32;
                if let Some(ui) = UI.get() {
                    let next_hover = ui.panel_hits.lock().ok().and_then(|list| {
                        list.iter()
                            .find(|r| mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h)
                            .map(|r| r.action)
                    });
                    let changed = ui
                        .hover_action
                        .lock()
                        .map(|mut cur| {
                            if *cur != next_hover {
                                *cur = next_hover;
                                true
                            } else {
                                false
                            }
                        })
                        .unwrap_or(false);
                    if changed {
                        let _ = InvalidateRect(hwnd, None, false);
                    }
                }
                LRESULT(0)
            }
            WM_LBUTTONDOWN => {
                let mx = (lparam.0 & 0xFFFF) as i16 as i32;
                let my = ((lparam.0 >> 16) & 0xFFFF) as i16 as i32;
                handle_panel_click(mx, my);
                LRESULT(0)
            }
            WM_EXITSIZEMOVE => {
                if let Some(ui) = UI.get() {
                    let mut rc = RECT::default();
                    if GetWindowRect(hwnd, &mut rc).is_ok() {
                        if let Ok(mut st) = ui.bridge.shared.lock() {
                            st.config.control_panel_x = rc.left;
                            st.config.control_panel_y = rc.top;
                            st.config.save();
                        }
                    }
                }
                LRESULT(0)
            }
            WM_CLOSE => {
                // Closing the Control Panel hides to System Tray (keeps overlays alive)
                hide_control_panel();
                LRESULT(0)
            }
            _ => DefWindowProcW(hwnd, msg, wparam, lparam),
        }
    }

    unsafe fn handle_menu_command(cmd: usize) {
        let Some(ui) = UI.get() else { return };
        match cmd {
            MENU_SHOW_PANEL => show_control_panel(),
            MENU_UNLOCK => toggle_lock(),
            MENU_REPLAY => ui.bridge.send_command(RuntimeCommand::ReplayTestFight),
            MENU_HUD_TOGGLE => {
                if let Ok(mut st) = ui.bridge.shared.lock() {
                    st.config.hud_enabled = !st.config.hud_enabled;
                    st.config.save();
                }
                refresh_all_overlays();
            }
            MENU_CASTBAR_TOGGLE => {
                if let Ok(mut st) = ui.bridge.shared.lock() {
                    st.config.boss_castbar_enabled = !st.config.boss_castbar_enabled;
                    st.config.save();
                }
                refresh_all_overlays();
            }
            MENU_DPS_TOGGLE => {
                if let Ok(mut st) = ui.bridge.shared.lock() {
                    st.config.dps_enabled = !st.config.dps_enabled;
                    st.config.save();
                }
                refresh_all_overlays();
            }
            MENU_DPS_AUTOHIDE => {
                if let Ok(mut st) = ui.bridge.shared.lock() {
                    st.config.dps_auto_hide_out_of_combat = !st.config.dps_auto_hide_out_of_combat;
                    st.config.save();
                }
                refresh_all_overlays();
            }
            MENU_DPS_HPS => {
                if let Ok(mut st) = ui.bridge.shared.lock() {
                    st.config.dps_show_hps = !st.config.dps_show_hps;
                    st.config.save();
                }
                refresh_all_overlays();
            }
            MENU_DPS_RESET => ui.bridge.send_command(RuntimeCommand::RequestEndEncounter),
            MENU_RAID_SUITE_TOGGLE => {
                if let Ok(mut st) = ui.bridge.shared.lock() {
                    st.config.raid_suite_enabled = !st.config.raid_suite_enabled;
                    st.config.save();
                }
                refresh_all_overlays();
            }
            MENU_STANCE_TOGGLE => {
                if let Ok(mut st) = ui.bridge.shared.lock() {
                    st.config.stance_watchdog_enabled = !st.config.stance_watchdog_enabled;
                    st.config.save();
                }
                refresh_all_overlays();
            }
            MENU_ESUNA_TTS_TOGGLE => {
                if let Ok(mut st) = ui.bridge.shared.lock() {
                    st.config.esuna_tts_hint_enabled = !st.config.esuna_tts_hint_enabled;
                    st.config.save();
                }
            }
            MENU_COACH_TOGGLE => {
                let new_val = if let Ok(mut st) = ui.bridge.shared.lock() {
                    st.config.rotation_coach_enabled = !st.config.rotation_coach_enabled;
                    let v = st.config.rotation_coach_enabled;
                    st.config.save();
                    v
                } else {
                    true
                };
                ui.bridge.send_command(RuntimeCommand::SyncTrackSelf(new_val));
                refresh_all_overlays();
            }
            MENU_TTS_TOGGLE => {
                if let Ok(mut st) = ui.bridge.shared.lock() {
                    st.config.native_tts = !st.config.native_tts;
                    st.config.save();
                }
            }
            MENU_CHIMES_TOGGLE => {
                if let Ok(mut st) = ui.bridge.shared.lock() {
                    st.config.native_chimes = !st.config.native_chimes;
                    st.config.save();
                }
            }
            MENU_TEST_VOICE => {
                ui.bridge.audio.play_chime(ChimeLevel::Alert);
                let (rate, vol) = ui
                    .bridge
                    .shared
                    .lock()
                    .map(|s| (s.config.tts_rate, s.config.tts_volume))
                    .unwrap_or((1, 100));
                ui.bridge.audio.speak(
                    "AetherGlass Windows native voice ready. Tank buster incoming.".into(),
                    rate,
                    vol,
                );
            }
            MENU_AUTOHIDE => {
                if let Ok(mut st) = ui.bridge.shared.lock() {
                    st.config.auto_hide_when_inactive = !st.config.auto_hide_when_inactive;
                    st.config.save();
                }
                refresh_all_overlays();
            }
            MENU_OPEN_CONFIG => {
                let p: Vec<u16> = WinConfig::config_path()
                    .to_string_lossy()
                    .encode_utf16()
                    .chain(std::iter::once(0))
                    .collect();
                let _ = ShellExecuteW(None, w!("open"), PCWSTR(p.as_ptr()), None, None, SW_SHOW);
            }
            MENU_QUIT => {
                let _ = DestroyWindow(ui.ctrl_hwnd);
            }
            _ => {}
        }
    }

    unsafe fn overlay_nchittest(hwnd: HWND, lparam: LPARAM) -> LRESULT {
        let mut rc = RECT::default();
        if GetWindowRect(hwnd, &mut rc).is_err() {
            return LRESULT(HTCLIENT as isize);
        }
        let x = (lparam.0 & 0xFFFF) as i16 as i32;
        let y = ((lparam.0 >> 16) & 0xFFFF) as i16 as i32;
        if x >= rc.right - 18 && y >= rc.bottom - 18 {
            return LRESULT(HTBOTTOMRIGHT as isize);
        }
        if y <= rc.top + 28 {
            return LRESULT(HTCAPTION as isize);
        }
        LRESULT(HTCLIENT as isize)
    }

    unsafe extern "system" fn hud_wnd_proc(
        hwnd: HWND,
        msg: u32,
        wparam: WPARAM,
        lparam: LPARAM,
    ) -> LRESULT {
        match msg {
            WM_NCHITTEST => overlay_nchittest(hwnd, lparam),
            WM_EXITSIZEMOVE => {
                if let Some(ui) = UI.get() {
                    let mut rc = RECT::default();
                    if GetWindowRect(hwnd, &mut rc).is_ok() {
                        if let Ok(mut st) = ui.bridge.shared.lock() {
                            st.config.hud_x = rc.left;
                            st.config.hud_y = rc.top;
                            st.config.hud_width = (rc.right - rc.left).max(260);
                            st.config.hud_height = (rc.bottom - rc.top).max(200);
                            st.config.save();
                        }
                        refresh_all_overlays();
                    }
                }
                LRESULT(0)
            }
            _ => DefWindowProcW(hwnd, msg, wparam, lparam),
        }
    }

    unsafe extern "system" fn dps_wnd_proc(
        hwnd: HWND,
        msg: u32,
        wparam: WPARAM,
        lparam: LPARAM,
    ) -> LRESULT {
        match msg {
            WM_NCHITTEST => overlay_nchittest(hwnd, lparam),
            WM_EXITSIZEMOVE => {
                if let Some(ui) = UI.get() {
                    let mut rc = RECT::default();
                    if GetWindowRect(hwnd, &mut rc).is_ok() {
                        if let Ok(mut st) = ui.bridge.shared.lock() {
                            st.config.dps_x = rc.left;
                            st.config.dps_y = rc.top;
                            st.config.dps_width = (rc.right - rc.left).max(260);
                            st.config.dps_height = (rc.bottom - rc.top).max(140);
                            st.config.save();
                        }
                        refresh_all_overlays();
                    }
                }
                LRESULT(0)
            }
            _ => DefWindowProcW(hwnd, msg, wparam, lparam),
        }
    }

    unsafe extern "system" fn raid_suite_wnd_proc(
        hwnd: HWND,
        msg: u32,
        wparam: WPARAM,
        lparam: LPARAM,
    ) -> LRESULT {
        match msg {
            WM_NCHITTEST => overlay_nchittest(hwnd, lparam),
            WM_EXITSIZEMOVE => {
                if let Some(ui) = UI.get() {
                    let mut rc = RECT::default();
                    if GetWindowRect(hwnd, &mut rc).is_ok() {
                        if let Ok(mut st) = ui.bridge.shared.lock() {
                            st.config.raid_suite_x = rc.left;
                            st.config.raid_suite_y = rc.top;
                            st.config.raid_suite_width = (rc.right - rc.left).max(240);
                            st.config.raid_suite_height = (rc.bottom - rc.top).max(140);
                            st.config.save();
                        }
                        refresh_all_overlays();
                    }
                }
                LRESULT(0)
            }
            _ => DefWindowProcW(hwnd, msg, wparam, lparam),
        }
    }

    unsafe extern "system" fn coach_wnd_proc(
        hwnd: HWND,
        msg: u32,
        wparam: WPARAM,
        lparam: LPARAM,
    ) -> LRESULT {
        match msg {
            WM_NCHITTEST => overlay_nchittest(hwnd, lparam),
            WM_EXITSIZEMOVE => {
                if let Some(ui) = UI.get() {
                    let mut rc = RECT::default();
                    if GetWindowRect(hwnd, &mut rc).is_ok() {
                        if let Ok(mut st) = ui.bridge.shared.lock() {
                            st.config.rotation_coach_x = rc.left;
                            st.config.rotation_coach_y = rc.top;
                            st.config.rotation_coach_width = (rc.right - rc.left).max(280);
                            st.config.rotation_coach_height = (rc.bottom - rc.top).max(160);
                            st.config.save();
                        }
                        refresh_all_overlays();
                    }
                }
                LRESULT(0)
            }
            _ => DefWindowProcW(hwnd, msg, wparam, lparam),
        }
    }
}

#[cfg(not(windows))]
pub mod platform {
    use crate::config::WinConfig;

    pub fn run_win32_app(_config: WinConfig) {
        eprintln!("AetherGlass Windows GUI requires a Windows x64 target.");
    }
}
