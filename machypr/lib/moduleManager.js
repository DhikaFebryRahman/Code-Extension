/**
 * MacHypr — ModuleManager (lib/moduleManager.js)
 *
 * Responsibility:
 *   Manages the registration, ordered initialization, lifecycle orchestration,
 *   and fault-isolated teardown of every MacHypr feature module.
 *
 *   The ModuleManager is the single point of authority for module lifecycle.
 *   extension.js delegates 100% of feature module management to it.
 *
 * Communication:
 *   - Instantiated once in extension.js with Logger and Settings.
 *   - Feature modules are registered via register() before enableAll() is called.
 *   - ModuleManager calls module.enable() and module.disable() in registration order
 *     (reverse order for disable).
 *   - Any module error is caught, logged, and does NOT propagate to other modules.
 *
 * Design decisions:
 *   - Modules are stored in a simple ordered Array. This provides deterministic
 *     initialization and reverse-order teardown without complex dependency graphs.
 *   - Fault isolation uses try/catch around each module lifecycle call so a single
 *     broken module never crashes GNOME Shell or prevents other features from running.
 *   - The ModuleManager itself holds no GObject signals or actors. It is a pure
 *     orchestration layer with no cleanup requirements beyond nulling its arrays.
 *   - Registration happens during construction time (before enable), allowing future
 *     conditional registration based on Wayland capability, GNOME version checks, etc.
 *
 * Limitations:
 *   - Modules are enabled in strict registration order. If Module B depends on state
 *     set by Module A, register Module A first. There is no automatic dependency
 *     resolution — explicit ordering is preferred for clarity.
 *   - Modules cannot be hot-swapped at runtime. Re-enabling a module requires going
 *     through the full disable → destroy → recreate → enable cycle via extension reload.
 *
 * @module moduleManager
 */


/**
 * Orchestrates the lifecycle of all MacHypr feature modules.
 *
 * Usage (from extension.js):
 *   this._moduleManager = new ModuleManager(settings, logger);
 *   this._moduleManager.register(new GapsModule(settings, logger));
 *   this._moduleManager.register(new BordersModule(settings, logger));
 *   // ... register all modules ...
 *   this._moduleManager.enableAll();
 *
 *   // On disable:
 *   this._moduleManager.disableAll();
 *   this._moduleManager.destroyAll();
 */
export class ModuleManager {
    /**
     * @param {import('./settings.js').SettingsManager} settings
     * @param {import('./logger.js').Logger}            logger
     */
    constructor(settings, logger) {
        /** @type {import('./settings.js').SettingsManager} */
        this._settings = settings;

        /** @type {import('./logger.js').Logger} */
        this._logger = logger;

        /**
         * Ordered list of registered feature modules.
         * Modules are enabled in registration order and disabled in reverse order.
         * @type {import('./baseModule.js').BaseModule[]}
         */
        this._modules = [];

        /**
         * Whether enableAll() has been called and not yet followed by disableAll().
         * Prevents double-enable scenarios.
         * @type {boolean}
         */
        this._enabled = false;

        this._logger.debug('ModuleManager', 'Initialized.');
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Registration
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Register a feature module with the manager.
     * Must be called before enableAll().
     * Modules are enabled in the order they are registered.
     *
     * @param {import('./baseModule.js').BaseModule} module - A BaseModule subclass instance.
     * @throws {Error} If called after enableAll() (programming error).
     */
    register(module) {
        if (this._enabled) {
            this._logger.error(
                'ModuleManager',
                `Cannot register module '${module.name}' after enableAll() has been called.`
            );
            return;
        }

        if (!module || typeof module.enable !== 'function') {
            this._logger.error(
                'ModuleManager',
                'Attempted to register an invalid module (missing enable method).',
                module
            );
            return;
        }

        this._modules.push(module);
        this._logger.debug('ModuleManager', `Registered module: ${module.name}`);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Lifecycle Orchestration
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Enable all registered modules in registration order.
     * Each module is enabled inside a try/catch error boundary.
     * If a module fails to enable, an error is logged and the next module is started.
     *
     * This is called once from extension.js enable() after startup is complete.
     */
    enableAll() {
        if (this._enabled) {
            this._logger.warn('ModuleManager', 'enableAll() called while already enabled. Ignoring.');
            return;
        }

        this._logger.info('ModuleManager', `Enabling ${this._modules.length} module(s)...`);

        for (const module of this._modules) {
            this._safeEnable(module);
        }

        this._enabled = true;
        this._logger.info('ModuleManager', 'All modules processed.');
    }

    /**
     * Disable all registered modules in REVERSE registration order.
     * Reverse order ensures modules that depend on others are torn down first.
     * Each module is disabled inside a try/catch error boundary.
     *
     * This is called from extension.js disable().
     */
    disableAll() {
        if (!this._enabled) {
            this._logger.debug('ModuleManager', 'disableAll() called while not enabled. Ignoring.');
            return;
        }

        this._logger.info('ModuleManager', 'Disabling all modules (reverse order)...');

        // Reverse iteration — last registered is first disabled.
        for (let i = this._modules.length - 1; i >= 0; i--) {
            this._safeDisable(this._modules[i]);
        }

        this._enabled = false;
        this._logger.info('ModuleManager', 'All modules disabled.');
    }

    /**
     * Destroy all registered modules and release all internal references.
     * Must be called after disableAll() during extension cleanup.
     * After destroyAll(), this ModuleManager instance should not be reused.
     */
    destroyAll() {
        this._logger.info('ModuleManager', 'Destroying all modules...');

        for (let i = this._modules.length - 1; i >= 0; i--) {
            this._safeDestroy(this._modules[i]);
        }

        this._modules = [];
        this._settings = null;
        this._logger = null;

        // Note: logger is nulled last so destroy logs can still emit.
    }

    /**
     * Return a snapshot of all registered module names.
     * Useful for diagnostics and debug logging.
     * @returns {string[]}
     */
    getModuleNames() {
        return this._modules.map(m => m.name);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Fault-Isolated Lifecycle Wrappers
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Enable a single module with full error isolation.
     * @param {import('./baseModule.js').BaseModule} module
     * @private
     */
    _safeEnable(module) {
        try {
            this._logger.debug('ModuleManager', `Enabling: ${module.name}`);
            module.enable();
        } catch (e) {
            this._logger.error(
                'ModuleManager',
                `Module '${module.name}' threw an error during enable(). ` +
                'The extension will continue without this module.',
                e
            );
        }
    }

    /**
     * Disable a single module with full error isolation.
     * @param {import('./baseModule.js').BaseModule} module
     * @private
     */
    _safeDisable(module) {
        try {
            this._logger.debug('ModuleManager', `Disabling: ${module.name}`);
            module.disable();
        } catch (e) {
            this._logger.error(
                'ModuleManager',
                `Module '${module.name}' threw an error during disable(). ` +
                'Continuing teardown of remaining modules.',
                e
            );
        }
    }

    /**
     * Destroy a single module with full error isolation.
     * @param {import('./baseModule.js').BaseModule} module
     * @private
     */
    _safeDestroy(module) {
        try {
            this._logger.debug('ModuleManager', `Destroying: ${module.name}`);
            module.destroy();
        } catch (e) {
            this._logger.error(
                'ModuleManager',
                `Module '${module.name}' threw an error during destroy().`,
                e
            );
        }
    }
}
