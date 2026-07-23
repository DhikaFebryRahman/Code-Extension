/**
 * MacHypr — ServicesModule (lib/services.js)
 *
 * Responsibility:
 *   Provides system service interaction helpers for DeveloperModule: systemd unit queries, process detection, and CLI command execution.
 *
 * Status: STUB — Planned for v0.8.
 *
 * Planned implementation:
 *   - spawn_async() wrappers for querying systemctl status.
 *   - Parse /proc/stat for CPU metrics.
 *   - Parse /proc/meminfo for RAM metrics.
 *   - Use GLib.find_program_in_path() for optional tool detection (nvidia-smi, docker, git).
 *
 * GNOME Shell / Wayland notes:
 *   - All external command execution must be asynchronous to avoid blocking the GNOME Shell compositor main loop.
 *   - Sensitive operations (e.g. service restart) require PolicyKit authorization. V0.8 will use pkexec.
 *
 * How to implement:
 *   1. Replace the class body below with your implementation.
 *   2. Use this.connectSignal() and this.connectSetting() for all event subscriptions.
 *   3. Never call GObject.connect() directly — always go through BaseModule helpers.
 *   4. Keep this file under 300 lines. If it grows larger, extract to helper modules.
 *
 * @module services
 */

import { BaseModule } from './baseModule.js';


/**
 * ServicesModule — v0.8 stub.
 *
 * Extends BaseModule. Inherits:
 *   - this.settings  (SettingsManager)
 *   - this.logger    (Logger)
 *   - this.connectSignal(gobject, signal, callback)
 *   - this.connectSetting(key, callback)
 *   - Automatic signal disconnection on disable().
 */
export class ServicesModule extends BaseModule {
    get name() {
        return 'ServicesModule';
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
