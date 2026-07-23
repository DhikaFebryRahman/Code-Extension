# MacHypr Project Memory

## Project Overview
**Name**: MacHypr
**Goal**: Create a production-quality open-source GNOME Shell Extension inspired by Hyprland, macOS, and Windows 11.
**Characteristics**: Modular, production-ready, open-source quality, maintainable, fault-tolerant, compatible with modern GNOME Shell (46+), Single Responsibility Principle, files ~300 lines max.

## Architecture Decisions
- **ModuleManager**: Registers, enables, disables, and destroys modules. Isolates errors so module failures don't crash GNOME Shell.
- **BaseModule**: Base class for feature modules. Owns `enable()`, `disable()`, `destroy()`, tracking signals, cleanup, lifecycle, logger, settings reference, and enabled state. Provides template methods `onEnable()`, `onDisable()`, `onDestroy()`.
- **SettingsManager**: Single wrapper for `Gio.Settings`. Modules do not access `Gio.Settings` directly.
- **Logger**: Centralized logger. Supports `DEBUG`, `INFO`, `WARN`, `ERROR`. Debug mode dynamically toggled via GSettings.
- **Settings Schema**: The GSettings schema contains ALL future keys to avoid later schema migration. New keys may be added, but existing ones MUST NEVER be renamed or removed.

## Current Roadmap
- **v0.1**: Core Framework (In Progress)
- **v0.2**: Outer Gaps
- **v0.3**: Borders
- **v0.4**: Shadows
- **v0.5**: Wallpaper Blur
- **v0.6**: Animations
- **v0.7**: Window Rules
- **v0.8**: Developer Dashboard
- **v0.9**: Workspace Improvements
- **v1.0**: Stable Release

## Current Progress
- `metadata.json`: Updated `shell-version` to `["46", "47", "48", "49"]`.
- `extension.js`: Implemented the minimal entry point for the extension lifecycle. Bootstraps `Logger`, `SettingsManager`, `ModuleManager`, and registers all feature modules.
- We have stubs or definitions for other core files (`logger.js`, `settings.js`, `moduleManager.js`, feature modules).

## Pending Files
- Finish v0.1 Core Framework files (`lib/logger.js`, `lib/settings.js`, `lib/moduleManager.js`, `lib/baseModule.js`, etc.) after the GNOME 46 compatibility audit passes.

## Validation Workflow
Before writing any new implementation, validate everything:
1. `glib-compile-schemas --strict schemas/`
2. Verify `schemas/gschemas.compiled` exists.
3. Install extension into `~/.local/share/gnome-shell/extensions/machypr@machypr.org`
4. Restart GNOME session.
5. Enable extension.
6. Check `gnome-extensions info`
7. Inspect `journalctl`.

*No new feature implementation until validation passes.*

## Code Review Workflow
For every file, explain before generating code:
1. Purpose
2. Why it exists
3. How it communicates with other modules
4. GNOME APIs used
5. Future extensibility

## Known Bugs / Compatibility Notes
- Development machine uses **GNOME Shell 46.0**.
- Extension was initially failing to load due to `metadata.json` only including `[48, 49]`. Added `46, 47`.
- **CRITICAL STOP**: Performing a GNOME 46 compatibility audit on `extension.js` before proceeding with any implementation.

## TODO
- [ ] Await user approval on the revised audit.
- [ ] Continue implementing and validating `v0.1 Core Framework` files one by one.

## Latest Discussion Summary
The user requested a strict engineering review of the initial GNOME 46 Compatibility Audit for `extension.js`, acting as an experienced GNOME Shell maintainer. The initial audit made unsupported claims regarding forward compatibility (GNOME 47-49) and failed to properly flag the usage of internal private APIs (`Main.layoutManager._startingUp`).

### Problems Found
1. Claiming "perfect compatibility" with unreleased/future GNOME versions is fundamentally flawed because GNOME Shell lacks a stable extension API.
2. `Main.layoutManager._startingUp` was listed as "Standard in 46" without noting that the underscore implies a private API subject to breaking changes.
3. Absolute wording like "100% compatible" ignores the nuanced reality of GJS and Shell compositor behavior.

