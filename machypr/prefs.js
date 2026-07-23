/**
 * MacHypr — Preferences Window (prefs.js)
 *
 * Responsibility:
 *   Provides a modern LibAdwaita preferences window for configuring all MacHypr
 *   settings from the GNOME Extensions application.
 *
 * Architecture:
 *   This file runs in a SEPARATE GTK4 process managed by gnome-extensions-prefs.
 *   It does NOT share memory or module state with extension.js. All communication
 *   with the live extension happens exclusively via GSettings changes.
 *
 * Design decisions:
 *   - Subclasses ExtensionPreferences (GNOME 45+ recommended pattern).
 *   - Uses Adw.PreferencesPage + Adw.PreferencesGroup for native GNOME HIG compliance.
 *   - Leverages Gio.Settings.bind() for zero-boilerplate two-way preference binding.
 *   - The About page is constructed dynamically from metadata.json fields via
 *     this.metadata to avoid duplicating version/url information.
 *   - In v0.1, most preference rows are disabled (insensitive) to clearly communicate
 *     which features are not yet implemented, without hiding them from the UI.
 *
 * Limitations:
 *   - Cannot interact with GNOME Shell actors, Mutter, or any compositor API.
 *   - Changes propagate to extension.js asynchronously via D-Bus GSettings notifications.
 *   - LibAdwaita widgets require GNOME 46+ for some newer Adw widgets. We use a
 *     conservative subset compatible with GNOME 48.
 *
 * @module prefs
 */

import Adw  from 'gi://Adw';
import Gtk  from 'gi://Gtk';
import Gio  from 'gi://Gio';
import GLib from 'gi://GLib';

import { ExtensionPreferences } from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';


