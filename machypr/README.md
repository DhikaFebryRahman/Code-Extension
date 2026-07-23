<div align="center">

# MacHypr

**A beautiful, modular GNOME Shell extension inspired by Hyprland, macOS, and Windows 11.**

[![GNOME Shell](https://img.shields.io/badge/GNOME%20Shell-48%2B-informational)](https://wiki.gnome.org/Projects/GnomeShell)
[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](LICENSE)
[![Wayland](https://img.shields.io/badge/Wayland-Native-green)](https://wayland.freedesktop.org)

*Keep GNOME stable. Make GNOME beautiful. Give GNOME Hyprland-like features.*

</div>

---

## Philosophy

MacHypr does **not** replace GNOME. It enhances it.

Every feature is designed to feel like a native GNOME capability — not a third-party hack layered on top of the compositor.

---

## Features (Roadmap)

| Version | Feature               | Status        |
|---------|-----------------------|---------------|
| v0.1    | Core Framework        | ✅ Released   |
| v0.2    | Outer Window Gaps     | 🚧 Planned    |
| v0.3    | Window Borders        | 🚧 Planned    |
| v0.4    | Window Shadows        | 🚧 Planned    |
| v0.5    | Wallpaper Blur Engine | 🚧 Planned    |
| v0.6    | Window Animations     | 🚧 Planned    |
| v0.7    | Per-App Window Rules  | 🚧 Planned    |
| v0.8    | Developer Dashboard   | 🚧 Planned    |
| v0.9    | Workspace Improvements| 🚧 Planned    |
| v1.0    | Production Release    | 🚧 Planned    |

---

## Requirements

- GNOME Shell 48 or 49
- Wayland compositor (recommended)
- `glib-compile-schemas` installed
- Node.js (optional, for JS syntax linting)

---

## Installation

### From Source (Recommended for Development)

```bash
git clone https://github.com/machypr/machypr
cd machypr
./install.sh
```

After installation, either:
- **Wayland**: Log out and back in.
- **X11**: Press `Alt+F2`, type `r`, press `Enter`.

Then enable:

```bash
gnome-extensions enable machypr@machypr.org
```

### Via Makefile

```bash
make install         # Compile schemas and install
make uninstall       # Remove from local extensions directory
make pack            # Build a distributable .zip
```

---

## Configuration

Open GNOME Extensions and click the ⚙ icon next to MacHypr, or run:

```bash
gnome-extensions prefs machypr@machypr.org
```

---

## Project Structure

```
machypr/
├── extension.js        Main entry point (~50 lines)
├── prefs.js            LibAdwaita preferences window
├── stylesheet.css      GNOME Shell compositor styles
├── metadata.json       Extension manifest
├── Makefile            Build automation
├── install.sh          One-command installer
├── schemas/            GSettings XML schema
└── lib/
    ├── logger.js       Structured logging
    ├── settings.js     GSettings manager
    ├── utils.js        Pure utility functions
    ├── baseModule.js   Abstract module base class
    ├── moduleManager.js Lifecycle orchestrator
    ├── gaps.js         Outer gaps (v0.2)
    ├── borders.js      Window borders (v0.3)
    ├── shadows.js      Window shadows (v0.4)
    ├── wallpaper.js    Wallpaper blur (v0.5)
    ├── animation.js    Window animations (v0.6)
    ├── windows.js      Per-app rules (v0.7)
    ├── developer.js    Developer dashboard (v0.8)
    ├── workspace.js    Workspace improvements (v0.9)
    ├── services.js     System service helpers (v0.8)
    └── monitor.js      Monitor topology helper (v0.2+)
```

---

## Development

See [docs/developer_guide.md](docs/developer_guide.md) for contributing instructions.

Debug logs via:

```bash
journalctl -f -o cat /usr/bin/gnome-shell | grep MacHypr
```

---

## License

MacHypr is free software: you can redistribute it and/or modify it under the terms of the **GNU General Public License v3.0** as published by the Free Software Foundation.

See [LICENSE](LICENSE) for the full text.

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).