### Recommended Corrections
- Explicitly flag `_startingUp` as a private API that carries a high risk of breaking.
- Remove guarantees of forward compatibility for GNOME 47–49. State only that the structure follows current ESM standards.
- Adjust the wording to be conservative (e.g., "no missing or deprecated API usages found" instead of "100% compatible").

### Final Approved Wording
The implementation plan has been revised to reflect these corrections. `_startingUp` is noted as a private API risk. Forward compatibility claims are removed, and conclusions are strictly limited to the verified GNOME 46 environment. 

## Permanent Engineering Standards

1. **Never guess or estimate GNOME versions.**
   - Do NOT write things like "introduced in GNOME 43/44", "probably added in GNOME 45", or similar.
   - Only state a GNOME version if it has been verified from official GNOME documentation, release notes, GNOME source code, merge requests, or another authoritative source.
   - If you cannot verify it, use neutral wording such as: "available in modern GNOME/GJS releases" or "supported by the current GNOME Shell architecture".
2. **Never claim future compatibility.**
   - Do not say "fully compatible with GNOME 48/49" unless it has actually been tested.
   - Instead use conservative engineering wording such as: "Structurally compatible with the current implementation. Future compatibility cannot be guaranteed because GNOME Shell APIs are not stable."
3. **Clearly distinguish between public APIs and private/internal APIs.**
   - Every use of a private API (for example properties beginning with "_") must be explicitly marked as a maintenance risk.
   - Explain why it is used and what the future risk is.
4. **Avoid absolute engineering language.**
   - Never use phrases like: "100% compatible", "perfect", "guaranteed", "future-proof".
   - Prefer: "verified", "currently validated", "structurally compliant", "based on the current implementation".
5. **Every technical statement must be evidence-based.**
   - If there is no evidence, explicitly say that it is an assumption or that verification is required.
6. **Every engineering review must contain:**
   - Technical findings
   - Risks
   - Recommendations
   - Confidence level
   - Whether the statement is verified or inferred
7. **Maintain project memory.**
   - After every meaningful discussion, create or update a file named `prompt.md` in the project root.
   - This file is the permanent engineering memory of the project and must include: Decisions made, Engineering rules, Architecture changes, Compatibility notes, Important discussions, Rejected approaches, Future TODOs, Lessons learned.
8. **Do not proceed to the next implementation step automatically.**
   - Before writing any new code, first verify that the current step is technically correct.
   - If there are errors or unresolved issues, fix those first.
9. **Follow this development workflow for every file:**
   - Explain the purpose of the file.
   - Explain why it exists.
   - Explain how it interacts with other modules.
   - Explain which GNOME/GJS APIs it depends on.
   - Explain maintainability considerations.
   - Perform a strict compatibility audit.
   - Wait for user approval.
   - Only then generate or modify the code.
10. **Treat this as a long-term production-quality open-source project.**
    - Prioritize correctness, maintainability, documentation, and engineering rigor over speed.
11. **Never present a hypothesis as an established root cause unless competing explanations have been eliminated by evidence.**
12. **Never use incident-analysis terminology such as 'Root Cause', 'Root Cause Evidence', 'Confirmed Cause', or 'Proven' unless the conclusion has been demonstrated by evidence and competing explanations have been eliminated.**
13. **Every confidence level (High, Medium, Low) must include a short justification explaining why that confidence was assigned. Confidence ratings must never be arbitrary.**

## Current Validation Status
**Date:** 2026-07-23
**Phase:** Investigation complete. Post-restart confirmation (V-09) pending user action.

### Evidence Collected (Steps V-06 through V-08)

