/**
 * MacHypr — MonitorModule (lib/monitor.js)
 *
 * Responsibility:
 *   Tracks monitor topology changes (connect/disconnect) and notifies other modules when monitor geometry is updated.
 *
 * Status: STUB — Planned for v0.2.
 *
 * Planned implementation:
 *   - Listen for Meta.Display::monitors-changed signal.
 *   - Provide getMonitorGeometry(idx) to feature modules via Settings events.
 *   - Handle HiDPI and multi-monitor configurations correctly under Wayland.
 *
 * GNOME Shell / Wayland notes:
 *   - Under Wayland, monitor hotplug events arrive via Meta.Display::monitors-changed.
 *   - Fractional scaling must be handled carefully — always work in logical pixels.
 *
 * How to implement:
 *   1. Replace the class body below with your implementation.
 *   2. Use this.connectSignal() and this.connectSetting() for all event subscriptions.
 *   3. Never call GObject.connect() directly — always go through BaseModule helpers.
 *   4. Keep this file under 300 lines. If it grows larger, extract to helper modules.
 *
 * @module monitor
 */

import { BaseModule } from './baseModule.js';


/**
 * MonitorModule — v0.2 stub.
 *
 * Extends BaseModule. Inherits:
 *   - this.settings  (SettingsManager)
 *   - this.logger    (Logger)
 *   - this.connectSignal(gobject, signal, callback)
 *   - this.connectSetting(key, callback)
 *   - Automatic signal disconnection on disable().
 */
export class MonitorModule extends BaseModule {
    get name() {
        return 'MonitorModule';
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
