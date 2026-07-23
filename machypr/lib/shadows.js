/**
 * MacHypr — ShadowsModule (lib/shadows.js)
 *
 * Responsibility:
 *   Renders custom drop shadows beneath window frames by overlaying St.Widget actors with blur effects.
 *
 * Status: STUB — Planned for v0.4.
 *
 * Planned implementation:
 *   - Create a shadow St.Widget below each window actor in the window layer.
 *   - Apply Shell.BlurEffect to the shadow actor with configurable radius.
 *   - React to shadow-opacity, shadow-blur, shadow-spread GSettings changes.
 *
 * GNOME Shell / Wayland notes:
 *   - GNOME Shell already renders compositor shadows. Custom shadows may require disabling the system default via Mutter theme configuration.
 *   - Shadow actors must respect window stacking order — always below the window actor.
 *
 * How to implement:
 *   1. Replace the class body below with your implementation.
 *   2. Use this.connectSignal() and this.connectSetting() for all event subscriptions.
 *   3. Never call GObject.connect() directly — always go through BaseModule helpers.
 *   4. Keep this file under 300 lines. If it grows larger, extract to helper modules.
 *
 * @module shadows
 */

import { BaseModule } from './baseModule.js';


/**
 * ShadowsModule — v0.4 stub.
 *
 * Extends BaseModule. Inherits:
 *   - this.settings  (SettingsManager)
 *   - this.logger    (Logger)
 *   - this.connectSignal(gobject, signal, callback)
 *   - this.connectSetting(key, callback)
 *   - Automatic signal disconnection on disable().
 */
export class ShadowsModule extends BaseModule {
    get name() {
        return 'ShadowsModule';
    }

    /**
     * Called by ModuleManager when the extension is enabled.
     * TODO (v0.4): Implement feature activation logic here.
     */
    onEnable() {
        this.logger.info(this.name, 'Module stub — not yet implemented (v0.4).');
        // TODO: Connect signals and apply effects here.
    }

    /**
     * Called by ModuleManager when the extension is disabled.
     * Signals registered via this.connectSignal() are disconnected automatically.
     * Only null module-specific state here.
     */
    onDisable() {
        // TODO (v0.4): Null cached state variables here.
    }

    /**
     * Called once before this module instance is garbage collected.
     */
    onDestroy() {
        // TODO (v0.4): Release any persistent external resources here.
    }
}
