#!/usr/bin/env bash
#
# MacHypr — install.sh
#
# Convenience installer script. An alternative to 'make install' for users
# who prefer a shell script workflow.
#
# Usage:
#   ./install.sh           Install extension
#   ./install.sh --uninstall   Remove extension

set -euo pipefail

UUID="machypr@machypr.org"
INSTALL_DIR="$HOME/.local/share/gnome-shell/extensions/$UUID"
SCHEMA_SRC="schemas/org.gnome.shell.extensions.machypr.gschema.xml"

# ── Colors ─────────────────────────────────────────────────────────────────
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

info()    { echo -e "${GREEN}[MacHypr]${NC} $*"; }
warning() { echo -e "${YELLOW}[MacHypr] WARNING:${NC} $*"; }
error()   { echo -e "${RED}[MacHypr] ERROR:${NC} $*"; exit 1; }

# ── Uninstall ───────────────────────────────────────────────────────────────
if [[ "${1:-}" == "--uninstall" ]]; then
    info "Uninstalling MacHypr ($UUID)..."
    if [[ -d "$INSTALL_DIR" ]]; then
        rm -rf "$INSTALL_DIR"
        info "Removed: $INSTALL_DIR"
    else
        warning "Extension directory not found: $INSTALL_DIR"
    fi
    info "Uninstall complete. Restart GNOME Shell to deactivate."
    exit 0
fi

# ── Preflight checks ────────────────────────────────────────────────────────
info "Checking prerequisites..."

command -v glib-compile-schemas >/dev/null 2>&1 || \
    error "glib-compile-schemas not found. Install 'glib2' or 'libglib2.0-bin'."

[[ -f "$SCHEMA_SRC" ]] || \
    error "Schema file not found: $SCHEMA_SRC"

[[ -f "metadata.json" ]] || \
    error "metadata.json not found. Run this script from the machypr project root."

# ── Compile schemas ─────────────────────────────────────────────────────────
info "Compiling GSettings schemas..."
glib-compile-schemas --strict schemas/
info "Schema compilation complete."

# ── Create install directory ─────────────────────────────────────────────────
info "Installing to: $INSTALL_DIR"
mkdir -p "$INSTALL_DIR/lib"
mkdir -p "$INSTALL_DIR/schemas"

# ── Copy files ───────────────────────────────────────────────────────────────
cp extension.js prefs.js stylesheet.css metadata.json "$INSTALL_DIR/"
cp lib/*.js "$INSTALL_DIR/lib/"
cp "$SCHEMA_SRC" "$INSTALL_DIR/schemas/"
cp schemas/gschemas.compiled "$INSTALL_DIR/schemas/"

info "Files installed successfully."

# ── Done ────────────────────────────────────────────────────────────────────
echo ""
echo -e "${GREEN}✓ MacHypr installed successfully!${NC}"
echo ""
echo "  UUID: $UUID"
echo "  Location: $INSTALL_DIR"
echo ""
echo "  Next steps:"
echo "    1. Restart GNOME Shell:   Alt+F2 → type 'r' → Enter"
echo "       (On Wayland, log out and log back in)"
echo "    2. Enable in Extensions:  gnome-extensions enable $UUID"
echo "    3. Configure:             gnome-extensions prefs $UUID"
echo ""
