/**
 * MacHypr — AnimationModule (lib/animation.js)
 *
 * Responsibility:
 *   Overrides GNOME Shell window open/close/minimize/restore animations with configurable styles and speeds.
 *
 * Status: STUB — Planned for v0.6.
 *
 * Planned implementation:
 *   - Override the default Tweener/Clutter animation for map (open) and destroy (close) window actors.
 *   - Support animation styles: fade, scale, slide, zoom, macos, hyprland.
 *   - Respect animation-speed multiplier from GSettings.
 *   - Restore original animations on disable().
 *
 * GNOME Shell / Wayland notes:
 *   - GNOME Shell 48 uses Clutter.Actor.set_easing_* APIs and actor.ease() for window transitions.
 *   - Overriding built-in transitions requires hooking into WindowManager._mapWindow and _destroyWindow.
 *   - Wayland: window actor geometry is set by the compositor; animations must work in logical coordinate space.
 *
 * How to implement:
 *   1. Replace the class body below with your implementation.
 *   2. Use this.connectSignal() and this.connectSetting() for all event subscriptions.
 *   3. Never call GObject.connect() directly — always go through BaseModule helpers.
 *   4. Keep this file under 300 lines. If it grows larger, extract to helper modules.
 *
 * @module animation
 */

import { BaseModule } from './baseModule.js';


/**
 * AnimationModule — v0.6 stub.
 *
 * Extends BaseModule. Inherits:
 *   - this.settings  (SettingsManager)
 *   - this.logger    (Logger)
 *   - this.connectSignal(gobject, signal, callback)
 *   - this.connectSetting(key, callback)
 *   - Automatic signal disconnection on disable().
 */
export class AnimationModule extends BaseModule {
    get name() {
        return 'AnimationModule';
    }

    /**
     * Called by ModuleManager when the extension is enabled.
     * TODO (v0.6): Implement feature activation logic here.
     */
    onEnable() {
        this.logger.info(this.name, 'Module stub — not yet implemented (v0.6).');
        // TODO: Connect signals and apply effects here.
    }

    /**
     * Called by ModuleManager when the extension is disabled.
     * Signals registered via this.connectSignal() are disconnected automatically.
     * Only null module-specific state here.
     */
    onDisable() {
        // TODO (v0.6): Null cached state variables here.
    }

    /**
     * Called once before this module instance is garbage collected.
     */
    onDestroy() {
        // TODO (v0.6): Release any persistent external resources here.
    }
}
