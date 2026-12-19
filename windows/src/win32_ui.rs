//! Pure-Rust Win32 Layered Per-Pixel-Alpha Overlays, System Tray, Global Hotkey (`Ctrl+Alt+L`),
//! and Smart `ffxiv_dx11.exe` Auto-Hide.

#[cfg(windows)]
pub mod platform {
    use crate::audio::ChimeLevel;
    use crate::config::WinConfig;
    use crate::runtime::{RuntimeBridge, RuntimeCommand, SharedOverlayState};
    use aether_proxy::dps::DpsCombatant;
    use std::ffi::c_void;
    use std::sync::{Arc, OnceLock};
    use windows::core::{w, PCWSTR};
    use windows::Win32::Foundation::{COLORREF, HWND, LPARAM, LRESULT, POINT, RECT, SIZE, WPARAM};
    use windows::Win32::Graphics::Gdi::{
        CreateCompatibleDC, CreateDIBSection, CreateFontW, DeleteDC, DeleteObject, DrawTextW,
        SelectObject, SetBkMode, SetTextColor, AC_SRC_ALPHA, AC_SRC_OVER, BI_RGB, BITMAPINFO,
        BITMAPINFOHEADER, BLENDFUNCTION, CLEARTYPE_QUALITY, DIB_RGB_COLORS, DT_CENTER,
        DT_END_ELLIPSIS, DT_LEFT, DT_RIGHT, DT_SINGLELINE, DT_VCENTER, FW_BOLD, FW_MEDIUM,
        FW_SEMIBOLD, HFONT, TRANSPARENT,
    };
    use windows::Win32::System::LibraryLoader::GetModuleHandleW;
    use windows::Win32::System::Threading::{
        OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_WIN32,
        PROCESS_QUERY_LIMITED_INFORMATION,
    };
    use windows::Win32::UI::Input::KeyboardAndMouse::{
        RegisterHotKey, UnregisterHotKey, MOD_ALT, MOD_CONTROL,
    };
    use windows::Win32::UI::Shell::{
        ShellExecuteW, Shell_NotifyIconW, NIF_ICON, NIF_MESSAGE, NIF_TIP, NIM_ADD, NIM_DELETE,
        NOTIFYICONDATAW,
    };
    use windows::Win32::UI::WindowsAndMessaging::{
        AppendMenuW, CreateIconFromResourceEx, CreatePopupMenu, CreateWindowExW, DefWindowProcW,
        DestroyMenu, DestroyWindow, DispatchMessageW, GetCursorPos, GetForegroundWindow,
        GetMessageW, GetWindowLongW, GetWindowRect, GetWindowThreadProcessId, KillTimer,
        LoadIconW, PostMessageW, PostQuitMessage, RegisterClassW, SetForegroundWindow, SetTimer,
        SetWindowLongW, ShowWindow, TrackPopupMenu, TranslateMessage, UpdateLayeredWindow,
        GWL_EXSTYLE, HICON, HTBOTTOMRIGHT, HTCAPTION, HTCLIENT, IDI_APPLICATION, LR_DEFAULTCOLOR,
        MF_CHECKED, MF_GRAYED, MF_SEPARATOR, MF_STRING, MF_UNCHECKED, MSG, SW_HIDE, SW_SHOW,
        SW_SHOWNOACTIVATE, TPM_BOTTOMALIGN, TPM_LEFTALIGN, ULW_ALPHA, WM_APP, WM_COMMAND,
        WM_DESTROY, WM_EXITSIZEMOVE, WM_HOTKEY, WM_NCHITTEST, WM_RBUTTONUP, WM_TIMER, WNDCLASSW,
        WS_EX_LAYERED, WS_EX_NOACTIVATE, WS_EX_TOOLWINDOW, WS_EX_TOPMOST, WS_EX_TRANSPARENT,
        WS_POPUP,
    };

    const APP_ICON_ICO: &[u8] = include_bytes!("../assets/aetherglass.ico");

    const WM_TRAY: u32 = WM_APP + 1;
    const WM_UI_DIRTY: u32 = WM_APP + 2;
    const HOTKEY_LOCK_ID: i32 = 1;
    const TIMER_ANIM_ID: usize = 101;
    const TIMER_AUTOHIDE_ID: usize = 102;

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

    struct GlobalUi {
        bridge: RuntimeBridge,
        ctrl_hwnd: HWND,
        hud_hwnd: HWND,
        dps_hwnd: HWND,
        anim_running: std::sync::atomic::AtomicBool,
    }

    // SAFETY: Accessed only on the single Win32 UI thread (except `ctrl_hwnd` used with thread-safe `PostMessageW`).
    unsafe impl Send for GlobalUi {}
    unsafe impl Sync for GlobalUi {}

    static UI: OnceLock<GlobalUi> = OnceLock::new();

