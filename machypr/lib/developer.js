/**
 * MacHypr — DeveloperModule (lib/developer.js)
 *
 * Responsibility:
 *   Adds a top bar widget displaying real-time system metrics and developer service status (CPU, RAM, Disk, GPU, Docker, Node, PostgreSQL, Git, VPN, Internet speed).
 *
 * Status: STUB — Planned for v0.8.
 *
 * Planned implementation:
 *   - Create a PanelMenu.Button added to Main.panel._rightBox.
 *   - Use GLib.spawn_async() for non-blocking metric collection.
 *   - Implement a GLib interval timer for periodic refresh (developer-refresh-interval seconds).
 *   - Provide service controls (Start/Stop/Restart) via popover menu.
 *
 * GNOME Shell / Wayland notes:
 *   - Polling system metrics at high frequency will increase CPU usage. Default refresh: 3 seconds.
 *   - GPU metrics require vendor-specific tools (nvidia-smi, radeontop). Must degrade gracefully if absent.
 *   - Docker, PostgreSQL, and MySQL status detection requires inspecting systemd units or process list.
 *
 * How to implement:
 *   1. Replace the class body below with your implementation.
 *   2. Use this.connectSignal() and this.connectSetting() for all event subscriptions.
 *   3. Never call GObject.connect() directly — always go through BaseModule helpers.
 *   4. Keep this file under 300 lines. If it grows larger, extract to helper modules.
 *
 * @module developer
 */

import { BaseModule } from './baseModule.js';


/**
 * DeveloperModule — v0.8 stub.
 *
 * Extends BaseModule. Inherits:
 *   - this.settings  (SettingsManager)
 *   - this.logger    (Logger)
 *   - this.connectSignal(gobject, signal, callback)
 *   - this.connectSetting(key, callback)
 *   - Automatic signal disconnection on disable().
 */
export class DeveloperModule extends BaseModule {
    get name() {
        return 'DeveloperModule';
    }

    /**
     * Called by ModuleManager when the extension is enabled.
     * TODO (v0.8): Implement feature activation logic here.
     */
    onEnable() {
        this.logger.info(this.name, 'Module stub — not yet implemented (v0.8).');
        // TODO: Connect signals and apply effects here.
    }

    /**
     * Called by ModuleManager when the extension is disabled.
     * Signals registered via this.connectSignal() are disconnected automatically.
     * Only null module-specific state here.
     */
    onDisable() {
        // TODO (v0.8): Null cached state variables here.
    }

    /**
     * Called once before this module instance is garbage collected.
     */
    onDestroy() {
        // TODO (v0.8): Release any persistent external resources here.
    }
}
