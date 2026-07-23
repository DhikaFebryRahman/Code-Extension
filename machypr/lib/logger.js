/**
 * MacHypr — Logger Module (lib/logger.js)
 *
 * Responsibility:
 *   Provides a structured, zero-overhead logging subsystem for the entire
 *   MacHypr extension. All modules use this logger instead of bare console.log()
 *   or log() calls so that diagnostic output is:
 *     1. Uniformly formatted with a [MacHypr] prefix.
 *     2. Severity-filtered at runtime via GSettings (no restart required).
 *     3. Completely eliminated in production when debug mode is off.
 *
 * Communication:
 *   - Created once in extension.js and passed to ModuleManager.
 *   - ModuleManager injects it into every BaseModule subclass.
 *   - Logger reads its enabled state from the Settings wrapper.
 *
 * Design decisions:
 *   - Uses GLib.log_structured() for structured output compatible with journald.
 *   - Severity levels mirror standard syslog/console conventions.
 *   - Short-circuit evaluation ensures zero string concatenation cost when
 *     a severity level is below the configured threshold.
 *   - Logger intentionally has NO dependency on GObject or signals to remain
 *     a pure utility class with trivial construction and destruction.
 *
 * Limitations:
 *   - Structured log fields (GNOME_SHELL_EXTENSION_*) are only indexed by
 *     journald when running under systemd. Other journal backends may ignore them.
 *   - Log output cannot be written to a file directly; redirect via journalctl.
 *
 * @module logger
 */

import GLib from 'gi://GLib';


/** Severity level constants ordered from most to least verbose. */
export const LogLevel = Object.freeze({
    DEBUG: 0,
    INFO:  1,
    WARN:  2,
    ERROR: 3,
});

/** Map string setting values from GSettings to numeric severity constants. */
const LOG_LEVEL_MAP = {
    'DEBUG': LogLevel.DEBUG,
    'INFO':  LogLevel.INFO,
    'WARN':  LogLevel.WARN,
    'ERROR': LogLevel.ERROR,
};

/** Extension name prefix used in every log entry. */
const PREFIX = '[MacHypr]';


/**
 * Structured logger for the MacHypr extension.
 *
 * Usage:
 *   const logger = new Logger({ debugMode: true, minLevel: LogLevel.DEBUG });
 *   logger.debug('GapsModule', 'Window resized', { windowId: 42 });
 *   logger.info('WallpaperModule', 'Blur effect applied');
 *   logger.warn('BordersModule', 'Unsupported compositor');
 *   logger.error('ModuleManager', 'Failed to enable module', error);
 */
export class Logger {
    /**
     * @param {object} options
     * @param {boolean} [options.debugMode=false]  - Whether DEBUG messages are emitted.
     * @param {number}  [options.minLevel=LogLevel.INFO] - Minimum severity to emit.
     */
    constructor({ debugMode = false, minLevel = LogLevel.INFO } = {}) {
        /** @type {boolean} */
        this._debugMode = debugMode;

        /** @type {number} */
        this._minLevel = minLevel;
    }

    /**
     * Update debug mode at runtime (called when GSettings 'debug-mode' changes).
     * @param {boolean} enabled
     */
    setDebugMode(enabled) {
        this._debugMode = enabled;
    }

    /**
     * Update minimum log level at runtime (called when GSettings 'log-level' changes).
     * @param {string} levelString - One of 'DEBUG', 'INFO', 'WARN', 'ERROR'.
     */
    setMinLevel(levelString) {
        const level = LOG_LEVEL_MAP[levelString];
        if (level !== undefined)
            this._minLevel = level;
    }

    /**
     * Emit a DEBUG-severity message.
     * No-op if debug mode is off or minLevel > DEBUG.
     *
     * @param {string} module - The calling module name (e.g. 'GapsModule').
     * @param {string} message - Human-readable message.
     * @param {*}      [data]  - Optional additional context (stringified).
     */
    debug(module, message, data) {
        if (!this._debugMode || this._minLevel > LogLevel.DEBUG)
            return;
        this._emit('DEBUG', module, message, data);
    }

    /**
     * Emit an INFO-severity message.
     * @param {string} module
     * @param {string} message
     * @param {*}      [data]
     */
    info(module, message, data) {
        if (this._minLevel > LogLevel.INFO)
            return;
        this._emit('INFO', module, message, data);
    }

    /**
     * Emit a WARN-severity message.
     * @param {string} module
     * @param {string} message
     * @param {*}      [data]
     */
    warn(module, message, data) {
        if (this._minLevel > LogLevel.WARN)
            return;
        this._emit('WARN', module, message, data);
    }

    /**
     * Emit an ERROR-severity message.
     * Errors are always emitted regardless of debug mode.
     *
     * @param {string} module
     * @param {string} message
     * @param {Error|*} [error] - The error object or additional context.
     */
    error(module, message, error) {
        // Errors are never suppressed — always emit.
        const extra = error instanceof Error
            ? `${error.message}\n${error.stack ?? ''}`
            : error;
        this._emit('ERROR', module, message, extra);
    }

    /**
     * Internal emit — formats and writes the log entry via GLib.
     *
     * @param {string} severity
     * @param {string} module
     * @param {string} message
     * @param {*}      [data]
     * @private
     */
    _emit(severity, module, message, data) {
        // Build human-readable string.
        let line = `${PREFIX} [${severity}] [${module}] ${message}`;
        if (data !== undefined && data !== null) {
            try {
                line += ` — ${JSON.stringify(data)}`;
            } catch {
                line += ` — [unstringifiable data]`;
            }
        }

        // Route to GLib structured logging.
        // GLib.log_structured is the recommended way to emit structured log
        // records under GNOME Shell — they are picked up by journald correctly.
        const glibLevel = severity === 'ERROR' || severity === 'WARN'
            ? GLib.LogLevelFlags.LEVEL_WARNING
            : GLib.LogLevelFlags.LEVEL_MESSAGE;

        GLib.log_structured('MacHypr', glibLevel, {
            MESSAGE: line,
            GNOME_SHELL_EXTENSION_UUID: 'machypr@machypr.org',
        });
    }
}
