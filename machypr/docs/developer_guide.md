# MacHypr — Developer Guide

## Setup

```bash
git clone https://github.com/machypr/machypr
cd machypr
make install
```

Restart GNOME Shell, then enable:
```bash
gnome-extensions enable machypr@machypr.org
```

## Debugging

Enable verbose logging:
```bash
gsettings set org.gnome.shell.extensions.machypr debug-mode true
gsettings set org.gnome.shell.extensions.machypr log-level DEBUG
```

Watch logs:
```bash
journalctl -f -o cat /usr/bin/gnome-shell | grep MacHypr
```

## Key APIs Used

| API | Purpose |
|-----|---------|
| `Meta.Window` | Window state, geometry, type |
| `Meta.WindowActor` | Compositor actor for window animations/overlays |
| `Meta.Display` | Monitor geometry, focus, window signals |
| `global.workspace_manager` | Workspace count, active workspace |
| `Main.layoutManager` | Background group, startup lifecycle |
| `Main.overview` | Overview events (showing, hidden) |
| `Shell.BlurEffect` | Wallpaper and shadow blur |
| `St.Widget` | GNOME Shell CSS-styled overlay actors |
| `Gio.Settings` | Configuration persistence |
| `GLib.timeout_add` | Safe async timers |
| `Adw.PreferencesWindow` | Preferences UI |

## Implementing a New Feature Module

1. Create `lib/myFeature.js` extending `BaseModule`.
2. Add GSettings keys to the schema XML.
3. Register the module in `extension.js._registerModules()`.
4. Add preferences UI in `prefs.js`.
5. Update `CHANGELOG.md` and `ROADMAP.md`.

### Example Module

```js
import { BaseModule } from './baseModule.js';

export class MyFeatureModule extends BaseModule {
    get name() { return 'MyFeatureModule'; }

    onEnable() {
        // Read initial setting
        this._value = this.settings.getInt('my-key');

        // React to setting changes
        this.connectSetting('my-key', (v) => {
            this._value = v;
            this._apply();
        });

        // Listen to a GObject signal
        this.connectSignal(global.display, 'window-created',
            (display, win) => this._onWindowCreated(win));

        this._apply();
    }

    onDisable() {
        // Signals are auto-disconnected by BaseModule.
        // Only null your own state:
        this._value = null;
    }

    _onWindowCreated(window) {
        this.logger.debug(this.name, `New window: ${window.get_title()}`);
    }

    _apply() {
        this.logger.info(this.name, `Applying with value=${this._value}`);
    }
}
```

## Common Pitfalls

| Pitfall | Solution |
|---------|----------|
| Using `GObject.connect()` directly | Use `this.connectSignal()` — it auto-disconnects |
| Polling with `setInterval` | Use `GLib.timeout_add()` + `GLib.source_remove()` |
| Accessing Mutter APIs from `prefs.js` | Not possible — prefs runs in a separate process |
| Moving windows on Wayland without Mutter cooperation | Use `Meta.Window.move_resize_frame()` — never set position directly |
| Not waiting for `startup-complete` | Mutter actors may not be ready; always wait |
