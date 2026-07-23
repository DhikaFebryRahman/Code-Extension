# MacHypr — Changelog

All notable changes to MacHypr are documented in this file.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.0.0/)

---

## [0.1.0] — 2026-07-22

### Added
- Modular ESModule project architecture under `lib/`.
- `Logger`: Structured severity-filtered logging with `GLib.log_structured()`.
- `SettingsManager`: Reactive GSettings wrapper with typed getters/setters and auto-disconnecting signal tracking.
- `Utils`: Pure geometry, window classification, color validation, and environment detection helpers.
- `BaseModule`: Abstract base class enforcing consistent lifecycle (`onEnable`, `onDisable`, `onDestroy`) and automated GObject signal cleanup.
- `ModuleManager`: Fault-isolated module orchestrator. Single-module failures never crash the extension.
- `extension.js`: Minimal entry point (~130 lines). Bootstraps core services, registers modules, defers startup safely.
- `prefs.js`: LibAdwaita preferences window with pages for General, Gaps, Borders, Wallpaper, Animations, Developer, and About.
- `stylesheet.css`: Placeholder CSS with documented future class names.
- `metadata.json`: Extension manifest (UUID: `machypr@machypr.org`, GNOME 48+).
- `schemas/org.gnome.shell.extensions.machypr.gschema.xml`: Complete GSettings schema for all planned features (v0.1–v0.9).
- `Makefile`: `schemas`, `install`, `pack`, `lint`, `uninstall`, `clean`, `help` targets.
- `install.sh`: One-command installer with colored terminal output and Wayland-aware instructions.
- Feature module stubs: `monitor.js`, `gaps.js`, `borders.js`, `shadows.js`, `wallpaper.js`, `animation.js`, `windows.js`, `developer.js`, `workspace.js`, `services.js`.
- Documentation: `README.md`, `ROADMAP.md`, `CHANGELOG.md`, `CONTRIBUTING.md`, `docs/architecture.md`, `docs/developer_guide.md`, `docs/installation.md`.
