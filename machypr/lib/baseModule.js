/**
 * MacHypr — BaseModule (lib/baseModule.js)
 *
 * Responsibility:
 *   Abstract base class that every MacHypr feature module must extend.
 *   Provides:
 *     1. Shared storage for Settings and Logger.
 *     2. Standardized lifecycle template: enable() → onEnable(), disable() → onDisable().
 *     3. Automatic GObject signal tracking and bulk disconnection on disable().
 *     4. Guard logic to prevent double-enable or double-disable bugs.
 *     5. Debug lifecycle logging for every module automatically.
 *
 * Communication:
 *   - Created and managed exclusively by ModuleManager.
 *   - Receives Settings and Logger via constructor injection.
 *   - Child modules subscribe to GObject/GSettings signals via this.connectSignal()
 *     and this.connectSetting() rather than calling raw GObject.connect() directly.
 *
 * Design decisions:
 *   - Uses the Template Method Pattern: the public lifecycle methods (enable/disable)
 *     contain invariant logic (guards, logging, cleanup), while child classes
 *     override the "hooks" (onEnable/onDisable/onDestroy) for their own logic.
 *   - Signal tracking uses a plain Array of { gobject, id } pairs for simplicity.
 *     This avoids GObject WeakRef complexity while remaining fast enough for the
 *     number of signals any single module needs.
 *   - onEnable/onDisable/onDestroy are intentionally NOT abstract (they default to
 *     no-ops) so that stub modules in v0.1 require zero method implementation.
 *
 * Limitations:
 *   - connectSignal() uses standard GObject.connect(), not connectObject(). This
 *     means tracked signals are disconnected on disable(), not on GObject finalize().
 *     If a gobject is destroyed before disable() is called, the stale handler is
 *     silently ignored during the disconnect pass (wrapped in try/catch).
 *   - Does NOT support reconnecting after disable(). Each module instance is
 *     enable → disable → destroy in sequence. A new instance is created for re-enable
 *     via ModuleManager.
 *
 * @module baseModule
 */


/**
 * Abstract base class for all MacHypr feature modules.
 *
 * Extending a module (example):
 *
 *   import { BaseModule } from './baseModule.js';
 *
 *   export class GapsModule extends BaseModule {
 *     get name() { return 'GapsModule'; }
 *
 *     onEnable() {
 *       this._gapSize = this.settings.getInt('gaps-size');
 *       this.connectSetting('gaps-size', (v) => this._onGapSizeChanged(v));
 *       this.connectSignal(global.display, 'window-created', this._onWindowCreated.bind(this));
 *     }
 *
 *     onDisable() {
 *       // Signals are auto-disconnected by BaseModule.disable().
 *       this._gapSize = null;
 *     }
 *   }
 */
