# MacHypr — Installation Guide

## Requirements

- GNOME Shell 48 or 49
- Wayland (recommended) or X11
- `glib2` / `libglib2.0-bin` (provides `glib-compile-schemas`)

### Install glib-compile-schemas

| Distro  | Command |
|---------|---------|
| Ubuntu / Mint  | `sudo apt install libglib2.0-bin` |
| Fedora         | `sudo dnf install glib2` |
| Arch Linux     | `sudo pacman -S glib2` |

---

## Quick Install

```bash
git clone https://github.com/machypr/machypr
cd machypr
./install.sh
```

Then restart GNOME Shell:
- **Wayland**: Log out and log back in.
- **X11**: `Alt+F2` → type `r` → `Enter`.

Enable:
```bash
gnome-extensions enable machypr@machypr.org
```

---

## Manual Install (via Makefile)

```bash
make install
```

---

## Uninstall

```bash
./install.sh --uninstall
# OR
make uninstall
```

---

## Verify Installation

```bash
ls ~/.local/share/gnome-shell/extensions/machypr@machypr.org/
gnome-extensions list | grep machypr
```

---

## Troubleshooting

**Extension doesn't appear in Extensions app:**
- Check GNOME Shell version: `gnome-shell --version`
- Ensure shell-version in `metadata.json` matches.

**Schema errors on enable:**
- Run `make schemas` or `./install.sh` again to recompile.
- Check: `ls ~/.local/share/gnome-shell/extensions/machypr@machypr.org/schemas/`

**Extension crashes on enable:**
```bash
journalctl -b /usr/bin/gnome-shell | grep -E "MacHypr|ERROR"
```