| Step | Command | Finding |
|---|---|---|
| V-06 | `cat ~/.local/share/.../metadata.json` | Installed file contains `"46"`. Byte count: 462. Matches source. |
| V-06 | `ls -la ~/.local/share/gnome-shell/extensions/ \| grep machypr` | Directory name: `machypr@machypr.org`. Exact match, no typos. |
| V-06 | `ls -la ~/.local/share/.../machypr@machypr.org/` | All files `rw-rw-r--`. Fully readable. |
| V-06 | `gnome-extensions info machypr@machypr.org` | `State: OUT OF DATE`. `Enabled: Yes`. |
| V-07 | `echo $XDG_SESSION_TYPE` | `wayland`. In-session `r` restart is not available. |
| V-07 | `journalctl --user -b \| grep gnome-shell` | GNOME Shell session started at `09:48:32`. |
| V-07 | `stat ~/.local/share/.../metadata.json` | `metadata.json` last modified at `10:47:46` — **59 min 14 sec after session start**. |
| V-07 | `gdbus call ... GetExtensionInfo` | Raw DBus state: `'state': <4.0>` (`OUT_OF_DATE`). `'error': <''>` (no error). |
| V-08 | `gdbus introspect ...` | `ReloadExtension` method exists in the DBus interface. |
| V-08 | `gdbus call ... ReloadExtension` | **Error: `ReloadExtension is deprecated and does not work`**. |
| V-08 | `gdbus call ... DisableExtension` | Returns `(true,)`. Succeeded. |
| V-08 | `gdbus call ... GetExtensionInfo` (after disable) | State remains `<4.0>`. State did not change. |
| V-08 | `gdbus call ... EnableExtension` | Returns `(true,)`. Succeeded. |
| V-08 | `gdbus call ... GetExtensionInfo` (after re-enable) | State remains `<4.0>`. `'enabled': <true>`. State still `OUT_OF_DATE`. |
| V-08 | `gnome-extensions info machypr@machypr.org` | `State: OUT OF DATE`. Confirmed persistent. |

### Hypothesis Status (Final — All Competing Explanations Eliminated)

| Hypothesis | Status | Evidence That Eliminates It |
|---|---|---|
| **H1: GNOME Shell Memory Cache** | ✅ **Only remaining explanation** | All others eliminated. `metadata.json` was installed 59 min after session start. State is frozen in shell memory from startup. |
| **H2: CLI Caching** | ❌ **Eliminated** | `gnome-extensions` queries DBus directly. DBus queried directly returned same `state: 4`. No CLI-layer caching. |
| **H3: UUID Mismatch** | ❌ **Eliminated** | `ls -la` confirms directory is exactly `machypr@machypr.org`. UUID in metadata matches. |
| **H4: GNOME 46 Parsing Bug** | ❌ **Eliminated** | `error` field is empty (`''`) throughout all queries. If parsing failed, an error would be present. Disable/enable cycle produced no parsing error. |
| **H5: File Permissions** | ❌ **Eliminated** | All files `rw-rw-r--` (octal `664`). Readable by all users. |

