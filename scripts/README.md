# Windows Build & Tooling Fix Scripts

This directory contains automated scripts to resolve Windows-specific React Native / Expo C++ compilation issues and Electron binary extraction issues.

## Problem Solved
1. **Windows MAX_PATH (260-character) limitation**:
   React Native autolinked packages (e.g. `react-native-reanimated`, `react-native-worklets`, `react-native-safe-area-context`, `react-native-screens`, `react-native-svg`) reference parent directory paths (`../Common`, `../common/cpp`, `../cpp`, etc.) in their CMake configurations or reside inside deep `.pnpm` paths exceeding the 260-character ceiling.
2. **Ninja `build.ninja` dirty loop & `.pnpm` long prefab paths**:
   Resolved via `nodeLinker: hoisted` in `.npmrc` and `pnpm-workspace.yaml`.
3. **Node.js v26+ Electron extraction issue**:
   Resolved via `ensure-electron.mjs` verifying and extracting the Electron binary from `@electron/get` cache if incomplete.

## Scripts

### 1. `patch-windows-cmake.mjs` (Automated)
Cross-platform Node.js script. On Windows (`process.platform === 'win32'`), it:
- Creates local NTFS directory junctions inside `node_modules` native packages so parent traversal is not needed.
- Patches the `CMakeLists.txt` files to reference local junctions.
- Ensures `reactNativeArchitectures=arm64-v8a` is set in `gradle.properties` when not already configured.
- Safely skips on macOS / Linux.

**Usage:**
- Runs automatically after `pnpm install` via root `postinstall`.
- Manual fix:
  ```bash
  pnpm fix:android
  ```
- Clean `.cxx` caches & fix:
  ```bash
  pnpm clean:android
  ```

### 2. `setup-android.ps1` (PowerShell Helper)
Interactive PowerShell helper for Windows developers:
```powershell
# Run setup & check ADB
.\scripts\setup-android.ps1

# Clean .cxx caches & setup
.\scripts\setup-android.ps1 -Clean

# Connect to a wireless ADB device & setup
.\scripts\setup-android.ps1 -Device 192.168.0.101:33233
```

### 3. `ensure-electron.mjs` (Automated)
Runs automatically in root `postinstall` to verify `node_modules/electron/dist` is completely extracted and repair it if missing.
