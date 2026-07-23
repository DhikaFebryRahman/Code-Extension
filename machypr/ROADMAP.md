# MacHypr — Roadmap

MacHypr is developed incrementally. Every version is independently usable.

## v0.1 — Core Framework ✅
- Modular ESModule architecture
- Logger, SettingsManager, Utils
- BaseModule abstract class
- ModuleManager lifecycle orchestrator
- LibAdwaita preferences window skeleton
- GSettings schema (all future keys pre-defined)
- Makefile and install.sh automation
- Full documentation suite

## v0.2 — Outer Window Gaps 🚧
- Shrink maximized windows to leave configurable space on all edges
- Per-edge gap overrides (top, bottom, left, right)
- Multi-monitor support
- Ignore gaps for specific app IDs (window rules preview)

## v0.3 — Window Borders 🚧
- Overlay borders for active and inactive windows via St.Widget actors
- Configurable border width, radius, and color
- Animated glow effect via Clutter.Timeline

## v0.4 — Window Shadows 🚧
- Custom drop shadows via Shell.BlurEffect
- Shadow opacity, blur radius, and spread

## v0.5 — Wallpaper Blur Engine 🚧
- Dynamic blur: activates when windows are visible, clears on empty desktop
- Blur in Overview mode
- Wallpaper dim level

## v0.6 — Window Animations 🚧
- Custom open, close, minimize, restore animations
- Styles: fade, scale, slide, zoom, macOS, Hyprland
- Animation speed multiplier

## v0.7 — Per-Application Window Rules 🚧
- JSON-based rules per app ID
- Override: opacity, border color, floating, centering, size/position memory

## v0.8 — Developer Dashboard 🚧
- Top bar widget: CPU, RAM, Disk, GPU, Docker, Node, PostgreSQL, MySQL, Git, VPN
- Service controls (Start, Stop, Restart) via polkit

## v0.9 — Workspace Improvements 🚧
- Workspace indicator in top bar
- Custom workspace names
- Workspace thumbnail previews

## v1.0 — Production Release 🚧
- Full documentation
- Performance audit
- extensions.gnome.org submission
