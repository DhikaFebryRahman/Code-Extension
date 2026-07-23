# MacHypr — Architecture Documentation

## System Overview

```
GNOME Shell Process
│
└── extension.js (MacHyprExtension)
    │
    ├── Logger              Structured logging, zero-overhead when debug=off
    ├── SettingsManager     GSettings wrapper, typed getters, reactive signals
    │
    └── ModuleManager
        │
        ├── MonitorModule       (v0.2) Monitor topology tracking
        ├── GapsModule          (v0.2) Outer window gaps
        ├── BordersModule       (v0.3) Window border overlays
        ├── ShadowsModule       (v0.4) Window shadow overlays
        ├── WallpaperModule     (v0.5) Dynamic wallpaper blur
        ├── AnimationModule     (v0.6) Window animations
        ├── WindowsModule       (v0.7) Per-app window rules
        ├── ServicesModule      (v0.8) System service queries
        ├── DeveloperModule     (v0.8) Top bar developer widget
        └── WorkspaceModule     (v0.9) Workspace enhancements

GTK4 Process (gnome-extensions-prefs)
│
└── prefs.js (MacHyprPreferences)
    │
    └── Adw.PreferencesWindow
        ├── General page    (debug-mode, log-level)
        ├── Gaps page       (gaps-enabled, gaps-size, ...)
        ├── Borders page    (borders-enabled, border-width, ...)
        ├── Wallpaper page  (wallpaper-blur-enabled, ...)
        ├── Animations page (animations-enabled, ...)
        ├── Developer page  (developer-enabled, ...)
        └── About page      (metadata.name, url, version)

GSettings D-Bus Layer (inter-process communication)
│
└── Bridges prefs.js ↔ extension.js asynchronously
```

## Module Lifecycle

```
Extension.enable()
  │
  ├── new Logger()
  ├── new SettingsManager()
  ├── new ModuleManager()
  ├── ModuleManager.register(module1, module2, ...)
  │
  └── Shell startup complete?
      ├── YES → ModuleManager.enableAll()
      └── NO  → wait for 'startup-complete' → ModuleManager.enableAll()

Extension.disable()
  │
  ├── ModuleManager.disableAll()    (reverse order)
  ├── ModuleManager.destroyAll()
  ├── SettingsManager.destroy()
  └── Logger = null
```

## Signal Safety

All GObject signals in MacHypr flow through one of two tracked channels:

1. `BaseModule.connectSignal(gobject, signal, cb)` — raw GObject signals
2. `BaseModule.connectSetting(key, cb)` — GSettings change signals

Both channels are registered in tracked arrays. On `disable()`, `BaseModule` disconnects them all automatically **before** calling `onDisable()`. This guarantees:

- No handler fires during teardown
- No orphaned signal IDs
- No memory leaks from stale closures
