/**
 * MacHypr — Utilities Module (lib/utils.js)
 *
 * Responsibility:
 *   Pure, stateless utility functions used across the extension.
 *   This module has zero side effects and no GObject lifecycle of its own.
 *
 *   Categories:
 *     - Geometry & screen math (monitor bounds, rectangles)
 *     - Window classification helpers
 *     - Async/timing helpers (safe GLib timeouts)
 *     - Color parsing & validation
 *     - Environment detection (Wayland, GNOME version)
 *
 * Communication:
 *   - Imported directly wherever needed. Not injected via DI.
 *   - No circular dependencies. May import only from 'gi://' namespaces.
 *
 * Design decisions:
 *   - All functions are exported individually (no class wrapper) to allow
 *     tree-shaking in future bundled builds and to avoid unnecessary instances.
 *   - Functions that might fail in certain GNOME versions are wrapped in try/catch
 *     and return safe fallback values.
 *   - GLib.timeout_add is the ONLY timing mechanism used. Never use setInterval/
 *     setTimeout (these are not reliably available in the Shell process).
 *
 * Limitations:
 *   - Monitor geometry is based on Meta.Display reported values. Under Wayland,
 *     fractional scaling may affect pixel coordinates. Always use logical pixels.
 *   - Wayland detection is heuristic; it reads the WAYLAND_DISPLAY env variable
 *     since Meta.is_wayland_compositor() is not publicly exposed in all builds.
 *
 * @module utils
 */

import GLib from 'gi://GLib';
import Meta from 'gi://Meta';


// ─────────────────────────────────────────────────────────────────────────────
// Geometry & Monitor Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Get the bounding rectangle of a monitor by its index.
 * Returns a plain object { x, y, width, height } in logical pixels.
 *
 * Wayland note: Under Wayland, Meta reports logical pixel coordinates already
 * scaled by the monitor's scale factor. Do not apply additional scaling.
 *
 * @param {number} monitorIndex - Zero-based monitor index from Meta.Display.
 * @returns {{ x: number, y: number, width: number, height: number } | null}
 */
export function getMonitorGeometry(monitorIndex) {
    try {
        const geometry = global.display.get_monitor_geometry(monitorIndex);
        return {
            x:      geometry.x,
            y:      geometry.y,
            width:  geometry.width,
            height: geometry.height,
        };
    } catch {
        return null;
    }
}

/**
 * Get the geometry of the primary monitor.
 * @returns {{ x: number, y: number, width: number, height: number } | null}
 */
export function getPrimaryMonitorGeometry() {
    const idx = global.display.get_primary_monitor();
    return getMonitorGeometry(idx);
}

/**
 * Get the total number of connected monitors.
 * @returns {number}
 */
export function getMonitorCount() {
    return global.display.get_n_monitors();
}

/**
 * Clamp a numeric value between min and max (inclusive).
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

/**
 * Check whether two rectangles overlap.
 * @param {{ x: number, y: number, width: number, height: number }} a
 * @param {{ x: number, y: number, width: number, height: number }} b
 * @returns {boolean}
 */
export function rectanglesOverlap(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}


// ─────────────────────────────────────────────────────────────────────────────
// Window Classification Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Check whether a Meta.Window is a normal application window.
 * Filters out docks, panels, dialogs, and other special window types.
 *
 * @param {Meta.Window} window
 * @returns {boolean}
 */
export function isNormalWindow(window) {
    if (!window) return false;
    return window.get_window_type() === Meta.WindowType.NORMAL;
}

/**
 * Check whether a Meta.Window is currently maximized
 * (horizontally, vertically, or both).
 *
 * @param {Meta.Window} window
 * @returns {boolean}
 */
export function isMaximized(window) {
    if (!window) return false;
    const flags = window.get_maximized();
    return (flags & Meta.MaximizeFlags.BOTH) !== 0;
}

/**
 * Check whether a window is fullscreened.
 * @param {Meta.Window} window
 * @returns {boolean}
 */
export function isFullscreen(window) {
    if (!window) return false;
    return window.is_fullscreen();
}