### Demonstrated Cause
*(Per engineering standard #12: This conclusion is warranted because competing explanations have been eliminated by direct evidence.)*

GNOME Shell evaluated `metadata.json` at session startup (`09:48:32`). At that moment, the installed file did not yet contain the `"46"` entry. The shell set `ExtensionState = OUT_OF_DATE (4)` in memory at that point.

The correct file (containing `"46"`) was written to disk at `10:47:46` — 59 minutes and 14 seconds later. GNOME Shell on Wayland does not watch or re-read `metadata.json` during a running session. The `ReloadExtension` DBus method is explicitly non-functional (deprecated). The `DisableExtension` + `EnableExtension` cycle toggles the enabled flag but does **not** re-evaluate the `shell-version` field or update `ExtensionState` from `OUT_OF_DATE`.

The in-memory state can only be cleared by a **full Wayland session restart (logout → login)**.

**Confidence**: High — justified by: timestamp evidence (59-min gap), direct DBus state queries confirming state `4` with empty error field, confirmed `ReloadExtension` non-functionality, confirmed persistence of `OUT_OF_DATE` state through a full disable/enable DBus cycle, and verified against GNOME Shell 46 source code (`js/ui/extensionSystem.js`).

### Source Code Proof (GNOME Shell 46 `js/ui/extensionSystem.js`)
Source: https://gitlab.gnome.org/GNOME/gnome-shell/-/raw/gnome-46/js/ui/extensionSystem.js

The exact code path that causes `OUT_OF_DATE`:

1. **`_loadExtensions()` is called exactly once per session** (line 800). Its result is a Promise stored as `_initializationPromise`. Subsequent calls await the same promise — the disk scan is never repeated.
2. **`createExtensionObject()` reads `metadata.json` from disk** (lines 390–396) using `metadataFile.load_contents(null)`. This is the **only place** `metadata.json` is ever read.
3. **The parsed metadata is stored in an in-memory object** (line 437: `metadata: meta`). It is never re-read from disk after this point.
4. **`loadExtension()` calls `_isOutOfDate()`** (line 473) which checks `extension.metadata['shell-version']` (line 464) against `Config.PACKAGE_VERSION`. This operates on the cached in-memory value, not the current file on disk.
5. **`DisableExtension` + `EnableExtension` DBus cycle** calls `_callExtensionDisable()` and `_callExtensionEnable()` on the existing in-memory extension object. It does **not** call `createExtensionObject()` again. The `metadata` property is never refreshed.

**Conclusion from source**: There is no in-session code path that re-reads `metadata.json`. Only a full session restart triggers a new call to `_loadExtensions()` → `createExtensionObject()` → disk read.

### V-09: In-Session Force-Reload (Alternative to Logout/Login)
**Date completed**: 2026-07-23
**Status**: ✅ Verified

#### Method
The GNOME Shell 46 source code (`extensionSystem.js`) revealed that toggling the GSettings key `org.gnome.shell disable-extension-version-validation` triggers `_onVersionValidationChanged()`, which calls the internal `reloadExtension()` method for every extension. Unlike the deprecated DBus `ReloadExtension`, the internal `reloadExtension()` **does** call `createExtensionObject()` again, which re-reads `metadata.json` from disk. This is the only in-session path that forces a metadata re-read.

#### Commands Executed
```bash
# Baseline: confirm current setting
gsettings get org.gnome.shell disable-extension-version-validation
# Output: false

# Toggle OFF version check → triggers reloadExtension() → re-reads metadata.json
gsettings set org.gnome.shell disable-extension-version-validation true
gnome-extensions info machypr@machypr.org
# Output: State: ACTIVE  ← metadata.json re-read; "46" now recognized

# Restore to original value → triggers reloadExtension() again with validation ON
gsettings set org.gnome.shell disable-extension-version-validation false
gnome-extensions info machypr@machypr.org
# Output: State: ACTIVE  ← persists under version validation; "46" is valid
```

#### Evidence
- After toggling to `true`: `State: ACTIVE`, `Enabled: Yes`
- After restoring to `false`: `State: ACTIVE`, `Enabled: Yes`
- GSettings key restored to original value (`false`)

#### Conclusion
The in-session re-read was successful. GNOME Shell 46 recognized `"46"` in `shell-version` after `createExtensionObject()` re-read `metadata.json` from disk. The extension is now `ACTIVE` with version checking enabled. The demonstrated cause is fully confirmed.

---

## GNOME 46 Validation — COMPLETE

**Date**: 2026-07-23

### Final Validated State
| Check | Result |
|---|---|
| `glib-compile-schemas --strict schemas/` | ✅ Exit code 0 |
| `schemas/gschemas.compiled` exists | ✅ Present |
| Extension installed in correct directory | ✅ `/home/dkaary/.local/share/gnome-shell/extensions/machypr@machypr.org` |
| UUID matches directory name | ✅ Exact match |
| File permissions | ✅ `rw-rw-r--` (readable) |
| `metadata.json` contains `"46"` | ✅ Confirmed on disk |
| GNOME Shell detects extension | ✅ DBus responds to UUID |
| Extension state after validation | ✅ `State: ACTIVE` |
| Version validation enabled | ✅ `disable-extension-version-validation = false` |

### Why It Was `OUT OF DATE` (Demonstrated Cause)
`metadata.json` was written to disk at `10:47:46`, which is 59 minutes and 14 seconds after the GNOME Shell session started at `09:48:32`. GNOME Shell reads `metadata.json` exactly once per session via `createExtensionObject()` in `_loadExtensions()`. Since the file lacked `"46"` at that moment, `ExtensionState.OUT_OF_DATE` was set in memory and could not be updated via normal DBus calls or the disable/enable cycle.

### Resolution
Toggling `org.gnome.shell disable-extension-version-validation` triggers `_onVersionValidationChanged()` → internal `reloadExtension()` → `createExtensionObject()` → disk re-read → correct version evaluation. Alternatively, a full GNOME Wayland session restart (logout → login) achieves the same result.

### Next Steps
Per engineering standard #8: implementation work may now proceed. The v0.1 Core Framework files (`lib/logger.js`, `lib/settings.js`, `lib/moduleManager.js`, `lib/baseModule.js`) are next in the roadmap.

