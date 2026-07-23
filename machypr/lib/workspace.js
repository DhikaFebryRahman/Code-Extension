/**
 * MacHypr — WorkspaceModule (lib/workspace.js)
 *
 * Responsibility:
 *   Enhances GNOME workspace management: custom names, indicator widget, thumbnail previews, and improved workspace animations.
 *
 * Status: STUB — Planned for v0.9.
 *
 * Planned implementation:
 *   - Add a PanelMenu.Button workspace indicator to Main.panel._leftBox.
 *   - Render workspace name labels from workspace-names-json setting.
 *   - Optionally render thumbnail previews in a popover.
 *   - React to workspace switch events via global.workspace_manager notify::n-workspaces and active-workspace-changed signals.
 *
 * GNOME Shell / Wayland notes:
 *   - Workspace count and names may be managed by GNOME Settings Daemon. Avoid conflicts with system workspace policies.
 *   - Thumbnail previews require rendering to texture — compute-intensive on low-end hardware.
 *
 * How to implement:
 *   1. Replace the class body below with your implementation.
 *   2. Use this.connectSignal() and this.connectSetting() for all event subscriptions.
 *   3. Never call GObject.connect() directly — always go through BaseModule helpers.
 *   4. Keep this file under 300 lines. If it grows larger, extract to helper modules.
 *
 * @module workspace
 */

import { BaseModule } from './baseModule.js';


/**
 * WorkspaceModule — v0.9 stub.
 *
 * Extends BaseModule. Inherits:
 *   - this.settings  (SettingsManager)
 *   - this.logger    (Logger)
 *   - this.connectSignal(gobject, signal, callback)
 *   - this.connectSetting(key, callback)
 *   - Automatic signal disconnection on disable().
 */
export class WorkspaceModule extends BaseModule {
    get name() {
        return 'WorkspaceModule';
    }

    /**
     * Called by ModuleManager when the extension is enabled.
     * TODO (v0.9): Implement feature activation logic here.
     */
    onEnable() {
        this.logger.info(this.name, 'Module stub — not yet implemented (v0.9).');
        // TODO: Connect signals and apply effects here.
    }

    /**
     * Called by ModuleManager when the extension is disabled.
     * Signals registered via this.connectSignal() are disconnected automatically.
     * Only null module-specific state here.
     */
    onDisable() {
        // TODO (v0.9): Null cached state variables here.
    }

    /**
     * Called once before this module instance is garbage collected.
     */
    onDestroy() {
        // TODO (v0.9): Release any persistent external resources here.
    }
}