export default class MacHyprPreferences extends ExtensionPreferences {
    /**
     * Called by GNOME Extensions app to build the preferences window.
     * @param {Adw.PreferencesWindow} window
     */
    fillPreferencesWindow(window) {
        const settings = this.getSettings();

        window.set_title('MacHypr Preferences');
        window.set_default_size(720, 600);
        window.set_search_enabled(true);

        // Build and add each preference page.
        window.add(this._buildGeneralPage(settings));
        window.add(this._buildGapsPage(settings));
        window.add(this._buildBordersPage(settings));
        window.add(this._buildWallpaperPage(settings));
        window.add(this._buildAnimationsPage(settings));
        window.add(this._buildDeveloperPage(settings));
        window.add(this._buildAboutPage());
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Page Builders
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * General / Global Settings page.
     * @param {Gio.Settings} settings
     * @returns {Adw.PreferencesPage}
     * @private
     */
    _buildGeneralPage(settings) {
        const page = new Adw.PreferencesPage({
            name:  'general',
            title: 'General',
            icon_name: 'preferences-system-symbolic',
        });

        // ── Diagnostics group ──────────────────────────────────────────────
        const diagGroup = new Adw.PreferencesGroup({
            title:       'Diagnostics',
            description: 'Control logging verbosity. Enable debug mode only when troubleshooting.',
        });

        const debugRow = new Adw.SwitchRow({
            title:    'Debug Mode',
            subtitle: 'Emit verbose DEBUG logs to journalctl. Disable in production.',
        });
        settings.bind('debug-mode', debugRow, 'active', Gio.SettingsBindFlags.DEFAULT);
        diagGroup.add(debugRow);

        const logLevelRow = new Adw.ComboRow({
            title:    'Log Level',
            subtitle: 'Minimum severity of messages written to journalctl.',
            model:    Gtk.StringList.new(['DEBUG', 'INFO', 'WARN', 'ERROR']),
        });
        // Bind log-level string to ComboRow selected index.
        this._bindComboRow(logLevelRow, settings, 'log-level', ['DEBUG', 'INFO', 'WARN', 'ERROR']);
        diagGroup.add(logLevelRow);

        page.add(diagGroup);
        return page;
    }

    /**
     * Outer Gaps page (v0.2).
     * @param {Gio.Settings} settings
     * @returns {Adw.PreferencesPage}
     * @private
     */
    _buildGapsPage(settings) {
        const page = new Adw.PreferencesPage({
            name:  'gaps',
            title: 'Gaps',
            icon_name: 'view-fullscreen-symbolic',
        });

        const group = new Adw.PreferencesGroup({
            title:       'Outer Window Gaps',
            description: 'Leave configurable space around maximized windows. (Planned: v0.2)',
        });

        const enableRow = new Adw.SwitchRow({
            title:     'Enable Outer Gaps',
            subtitle:  'Shrink maximized windows to leave space around monitor edges.',
            sensitive: false,
        });
        settings.bind('gaps-enabled', enableRow, 'active', Gio.SettingsBindFlags.DEFAULT);
        group.add(enableRow);

        const sizeRow = new Adw.SpinRow({
            title:     'Gap Size',
            subtitle:  'Size of the gap around all edges (px). Overridden by per-edge settings.',
            sensitive: false,
            adjustment: new Gtk.Adjustment({
                lower: 0, upper: 64, step_increment: 4, value: 8,
            }),
        });
        settings.bind('gaps-size', sizeRow, 'value', Gio.SettingsBindFlags.DEFAULT);
        group.add(sizeRow);

        page.add(group);

        page.add(this._buildComingSoonGroup('Outer Gaps', '0.2', [
            'Per-edge gap overrides (top, bottom, left, right)',
            'Multi-monitor support',
            'Ignore gaps for floating windows',
        ]));

        return page;
    }

    /**
     * Window Borders page (v0.3).
     * @param {Gio.Settings} settings
     * @returns {Adw.PreferencesPage}
     * @private
     */
    _buildBordersPage(settings) {
        const page = new Adw.PreferencesPage({
            name:  'borders',
            title: 'Borders',
            icon_name: 'window-symbolic',
        });

        const group = new Adw.PreferencesGroup({
            title:       'Window Borders',
            description: 'Custom borders for active and inactive windows. (Planned: v0.3)',
        });

        const enableRow = new Adw.SwitchRow({
            title:     'Enable Window Borders',
            subtitle:  'Renders styled borders around window frames.',
            sensitive: false,
        });
        settings.bind('borders-enabled', enableRow, 'active', Gio.SettingsBindFlags.DEFAULT);
        group.add(enableRow);

        page.add(group);

        page.add(this._buildComingSoonGroup('Window Borders', '0.3', [
            'Active window border color',
            'Inactive window border color',
            'Border width and corner radius',
            'Animated border glow effect',
        ]));

        return page;
    }

    /**
     * Wallpaper Blur page (v0.5).
     * @param {Gio.Settings} settings
     * @returns {Adw.PreferencesPage}
     * @private
     */
    _buildWallpaperPage(settings) {
        const page = new Adw.PreferencesPage({
            name:  'wallpaper',
            title: 'Wallpaper',
            icon_name: 'preferences-desktop-wallpaper-symbolic',
        });

        const group = new Adw.PreferencesGroup({
            title:       'Dynamic Wallpaper Blur',
            description: 'Blurs the desktop wallpaper when application windows are visible. (Planned: v0.5)',
        });

        const enableRow = new Adw.SwitchRow({
            title:     'Enable Dynamic Blur',
            subtitle:  'Activates blur when windows are open; clears on empty desktop.',
            sensitive: false,
        });
        settings.bind('wallpaper-blur-enabled', enableRow, 'active', Gio.SettingsBindFlags.DEFAULT);
        group.add(enableRow);

        page.add(group);

        page.add(this._buildComingSoonGroup('Wallpaper Blur', '0.5', [
            'Configurable blur radius',
            'Wallpaper dim level',
            'Overview blur',
        ]));

        return page;
    }

    /**
     * Animations page (v0.6).
     * @param {Gio.Settings} settings
     * @returns {Adw.PreferencesPage}
     * @private
     */
    _buildAnimationsPage(settings) {
        const page = new Adw.PreferencesPage({
            name:  'animations',
            title: 'Animations',
            icon_name: 'media-playback-start-symbolic',
        });

        const group = new Adw.PreferencesGroup({
            title:       'Window Animations',
            description: 'Custom open/close/minimize animations. (Planned: v0.6)',
        });

        const enableRow = new Adw.SwitchRow({
            title:     'Enable Custom Animations',
            subtitle:  'Override GNOME Shell default window transitions.',
            sensitive: false,
        });
        settings.bind('animations-enabled', enableRow, 'active', Gio.SettingsBindFlags.DEFAULT);
        group.add(enableRow);

        page.add(group);

        page.add(this._buildComingSoonGroup('Animations', '0.6', [
            'Animation style: fade, scale, slide, zoom, macOS, Hyprland',
            'Animation speed multiplier',
            'Per-window animation overrides',
        ]));

        return page;
    }

    /**
     * Developer Dashboard page (v0.8).
     * @param {Gio.Settings} settings
     * @returns {Adw.PreferencesPage}
     * @private
     */
    _buildDeveloperPage(settings) {
        const page = new Adw.PreferencesPage({
            name:  'developer',
            title: 'Developer',
            icon_name: 'utilities-terminal-symbolic',
        });

        const group = new Adw.PreferencesGroup({
            title:       'Developer Dashboard',
            description: 'Top bar widget displaying system metrics and service status. (Planned: v0.8)',
        });

        const enableRow = new Adw.SwitchRow({
            title:     'Enable Developer Dashboard',
            subtitle:  'Shows CPU, RAM, Docker, Git, VPN, and service status in the top bar.',
            sensitive: false,
        });
        settings.bind('developer-enabled', enableRow, 'active', Gio.SettingsBindFlags.DEFAULT);
        group.add(enableRow);

        page.add(group);

        page.add(this._buildComingSoonGroup('Developer Dashboard', '0.8', [
            'CPU, RAM, Disk, GPU usage',
            'Docker container count',
            'PostgreSQL / MySQL / Node status',
            'Git branch & changes',
            'VPN status',
            'Service controls (Start / Stop / Restart)',
        ]));

        return page;
    }

    /**
     * About page — dynamically built from extension metadata.
     * @returns {Adw.PreferencesPage}
     * @private
     */
    _buildAboutPage() {
        const page = new Adw.PreferencesPage({
            name:  'about',
            title: 'About',
            icon_name: 'help-about-symbolic',
        });

        const group = new Adw.PreferencesGroup();

        // Extension name & version row
        const versionRow = new Adw.ActionRow({
            title:    this.metadata.name,
            subtitle: `Version ${this.metadata.version}`,
        });
        versionRow.add_suffix(new Gtk.Image({ icon_name: 'go-next-symbolic' }));
        group.add(versionRow);

        // Homepage link row
        if (this.metadata.url) {
            const homeRow = new Adw.ActionRow({
                title:      'Homepage',
                subtitle:   this.metadata.url,
                activatable: true,
            });
            homeRow.connect('activated', () => {
                Gio.app_info_launch_default_for_uri(this.metadata.url, null);
            });
            homeRow.add_suffix(new Gtk.Image({ icon_name: 'go-next-symbolic' }));
            group.add(homeRow);
        }

        // License row
        const licenseRow = new Adw.ActionRow({
            title:    'License',
            subtitle: 'GNU General Public License v3.0',
        });
        group.add(licenseRow);

        // GNOME Shell compatibility
        const compatRow = new Adw.ActionRow({
            title:    'Compatible With',
            subtitle: `GNOME Shell ${this.metadata['shell-version'].join(', ')}`,
        });
        group.add(compatRow);

        page.add(group);

        // Description group
        const descGroup = new Adw.PreferencesGroup({
            title:       'About MacHypr',
            description: this.metadata.description,
        });
        page.add(descGroup);

        return page;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Helpers
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Build a consistent "Coming in vX.X" informational group for planned features.
     *
     * @param {string}   featureName - Display name of the feature area.
     * @param {string}   version     - Target roadmap version (e.g. '0.3').
     * @param {string[]} features    - List of planned feature descriptions.
     * @returns {Adw.PreferencesGroup}
     * @private
     */
    _buildComingSoonGroup(featureName, version, features) {
        const group = new Adw.PreferencesGroup({
            title:       `Coming in Version ${version}`,
            description: `Planned features for ${featureName}:`,
        });

        for (const feature of features) {
            const row = new Adw.ActionRow({
                title:     feature,
                sensitive: false,
            });
            row.add_prefix(new Gtk.Image({ icon_name: 'emblem-system-symbolic' }));
            group.add(row);
        }

        return group;
    }

    /**
     * Bind a ComboRow selection to a GSettings string key using a values array as a lookup.
     *
     * Gio.Settings.bind() does not natively support string↔index mapping for ComboRows.
     * This helper manually implements bidirectional binding.
     *
     * @param {Adw.ComboRow} comboRow  - Target combo row widget.
     * @param {Gio.Settings} settings  - GSettings instance.
     * @param {string}       key       - GSettings string key.
     * @param {string[]}     values    - Ordered array mapping index → string value.
     * @private
     */
    _bindComboRow(comboRow, settings, key, values) {
        // Set initial selection from GSettings.
        const current = settings.get_string(key);
        const idx = values.indexOf(current);
        if (idx >= 0)
            comboRow.selected = idx;

        // Write GSettings when user changes selection.
        comboRow.connect('notify::selected', () => {
            const selectedValue = values[comboRow.selected];
            if (selectedValue !== undefined)
                settings.set_string(key, selectedValue);
        });

        // Update ComboRow when GSettings changes externally.
        settings.connect(`changed::${key}`, () => {
            const newValue = settings.get_string(key);
            const newIdx = values.indexOf(newValue);
            if (newIdx >= 0 && newIdx !== comboRow.selected)
                comboRow.selected = newIdx;
        });
    }
}