    pub fn run_win32_app(config: WinConfig) {
        unsafe {
            let hinst = GetModuleHandleW(None).unwrap();

            // Register controller, HUD, and DPS window classes
            register_class(hinst.into(), w!("AetherGlassCtrl"), Some(ctrl_wnd_proc));
            register_class(hinst.into(), w!("AetherGlassHud"), Some(hud_wnd_proc));
            register_class(hinst.into(), w!("AetherGlassDps"), Some(dps_wnd_proc));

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

            let ctrl_raw = ctrl_hwnd.0 as usize;
            let notifier: Arc<dyn Fn() + Send + Sync> = Arc::new(move || {
                let _ = PostMessageW(HWND(ctrl_raw as *mut c_void), WM_UI_DIRTY, WPARAM(0), LPARAM(0));
            });

            let bridge = RuntimeBridge::start(config, notifier);
            let _ = UI.set(GlobalUi {
                bridge,
                ctrl_hwnd,
                hud_hwnd,
                dps_hwnd,
                anim_running: std::sync::atomic::AtomicBool::new(false),
            });

            // Register system tray icon & global Ctrl+Alt+L hotkey
            add_tray_icon(ctrl_hwnd);
            let _ = RegisterHotKey(ctrl_hwnd, HOTKEY_LOCK_ID, MOD_CONTROL | MOD_ALT, 'L' as u32);
            let _ = SetTimer(ctrl_hwnd, TIMER_AUTOHIDE_ID, 2000, None);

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
        let tip: Vec<u16> = "AetherGlass — Native FFXIV Overlays (Right-click)"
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
            MENU_DPS_TOGGLE,
            "Native DPS Meter",
            MF_STRING | if cfg.dps_enabled { MF_CHECKED } else { MF_UNCHECKED },
        );
        append_menu(
            menu,
            MENU_DPS_AUTOHIDE,
            "  Hide DPS Out of Combat",
            MF_STRING
                | if cfg.dps_auto_hide_out_of_combat {
                    MF_CHECKED
                } else {
                    MF_UNCHECKED
                },
        );
        append_menu(
            menu,
            MENU_DPS_HPS,
            "  Show DH% / HPS",
            MF_STRING | if cfg.dps_show_hps { MF_CHECKED } else { MF_UNCHECKED },
        );
        append_menu(menu, MENU_DPS_RESET, "  Reset DPS Encounter", MF_STRING);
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
        append_menu(menu, MENU_TEST_VOICE, "Test Voice & Chime", MF_STRING);
        let _ = AppendMenuW(menu, MF_SEPARATOR, 0, PCWSTR::null());

        append_menu(
            menu,
            MENU_AUTOHIDE,
            "Auto-Hide When FFXIV Inactive",
            MF_STRING
                | if cfg.auto_hide_when_inactive {
                    MF_CHECKED
                } else {
                    MF_UNCHECKED
                },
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
        for hwnd in [ui.hud_hwnd, ui.dps_hwnd] {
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

        // Idle-sleep 30 Hz animation timer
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
    }

    // MARK: - 32-bit Premultiplied BGRA DIB Layered Window Renderer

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
                biHeight: -h, // top-down DIB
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
        rgb: u32,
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
        SetTextColor(hdc, COLORREF(rgb));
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

        // Fix GDI zeroed alpha channel on text pixels inside rect so text stays crisp & opaque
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
                    "AetherGlass Native HUD — Drag Bar to Move · Bottom-Right to Resize",
                    8,
                    0,
                    w - 16,
                    24,
                    12,
                    FW_SEMIBOLD.0 as i32,
                    0x00FF_E890,
                    DT_LEFT.0,
                );
            }

            // Alerts region (top)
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

            let mut ay = 34;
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
                    0x00FF_FFFF,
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
                    0x00FF_FFFF,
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
                    0x00FF_F0C8,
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
                    0x00FF_E890,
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
                0x00FF_E6B8,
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
                0x00FF_FFFF,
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

                draw_gdi_text(hdc, pixels, w, h, &left, 14, ry, row_w / 2, row_h, font_px, FW_MEDIUM.0 as i32, 0x00FF_FFFF, DT_LEFT.0);
                draw_gdi_text(hdc, pixels, w, h, &right, row_w / 2, ry, row_w / 2, row_h, font_px - 1, FW_SEMIBOLD.0 as i32, 0x00FF_FFFF, DT_RIGHT.0);
                ry += row_h + row_gap;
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
                if lparam.0 as u32 == WM_RBUTTONUP {
                    show_tray_menu(hwnd);
                }
                LRESULT(0)
            }
            WM_UI_DIRTY | WM_TIMER => {
                refresh_all_overlays();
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

    unsafe fn handle_menu_command(cmd: usize) {
        let Some(ui) = UI.get() else { return };
        match cmd {
            MENU_UNLOCK => toggle_lock(),
            MENU_REPLAY => ui.bridge.send_command(RuntimeCommand::ReplayTestFight),
            MENU_HUD_TOGGLE => {
                if let Ok(mut st) = ui.bridge.shared.lock() {
                    st.config.hud_enabled = !st.config.hud_enabled;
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
                ui.bridge
                    .audio
                    .speak("AetherGlass Windows native voice ready. Tank buster incoming.".into(), rate, vol);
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
}

#[cfg(not(windows))]
pub mod platform {
    use crate::config::WinConfig;

    pub fn run_win32_app(_config: WinConfig) {
        eprintln!("AetherGlass Windows GUI requires a Windows x64 target.");
    }
}
