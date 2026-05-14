#!/usr/bin/env bash
set -euo pipefail

VERSION="1.0.0"
BUILD_DIR="dist"
OUTPUT_DIR="./out"
PLATFORM="${1:-all}"

echo "=== ShopAI Build & Package Script ==="
echo "Version: $VERSION"
echo "Platform: $PLATFORM"
echo ""

# Step 1: Build the web frontend
echo "[1/4] Building web frontend..."
npm run build
echo "  ✓ Web build complete: $BUILD_DIR"

mkdir -p "$OUTPUT_DIR"

case "$PLATFORM" in
  android)
    echo "[2/4] Syncing Capacitor Android..."
    npx cap sync android
    echo "[3/4] Building Android APK..."
    npx cap build android
    echo "[4/4] Copying APK to output..."
    cp -r android/app/build/outputs/apk/* "$OUTPUT_DIR/" 2>/dev/null || true
    ;;
  linux)
    echo "[2/4] Building Tauri Linux (.deb + .AppImage)..."
    npx tauri build --bundles deb,appimage
    echo "[3/4] Copying packages to output..."
    cp -r src-tauri/target/release/bundle/deb/*.deb "$OUTPUT_DIR/" 2>/dev/null || true
    cp -r src-tauri/target/release/bundle/appimage/*.AppImage "$OUTPUT_DIR/" 2>/dev/null || true
    ;;
  windows)
    echo "[2/4] Building Tauri Windows (.exe installer)..."
    npx tauri build --bundles nsis
    echo "[3/4] Copying installer to output..."
    cp -r src-tauri/target/release/bundle/nsis/*.exe "$OUTPUT_DIR/" 2>/dev/null || true
    cp -r src-tauri/target/release/bundle/msi/*.msi "$OUTPUT_DIR/" 2>/dev/null || true
    ;;
  all)
    echo "[2/4] Building all platforms..."
    echo "  → Building Android APK..."
    npx cap sync android && npx cap build android 2>/dev/null && cp -r android/app/build/outputs/apk/* "$OUTPUT_DIR/" 2>/dev/null || echo "  ⚠ Android build skipped (SDK required)"
    echo "  → Building Linux packages..."
    npx tauri build --bundles deb,appimage 2>/dev/null && cp -r src-tauri/target/release/bundle/deb/*.deb "$OUTPUT_DIR/" 2>/dev/null || echo "  ⚠ Linux build skipped"
    echo "  → Building Windows installer..."
    npx tauri build --bundles nsis 2>/dev/null && cp -r src-tauri/target/release/bundle/nsis/*.exe "$OUTPUT_DIR/" 2>/dev/null || echo "  ⚠ Windows build skipped"
    ;;
  *)
    echo "Usage: $0 {android|linux|windows|all}"
    exit 1
    ;;
esac

echo ""
echo "=== Build Complete ==="
echo "Output directory: $OUTPUT_DIR"
ls -lh "$OUTPUT_DIR/" 2>/dev/null || echo "(no output files)"
