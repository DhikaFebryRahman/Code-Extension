# Contributing to MacHypr

Thank you for your interest in contributing to MacHypr!

---

## Code Standards

- **Language**: JavaScript ESModules only. No CommonJS. No TypeScript.
- **Imports**: Use `gi://` imports exclusively (`import Meta from 'gi://Meta'`).
- **File Size**: Never exceed ~300 lines per file. Extract helpers if needed.
- **Signals**: Always use `this.connectSignal()` or `this.connectSetting()` in modules. Never call `GObject.connect()` directly.
- **Memory**: Never leave orphaned signal connections. All cleanup must happen in `onDisable()`.
- **Polling**: Avoid polling. Use event-driven signal-based designs.

---

## Adding a New Module

1. Create a new file `lib/<moduleName>.js` extending `BaseModule`:

```js
import { BaseModule } from './baseModule.js';

export class MyModule extends BaseModule {
    get name() { return 'MyModule'; }

    onEnable() {
        this.connectSignal(global.display, 'window-created', this._onWindow.bind(this));
        this.connectSetting('my-key', (v) => this._onSettingChanged(v));
    }

    onDisable() {
        // BaseModule auto-disconnects signals.
        // Null your own state here:
        this._myActor = null;
    }
}
```

2. Import and register in `extension.js`:

```js
import { MyModule } from './lib/myModule.js';
// ...
this._moduleManager.register(new MyModule(this._settings, this._logger));
```

3. Add GSettings keys for your module in `schemas/org.gnome.shell.extensions.machypr.gschema.xml`.

4. Add preferences UI rows in `prefs.js`.

5. Update `CHANGELOG.md` and `ROADMAP.md`.

---

## Debugging

```bash
# Watch extension logs in real time:
journalctl -f -o cat /usr/bin/gnome-shell | grep MacHypr

# Enable debug mode in GSettings:
gsettings set org.gnome.shell.extensions.machypr debug-mode true
gsettings set org.gnome.shell.extensions.machypr log-level DEBUG
```

---

## Pull Request Checklist

- [ ] New module extends BaseModule
- [ ] All signals use `this.connectSignal()` or `this.connectSetting()`
- [ ] File stays under 300 lines
- [ ] GSettings schema updated
- [ ] Preferences UI updated
- [ ] CHANGELOG.md updated
- [ ] No polling — event-driven only