/**
 * Check whether a window is minimized.
 * @param {Meta.Window} window
 * @returns {boolean}
 */
export function isMinimized(window) {
    if (!window) return false;
    return window.is_hidden();
}

/**
 * Get all normal application windows on the active workspace.
 * Excludes minimized, panel, and desktop windows.
 *
 * @returns {Meta.Window[]}
 */
export function getActiveWorkspaceWindows() {
    const workspace = global.workspace_manager.get_active_workspace();
    if (!workspace) return [];

    return workspace.list_windows().filter(w =>
        isNormalWindow(w) && !isMinimized(w)
    );
}


// ─────────────────────────────────────────────────────────────────────────────
// Async / Timing Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Schedule a function to run once after a delay using GLib's main loop.
 * This is the only safe way to defer work in a GNOME Shell extension.
 * setInterval / setTimeout are NOT available in the compositor process.
 *
 * @param {Function} callback     - Function to call after the delay.
 * @param {number}   [delayMs=0]  - Delay in milliseconds. 0 = next idle cycle.
 * @returns {number}              - GLib source ID, pass to clearTimeout() to cancel.
 */
export function scheduleOnce(callback, delayMs = 0) {
    return GLib.timeout_add(GLib.PRIORITY_DEFAULT, delayMs, () => {
        try {
            callback();
        } catch (e) {
            logError(e, '[MacHypr] scheduleOnce callback error');
        }
        // Return GLib.SOURCE_REMOVE (false) to prevent repeat execution.
        return GLib.SOURCE_REMOVE;
    });
}

/**
 * Cancel a previously scheduled GLib timeout by its source ID.
 * Safe to call even if the source has already fired.
 *
 * @param {number|null} sourceId - ID returned from scheduleOnce() or GLib.timeout_add().
 */
export function cancelScheduled(sourceId) {
    if (sourceId !== null && sourceId !== undefined) {
        try {
            GLib.source_remove(sourceId);
        } catch {
            // Source may have already fired; this is expected and safe to ignore.
        }
    }
}


// ─────────────────────────────────────────────────────────────────────────────
// Color Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Validate that a string is a plausible CSS color value.
 * Accepts hex (#RGB, #RRGGBB, #RRGGBBAA) and rgba(r,g,b,a) formats.
 *
 * This is intentionally lenient — full CSS color parsing is handled by
 * Clutter/Cogl at render time. This check only prevents obviously invalid
 * values from being stored in GSettings.
 *
 * @param {string} value
 * @returns {boolean}
 */
export function isValidColor(value) {
    if (!value || typeof value !== 'string') return false;
    return (
        /^#([0-9A-Fa-f]{3,4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/.test(value) ||
        /^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+(\s*,\s*[\d.]+)?\s*\)$/.test(value)
    );
}


// ─────────────────────────────────────────────────────────────────────────────
// Environment Detection
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Check whether the compositor is running under Wayland.
 * Uses Meta's is_wayland_compositor() API (available in Meta 48+).
 *
 * Note: Returns true on XWayland sessions where native apps still use Wayland.
 * There is no reliable way to differentiate "full Wayland" vs "XWayland" at
 * the compositor level.
 *
 * @returns {boolean}
 */
export function isWayland() {
    try {
        return Meta.is_wayland_compositor();
    } catch {
        // Fallback: check environment variable if Meta API is unavailable.
        return !!GLib.getenv('WAYLAND_DISPLAY');
    }
}

/**
 * Get the current GNOME Shell version as a numeric tuple [major, minor].
 * Returns [0, 0] if the version cannot be determined.
 *
 * @returns {[number, number]}
 */
export function getShellVersion() {
    try {
        // imports.misc.config is available in the Shell process.
        // We use dynamic import to avoid hard dependency.
        const config = imports.misc.config; // eslint-disable-line
        const parts = (config.PACKAGE_VERSION ?? '0.0').split('.').map(Number);
        return [parts[0] ?? 0, parts[1] ?? 0];
    } catch {
        return [0, 0];
    }
}
