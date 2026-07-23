/**
 * MacHypr — GapsModule (lib/gaps.js)
 *
 * Responsibility:
 *   Implements outer window gaps: shrinks maximized window frames to leave configurable space around every monitor edge.
 *
 * Status: STUB — Planned for v0.2.
 *
 * Planned implementation:
 *   - Listen for window maximize/unmaximize events on global.display.
 *   - Override window geometry using Meta.Window.move_resize_frame().
 *   - Respect per-monitor geometry from MonitorModule.
 *   - React to gaps-size GSettings changes in real time.
 *
 * GNOME Shell / Wayland notes:
 *   - move_resize_frame() works under Wayland but clients may request their preferred size; GNOME Shell negotiates the final frame.
 *   - Tiling WMs (e.g. Pop Shell) may conflict — detect and skip already-tiled windows.
 *
 * How to implement:
 *   1. Replace the class body below with your implementation.
 *   2. Use this.connectSignal() and this.connectSetting() for all event subscriptions.
 *   3. Never call GObject.connect() directly — always go through BaseModule helpers.
 *   4. Keep this file under 300 lines. If it grows larger, extract to helper modules.
 *
 * @module gaps
 */

import { BaseModule } from './baseModule.js';


/**
 * GapsModule — v0.2 stub.
 *
 * Extends BaseModule. Inherits:
 *   - this.settings  (SettingsManager)
 *   - this.logger    (Logger)
 *   - this.connectSignal(gobject, signal, callback)
 *   - this.connectSetting(key, callback)
 *   - Automatic signal disconnection on disable().
 */
export class GapsModule extends BaseModule {
    get name() {
        return 'GapsModule';
    }

    /**
     * Called by ModuleManager when the extension is enabled.
     * TODO (v0.2): Implement feature activation logic here.
     */
    onEnable() {
        this.logger.info(this.name, 'Module stub — not yet implemented (v0.2).');
        // TODO: Connect signals and apply effects here.
    }

    /**
     * Called by ModuleManager when the extension is disabled.
     * Signals registered via this.connectSignal() are disconnected automatically.
     * Only null module-specific state here.
     */
    onDisable() {
        // TODO (v0.2): Null cached state variables here.
    }

    /**
     * Called once before this module instance is garbage collected.
     */
    onDestroy() {
        // TODO (v0.2): Release any persistent external resources here.
    }
}
