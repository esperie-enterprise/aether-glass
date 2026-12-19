import Carbon
import Foundation

/// Registers a system-wide Carbon hotkey (Ctrl+Opt+Cmd+L) to toggle overlay Lock/Unlock
/// even while FFXIV has focus, without requiring Accessibility permissions.
@MainActor
final class HotkeyManager {
    private static var activeCallback: (@MainActor () -> Void)?
    private var hotKeyRef: EventHotKeyRef?
    private var eventHandlerRef: EventHandlerRef?

    func registerLockToggle(_ callback: @escaping @MainActor () -> Void) {
        unregister()
        Self.activeCallback = callback

        var eventType = EventTypeSpec(
            eventClass: OSType(kEventClassKeyboard),
            eventKind: UInt32(kEventHotKeyPressed)
        )

        let handler: EventHandlerUPP = { _, _, _ -> OSStatus in
            Task { @MainActor in
                HotkeyManager.activeCallback?()
            }
            return noErr
        }

        InstallEventHandler(
            GetApplicationEventTarget(),
            handler,
            1,
            &eventType,
            nil,
            &eventHandlerRef
        )

        // FourCharCode 'AGLK' + ID 1, key = 'L' (kVK_ANSI_L = 0x25), modifiers = Ctrl+Opt+Cmd
        let hotKeyID = EventHotKeyID(signature: OSType(0x41474C4B), id: 1)
        let modifiers = UInt32(controlKey | optionKey | cmdKey)
        let status = RegisterEventHotKey(
            UInt32(kVK_ANSI_L),
            modifiers,
            hotKeyID,
            GetApplicationEventTarget(),
            0,
            &hotKeyRef
        )
        if status != noErr {
            NSLog("AetherGlass: RegisterEventHotKey failed with status %d", status)
        }
    }

    func unregister() {
        if let hk = hotKeyRef {
            UnregisterEventHotKey(hk)
            hotKeyRef = nil
        }
        if let eh = eventHandlerRef {
            RemoveEventHandler(eh)
            eventHandlerRef = nil
        }
        Self.activeCallback = nil
    }
}