export class BaseModule {
    /**
     * @param {import('./settings.js').SettingsManager} settings
     * @param {import('./logger.js').Logger}            logger
     */
    constructor(settings, logger) {
        /** @type {import('./settings.js').SettingsManager} */
        this.settings = settings;

        /** @type {import('./logger.js').Logger} */
        this.logger = logger;

        /**
         * Whether the module is currently in the enabled state.
         * Prevents double-enable / double-disable bugs.
         * @type {boolean}
         */
        this._enabled = false;

        /**
         * Tracked GObject signal connections established via connectSignal().
         * Each entry: { gobject: GObject.Object, id: number }
         * @type {Array<{gobject: import('gi://GObject').Object, id: number}>}
         */
        this._signals = [];

        /**
         * Tracked GSettings connection IDs established via connectSetting().
         * These are SettingsManager connection IDs (not raw Gio signal IDs).
         * @type {number[]}
         */
        this._settingConnections = [];
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Identity — subclasses SHOULD override this getter
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Human-readable module name used in log output.
     * Override in every subclass.
     * @returns {string}
     */
    get name() {
        return this.constructor.name;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Public Lifecycle — called by ModuleManager. Do NOT override these.
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Enable the module. Calls onEnable() on the child class.
     * Guards against double-enable.
     * Safe to call even if the module was never disabled.
     */
    enable() {
        if (this._enabled) {
            this.logger.warn(this.name, 'enable() called while already enabled. Ignoring.');
            return;
        }

        this.logger.debug(this.name, 'Enabling...');

        try {
            this.onEnable();
            this._enabled = true;
            this.logger.info(this.name, 'Enabled successfully.');
        } catch (e) {
            this.logger.error(this.name, 'Failed to enable module.', e);
            // Attempt cleanup of any partial setup
            try {
                this._disconnectAllSignals();
            } catch { /* ignore secondary cleanup errors */ }
        }
    }

    /**
     * Disable the module. Automatically disconnects all tracked signals,
     * then calls onDisable() on the child class.
     * Guards against double-disable.
     */
    disable() {
        if (!this._enabled) {
            this.logger.debug(this.name, 'disable() called while not enabled. Ignoring.');
            return;
        }

        this.logger.debug(this.name, 'Disabling...');

        // Always disconnect signals first — before any child cleanup logic —
        // to prevent handlers firing during teardown.
        this._disconnectAllSignals();

        try {
            this.onDisable();
        } catch (e) {
            this.logger.error(this.name, 'Error during onDisable(). Proceeding with cleanup.', e);
        }

        this._enabled = false;
        this.logger.info(this.name, 'Disabled successfully.');
    }

    /**
     * Destroy the module. Calls onDestroy(), then nullifies shared references.
     * Should only be called after disable().
     */
    destroy() {
        this.logger.debug(this.name, 'Destroying...');

        try {
            this.onDestroy();
        } catch (e) {
            this.logger.error(this.name, 'Error during onDestroy().', e);
        }

        // Null shared references to release memory.
        this.settings = null;
        this.logger = null;
        this._signals = null;
        this._settingConnections = null;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Lifecycle Hooks — override these in subclasses
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Called when the module is enabled. Implement feature activation here.
     * Connect signals via this.connectSignal() and this.connectSetting().
     * @abstract
     */
    onEnable() {
        // Default no-op. Stub modules rely on this default in v0.1.
    }

    /**
     * Called when the module is disabled. Implement feature deactivation here.
     * Do NOT disconnect signals manually — BaseModule handles this automatically.
     * Only null module-specific state (actors, effects, cached values).
     * @abstract
     */
    onDisable() {
        // Default no-op.
    }

    /**
     * Called once before the module instance is garbage collected.
     * Useful for one-time cleanup of external resources (e.g. temporary files,
     * persistent GObject registrations).
     * @abstract
     */
    onDestroy() {
        // Default no-op.
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Signal Helpers — use these instead of raw GObject.connect()
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Connect a GObject signal and automatically track it for cleanup.
     *
     * Example:
     *   this.connectSignal(global.display, 'window-created', this._onWindow.bind(this));
     *
     * @param {import('gi://GObject').Object} gobject    - The GObject emitting the signal.
     * @param {string}                         signalName - Signal name (e.g. 'window-created').
     * @param {Function}                       callback   - Handler function.
     * @returns {number}                                  - GObject signal connection ID.
     */
    connectSignal(gobject, signalName, callback) {
        if (!gobject || !gobject.connect) {
            this.logger.warn(this.name, `connectSignal: invalid gobject for signal '${signalName}'`);
            return 0;
        }

        const id = gobject.connect(signalName, callback);
        this._signals.push({ gobject, id });

        this.logger.debug(this.name, `Connected signal '${signalName}' id=${id}`);
        return id;
    }

    /**
     * Connect a GSettings key-change listener and automatically track it for cleanup.
     *
     * Example:
     *   this.connectSetting('gaps-size', (value) => this._applyGapSize(value));
     *
     * @param {string}   key      - GSettings key name.
     * @param {Function} callback - Called as callback(newValue) when key changes.
     * @returns {number}          - Connection ID (opaque; used internally for cleanup).
     */
    connectSetting(key, callback) {
        const id = this.settings.connectSetting(key, callback);
        this._settingConnections.push(id);

        this.logger.debug(this.name, `Connected setting '${key}' id=${id}`);
        return id;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Private Cleanup
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Disconnect all tracked GObject and GSettings signals.
     * Called automatically by disable() before onDisable().
     * @private
     */
    _disconnectAllSignals() {
        // Disconnect raw GObject signals
        for (const { gobject, id } of this._signals) {
            try {
                if (gobject && gobject.disconnect)
                    gobject.disconnect(id);
            } catch (e) {
                this.logger.warn(this.name, `Failed to disconnect signal id=${id}`, e);
            }
        }
        this._signals = [];

        // Disconnect GSettings listeners via SettingsManager
        if (this.settings) {
            for (const id of this._settingConnections) {
                try {
                    this.settings.disconnectSetting(id);
                } catch (e) {
                    this.logger.warn(this.name, `Failed to disconnect setting id=${id}`, e);
                }
            }
        }
        this._settingConnections = [];

        this.logger.debug(this.name, 'All signals disconnected.');
    }
}
