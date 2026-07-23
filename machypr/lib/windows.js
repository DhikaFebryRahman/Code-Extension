/**
 * MacHypr — WindowsModule (lib/windows.js)
 *
 * Responsibility:
 *   Applies per-application window rules: opacity, border overrides, floating, centering, size/position memory.
 *
 * Status: STUB — Planned for v0.7.
 *
 * Planned implementation:
 *   - Parse window-rules-json from GSettings as an array of rule objects.
 *   - Match incoming windows by app_id (WM_CLASS / GApplication ID).
 *   - Apply matching rules when window-created fires on global.display.
 *   - Support: opacity, border_color, border_width, floating, center, remember_size, remember_position, ignore_blur, ignore_gaps.
 *
 * GNOME Shell / Wayland notes:
 *   - app_id matching uses Meta.Window.get_wm_class() which is set by the application.
 *   - Wayland apps use GApplication IDs; X11 apps use WM_CLASS. Both must be supported.
 *
 * How to implement:
 *   1. Replace the class body below with your implementation.
 *   2. Use this.connectSignal() and this.connectSetting() for all event subscriptions.
 *   3. Never call GObject.connect() directly — always go through BaseModule helpers.
 *   4. Keep this file under 300 lines. If it grows larger, extract to helper modules.
 *
 * @module windows
 */

import { BaseModule } from './baseModule.js';


/**
 * WindowsModule — v0.7 stub.
 *
 * Extends BaseModule. Inherits:
 *   - this.settings  (SettingsManager)
 *   - this.logger    (Logger)
 *   - this.connectSignal(gobject, signal, callback)
 *   - this.connectSetting(key, callback)
 *   - Automatic signal disconnection on disable().
 */
export class WindowsModule extends BaseModule {
    get name() {
        return 'WindowsModule';
    }

    /**
     * Called by ModuleManager when the extension is enabled.
     * TODO (v0.7): Implement feature activation logic here.
     */
    onEnable() {
        this.logger.info(this.name, 'Module stub — not yet implemented (v0.7).');
        // TODO: Connect signals and apply effects here.
    }

    /**
     * Called by ModuleManager when the extension is disabled.
     * Signals registered via this.connectSignal() are disconnected automatically.
     * Only null module-specific state here.
     */
    onDisable() {
        // TODO (v0.7): Null cached state variables here.
    }

    /**
     * Called once before this module instance is garbage collected.
     */
    onDestroy() {
        // TODO (v0.7): Release any persistent external resources here.
    }
}
