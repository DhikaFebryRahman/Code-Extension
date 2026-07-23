/**
 * MacHypr — Extension Entry Point (extension.js)
 *
 * Responsibility:
 *   The minimal entry point for the GNOME Shell extension lifecycle.
 *   This file is intentionally kept as small as possible (~50 lines of logic).
 *
 *   All feature module management is delegated to ModuleManager.
 *   All configuration is delegated to SettingsManager.
 *   All diagnostic output is delegated to Logger.
 *
 * Communication:
 *   - GNOME Shell calls enable() when the extension is activated (login, toggle on).
 *   - GNOME Shell calls disable() when the extension is deactivated (toggle off, lock screen).
 *   - extension.js bootstraps Logger → SettingsManager → ModuleManager → registers modules.
 *   - All runtime behavior is driven by modules reacting to GSettings changes and GObject signals.
 *
 * Design decisions:
 *   - We wait for 'startup-complete' before calling ModuleManager.enableAll() to avoid
 *     racing with GNOME Shell's own initialization sequence. This prevents crashes during
 *     early compositor startup when not all Shell actors are ready.
 *   - Logger is constructed before SettingsManager because SettingsManager needs Logger.
 *   - SettingsManager is constructed before modules because all modules need SettingsManager.
 *   - ModuleManager is destroyed last to allow module destroy() logging to still work.
 *
 * Adding new modules (for future contributors):
 *   1. Create a new file in lib/ extending BaseModule.
 *   2. Import the module class here.
 *   3. Add a register() call in _registerModules() in dependency order.
 *   4. No other files need to change.
 *
 * @module extension
 */

import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import { Extension } from 'resource:///org/gnome/shell/extensions/extension.js';

import { Logger, LogLevel } from './lib/logger.js';
import { SettingsManager }  from './lib/settings.js';
import { ModuleManager }    from './lib/moduleManager.js';

// Feature modules (v0.1: all stubs)
import { MonitorModule }    from './lib/monitor.js';
import { GapsModule }       from './lib/gaps.js';
import { BordersModule }    from './lib/borders.js';
import { ShadowsModule }    from './lib/shadows.js';
import { WallpaperModule }  from './lib/wallpaper.js';
import { AnimationModule }  from './lib/animation.js';
import { WindowsModule }    from './lib/windows.js';
import { WorkspaceModule }  from './lib/workspace.js';
import { DeveloperModule }  from './lib/developer.js';
import { ServicesModule }   from './lib/services.js';


export default class MacHyprExtension extends Extension {
    /**
     * Called by GNOME Shell when the extension is activated.
     * Bootstraps all core services and schedules module initialization
     * after the Shell startup sequence is complete.
     */
    enable() {
        // 1. Bootstrap Logger first — everything else depends on it.
        this._logger = new Logger({ minLevel: LogLevel.INFO });

        // 2. Bootstrap SettingsManager — wraps GSettings with lifecycle helpers.
        this._settings = new SettingsManager(this.getSettings(), this._logger);

        // Apply initial debug/log-level settings to Logger.
        this._logger.setDebugMode(this._settings.getBoolean('debug-mode'));
        this._logger.setMinLevel(this._settings.getString('log-level'));

        // React to debug mode changes at runtime without restarting.
        this._settings.connectSetting('debug-mode', v => this._logger.setDebugMode(v));
        this._settings.connectSetting('log-level',  v => this._logger.setMinLevel(v));

        this._logger.info('MacHypr', `Enabling MacHypr v${this.metadata.version}...`);

        // 3. Bootstrap ModuleManager and register all feature modules.
        this._moduleManager = new ModuleManager(this._settings, this._logger);
        this._registerModules();

        // 4. Enable modules after Shell startup is complete to avoid race conditions.
        if (Main.layoutManager._startingUp) {
            Main.layoutManager.connectObject(
                'startup-complete',
                () => this._onStartupComplete(),
                this
            );
        } else {
            this._onStartupComplete();
        }
    }

    /**
     * Called by GNOME Shell when the extension is deactivated.
     * Must synchronously tear down all resources, signals, and effects.
     */
    disable() {
        this._logger?.info('MacHypr', 'Disabling MacHypr...');

        // Disconnect startup listener if Shell was still starting when we disabled.
        Main.layoutManager.disconnectObject(this);

        // Disable and destroy all feature modules via ModuleManager.
        this._moduleManager?.disableAll();
        this._moduleManager?.destroyAll();
        this._moduleManager = null;

        // Destroy SettingsManager — disconnects all setting signal listeners.
        this._settings?.destroy();
        this._settings = null;

        // Logger is nulled last so all teardown messages above can still emit.
        this._logger?.info('MacHypr', 'MacHypr disabled cleanly.');
        this._logger = null;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Private
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Register all feature modules with the ModuleManager.
     * Modules are registered (and later enabled) in the order listed here.
     * Add new modules at the bottom of this list.
     *
     * Dependency order rationale:
     *   - MonitorModule first: provides geometry info used by Gaps, Borders, etc.
     *   - ServicesModule before DeveloperModule: provides system query helpers.
     *   - All other feature modules are independent.
     *
     * @private
     */
    _registerModules() {
        // Infrastructure modules
        this._moduleManager.register(new MonitorModule(this._settings, this._logger));

        // Feature modules (registered in roadmap order: v0.2 → v0.9)
        this._moduleManager.register(new GapsModule(this._settings, this._logger));
        this._moduleManager.register(new BordersModule(this._settings, this._logger));
        this._moduleManager.register(new ShadowsModule(this._settings, this._logger));
        this._moduleManager.register(new WallpaperModule(this._settings, this._logger));
        this._moduleManager.register(new AnimationModule(this._settings, this._logger));
        this._moduleManager.register(new WindowsModule(this._settings, this._logger));
        this._moduleManager.register(new ServicesModule(this._settings, this._logger));
        this._moduleManager.register(new DeveloperModule(this._settings, this._logger));
        this._moduleManager.register(new WorkspaceModule(this._settings, this._logger));

        this._logger.debug(
            'MacHypr',
            `Registered modules: [${this._moduleManager.getModuleNames().join(', ')}]`
        );
    }

    /**
     * Called after GNOME Shell startup is complete (or immediately if already started).
     * Activates all registered feature modules.
     * @private
     */
    _onStartupComplete() {
        this._logger.info('MacHypr', 'Shell startup complete. Activating modules...');
        this._moduleManager.enableAll();
    }
}
