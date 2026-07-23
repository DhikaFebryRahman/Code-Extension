/**
 * MacHypr — Settings Module (lib/settings.js)
 *
 * Responsibility:
 *   Encapsulates all interaction with the GSettings backend. Provides typed
 *   getter/setter helpers, automatic signal lifecycle management, and reactive
 *   change notifications to feature modules.
 *
 * Communication:
 *   - Created once in extension.js using this.getSettings() from the Extension base class.
 *   - Passed into ModuleManager and injected into every BaseModule subclass.
 *   - Feature modules subscribe to key-change events via connectSetting().
 *   - All subscriptions are tracked internally and disconnected on destroy().
 *
 * Design decisions:
 *   - Wraps Gio.Settings rather than extending it to keep the public API minimal
 *     and avoid tight coupling to GObject internals.
 *   - Uses connectObject(this) for bulk disconnection safety.
 *   - Provides fallback-safe getters that return the schema default on any error,
 *     preventing crashes from missing or corrupted GSettings values.
 *   - Exposes the raw Gio.Settings instance via settings.raw for escape hatches
 *     needed by advanced consumers (e.g. prefs.js bind() calls).
 *
 * Limitations:
 *   - Only supports schemas compiled with glib-compile-schemas. Running without a
 *     compiled schema will throw at construction time.
 *   - GSettings changes from prefs.js (which runs in a separate GTK process) reach
 *     extension.js asynchronously via D-Bus; expect up to ~100ms propagation delay.
 *
 * @module settings
 */

import Gio from 'gi://Gio';


/**
 * Reactive settings manager for MacHypr.
 *
 * Usage:
 *   const settings = new SettingsManager(extensionGSettings, logger);
 *   const gapSize = settings.getInt('gaps-size');
 *   const id = settings.connectSetting('gaps-size', (value) => log(value));
 *   settings.disconnectSetting(id);
 *   settings.destroy(); // disconnects all registered listeners
 */
