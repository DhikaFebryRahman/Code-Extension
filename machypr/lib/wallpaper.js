/**
 * MacHypr — WallpaperModule (lib/wallpaper.js)
 *
 * Responsibility:
 *   Applies dynamic blur and dim effects to the desktop wallpaper, activating only when application windows are visible.
 *
 * Status: STUB — Planned for v0.5.
 *
 * Planned implementation:
 *   - Apply Shell.BlurEffect to Main.layoutManager._backgroundGroup.
 *   - Listen to global.display restacked signal to detect window visibility changes.
 *   - Apply Overview blur to workspace background actors during Overview transitions.
 *   - Respect wallpaper-blur-radius, wallpaper-dim, and wallpaper-blur-overview settings.
 *
 * GNOME Shell / Wayland notes:
 *   - Dynamic blur must respect ignored window types: desktop, panels, docks, minimized.
 *   - Overview blur targets workspace._background actors which are recreated on each Overview open.
 *
 * How to implement:
 *   1. Replace the class body below with your implementation.
 *   2. Use this.connectSignal() and this.connectSetting() for all event subscriptions.
 *   3. Never call GObject.connect() directly — always go through BaseModule helpers.
 *   4. Keep this file under 300 lines. If it grows larger, extract to helper modules.
 *
 * @module wallpaper
 */

import { BaseModule } from './baseModule.js';


/**
 * WallpaperModule — v0.5 stub.
 *
 * Extends BaseModule. Inherits:
 *   - this.settings  (SettingsManager)
 *   - this.logger    (Logger)
 *   - this.connectSignal(gobject, signal, callback)
 *   - this.connectSetting(key, callback)
 *   - Automatic signal disconnection on disable().
 */
export class WallpaperModule extends BaseModule {
    get name() {
        return 'WallpaperModule';
    }

    /**
     * Called by ModuleManager when the extension is enabled.
     * TODO (v0.5): Implement feature activation logic here.
     */
    onEnable() {
        this.logger.info(this.name, 'Module stub — not yet implemented (v0.5).');
        // TODO: Connect signals and apply effects here.
    }

    /**
     * Called by ModuleManager when the extension is disabled.
     * Signals registered via this.connectSignal() are disconnected automatically.
     * Only null module-specific state here.
     */
    onDisable() {
        // TODO (v0.5): Null cached state variables here.
    }

    /**
     * Called once before this module instance is garbage collected.
     */
    onDestroy() {
        // TODO (v0.5): Release any persistent external resources here.
    }
}
