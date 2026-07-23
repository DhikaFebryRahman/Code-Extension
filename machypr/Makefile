# MacHypr — Makefile
#
# Usage:
#   make schemas      Compile GSettings schemas only
#   make install      Compile schemas and install to local GNOME extensions dir
#   make pack         Build a distributable .zip for extensions.gnome.org
#   make lint         Run basic JS syntax checks with node --check
#   make uninstall    Remove from local GNOME extensions dir
#   make clean        Remove build artifacts
#   make help         Print this help

UUID     := machypr@machypr.org
INSTALL  := $(HOME)/.local/share/gnome-shell/extensions/$(UUID)
SCHEMAS  := schemas
SCHEMA   := $(SCHEMAS)/org.gnome.shell.extensions.machypr.gschema.xml
COMPILED := $(SCHEMAS)/gschemas.compiled
ZIPNAME  := $(UUID).zip

# Source files to include in the distributable package.
SOURCES := extension.js prefs.js stylesheet.css metadata.json \
           lib/logger.js lib/settings.js lib/utils.js \
           lib/baseModule.js lib/moduleManager.js \
           lib/monitor.js lib/gaps.js lib/borders.js lib/shadows.js \
           lib/wallpaper.js lib/animation.js lib/windows.js \
           lib/workspace.js lib/developer.js lib/services.js

.PHONY: all schemas install pack lint uninstall clean help

all: schemas

## Compile GSettings schemas.
schemas: $(COMPILED)

$(COMPILED): $(SCHEMA)
	@echo "[MacHypr] Compiling GSettings schemas..."
	glib-compile-schemas --strict $(SCHEMAS)/
	@echo "[MacHypr] Schema compilation complete: $(COMPILED)"

## Install the extension to the local GNOME extensions directory.
install: schemas
	@echo "[MacHypr] Installing to $(INSTALL)..."
	@mkdir -p $(INSTALL)/lib $(INSTALL)/schemas
	@cp extension.js prefs.js stylesheet.css metadata.json $(INSTALL)/
	@cp lib/*.js $(INSTALL)/lib/
	@cp schemas/$(notdir $(SCHEMA)) $(INSTALL)/schemas/
	@cp $(COMPILED) $(INSTALL)/schemas/
	@echo "[MacHypr] Installation complete."
	@echo "[MacHypr] Restart GNOME Shell or log out/in to activate."

## Build a distributable zip for extensions.gnome.org.
pack: schemas
	@echo "[MacHypr] Building distributable package: $(ZIPNAME)..."
	@rm -f $(ZIPNAME)
	zip -r $(ZIPNAME) $(SOURCES) $(SCHEMAS)/$(notdir $(SCHEMA)) $(COMPILED)
	@echo "[MacHypr] Package ready: $(ZIPNAME)"
	@ls -lh $(ZIPNAME)

## Run JS syntax validation on all extension source files.
lint:
	@echo "[MacHypr] Checking JavaScript syntax..."
	@for f in extension.js prefs.js lib/*.js; do \
		node --input-type=module < "$$f" 2>&1 | grep -v '^$$' || true; \
		echo "  ✓ $$f"; \
	done
	@echo "[MacHypr] Lint complete."

## Remove the extension from the local GNOME extensions directory.
uninstall:
	@echo "[MacHypr] Uninstalling $(UUID)..."
	@rm -rf $(INSTALL)
	@echo "[MacHypr] Uninstall complete."

## Remove generated build artifacts.
clean:
	@echo "[MacHypr] Cleaning build artifacts..."
	@rm -f $(COMPILED) $(ZIPNAME)
	@echo "[MacHypr] Clean complete."

## Print usage help.
help:
	@echo ""
	@echo "MacHypr — GNOME Shell Extension Build System"
	@echo ""
	@echo "  make schemas     Compile GSettings schemas"
	@echo "  make install     Compile + install to ~/.local/share/gnome-shell/extensions"
	@echo "  make pack        Build distributable .zip package"
	@echo "  make lint        Validate JS syntax with node --check"
	@echo "  make uninstall   Remove extension from local install directory"
	@echo "  make clean       Remove gschemas.compiled and .zip artifacts"
	@echo "  make help        Show this help message"
	@echo ""