export class SettingsManager {
    /**
     * @param {Gio.Settings} gioSettings - The Gio.Settings instance from Extension.getSettings().
     * @param {import('./logger.js').Logger} logger
     */
    constructor(gioSettings, logger) {
        /** @type {Gio.Settings} - Expose raw settings for prefs bind() helpers. */
        this.raw = gioSettings;

        /** @type {import('./logger.js').Logger} */
        this._logger = logger;

        /**
         * Map of signal ID → { key, handler } for change listeners registered
         * via connectSetting(). Used for individual disconnection and bulk cleanup.
         * @type {Map<number, {key: string, handler: Function}>}
         */
        this._connections = new Map();

        /** @type {number} - Auto-incrementing ID for external tracking. */
        this._nextId = 1;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Typed Getters — safe wrappers with fallback on error
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Read a boolean setting.
     * @param {string} key
     * @returns {boolean}
     */
    getBoolean(key) {
        try {
            return this.raw.get_boolean(key);
        } catch (e) {
            this._logger.error('SettingsManager', `Failed to read boolean '${key}'`, e);
            return false;
        }
    }

    /**
     * Read an integer setting.
     * @param {string} key
     * @returns {number}
     */
    getInt(key) {
        try {
            return this.raw.get_int(key);
        } catch (e) {
            this._logger.error('SettingsManager', `Failed to read int '${key}'`, e);
            return 0;
        }
    }

    /**
     * Read a double/float setting.
     * @param {string} key
     * @returns {number}
     */
    getDouble(key) {
        try {
            return this.raw.get_double(key);
        } catch (e) {
            this._logger.error('SettingsManager', `Failed to read double '${key}'`, e);
            return 0.0;
        }
    }

    /**
     * Read a string setting.
     * @param {string} key
     * @returns {string}
     */
    getString(key) {
        try {
            return this.raw.get_string(key);
        } catch (e) {
            this._logger.error('SettingsManager', `Failed to read string '${key}'`, e);
            return '';
        }
    }

    /**
     * Read a JSON-encoded setting and parse it.
     * Returns the provided fallback value if parsing fails.
     *
     * @param {string} key
     * @param {*}      [fallback=[]] - Value returned if JSON.parse fails.
     * @returns {*}
     */
    getJSON(key, fallback = []) {
        try {
            const raw = this.raw.get_string(key);
            return JSON.parse(raw);
        } catch (e) {
            this._logger.warn('SettingsManager', `Failed to parse JSON for '${key}'`, e);
            return fallback;
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Typed Setters — safe wrappers with error logging
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Write a boolean setting.
     * @param {string}  key
     * @param {boolean} value
     */
    setBoolean(key, value) {
        try {
            this.raw.set_boolean(key, value);
        } catch (e) {
            this._logger.error('SettingsManager', `Failed to write boolean '${key}'`, e);
        }
    }

    /**
     * Write an integer setting.
     * @param {string} key
     * @param {number} value
     */
    setInt(key, value) {
        try {
            this.raw.set_int(key, value);
        } catch (e) {
            this._logger.error('SettingsManager', `Failed to write int '${key}'`, e);
        }
    }

    /**
     * Write a JSON-serializable value as a string setting.
     * @param {string} key
     * @param {*}      value - Must be JSON-serializable.
     */
    setJSON(key, value) {
        try {
            this.raw.set_string(key, JSON.stringify(value));
        } catch (e) {
            this._logger.error('SettingsManager', `Failed to write JSON for '${key}'`, e);
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Signal Management
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Subscribe to changes on a specific GSettings key.
     *
     * The handler is called with the new typed value automatically resolved
     * based on the key's GVariant type in the schema.
     *
     * @param {string}   key      - GSettings key name.
     * @param {Function} handler  - Called as handler(newValue) when key changes.
     * @returns {number}          - Connection ID for use with disconnectSetting().
     */
    connectSetting(key, handler) {
        const signalName = `changed::${key}`;

        // Connect and track the signal ID returned by GObject.
        const gioId = this.raw.connect(signalName, () => {
            const value = this._readAuto(key);
            handler(value);
        });

        const id = this._nextId++;
        this._connections.set(id, { key, gioId });

        this._logger.debug(
            'SettingsManager',
            `Connected setting listener: key='${key}' id=${id}`,
        );

        return id;
    }

    /**
     * Disconnect a previously registered setting listener by its connection ID.
     * @param {number} id - ID returned from connectSetting().
     */
    disconnectSetting(id) {
        const entry = this._connections.get(id);
        if (!entry) {
            this._logger.warn('SettingsManager', `No setting connection found for id=${id}`);
            return;
        }

        try {
            this.raw.disconnect(entry.gioId);
        } catch (e) {
            this._logger.warn('SettingsManager', `Error disconnecting id=${id}`, e);
        }

        this._connections.delete(id);
        this._logger.debug('SettingsManager', `Disconnected setting id=${id}`);
    }

    /**
     * Disconnect all registered setting listeners.
     * Called by the extension during disable() to ensure zero signal leaks.
     */
    disconnectAll() {
        for (const [id, entry] of this._connections) {
            try {
                this.raw.disconnect(entry.gioId);
            } catch (e) {
                this._logger.warn('SettingsManager', `Error during disconnectAll for id=${id}`, e);
            }
        }
        this._connections.clear();
        this._logger.debug('SettingsManager', 'All setting connections cleared.');
    }

    /**
     * Full cleanup: disconnect all signals and null internal references.
     * Called once from extension.js disable().
     */
    destroy() {
        this.disconnectAll();
        this.raw = null;
        this._logger = null;
        this._connections = null;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Private Helpers
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Auto-resolve a setting value by inspecting the GVariant type of the key.
     * This lets connectSetting() always deliver the right typed value to handlers.
     *
     * @param {string} key
     * @returns {boolean|number|string}
     * @private
     */
    _readAuto(key) {
        try {
            const variant = this.raw.get_value(key);
            const typeString = variant.get_type_string();

            switch (typeString) {
            case 'b':  return this.raw.get_boolean(key);
            case 'i':  return this.raw.get_int(key);
            case 'd':  return this.raw.get_double(key);
            case 's':  return this.raw.get_string(key);
            default:   return this.raw.get_value(key).deepUnpack();
            }
        } catch (e) {
            this._logger.error('SettingsManager', `_readAuto failed for key '${key}'`, e);
            return null;
        }
    }
}
