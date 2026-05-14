.PHONY: all build android linux windows clean

all: build

# Web build
build:
	npm run build

# Android APK
android: build
	cap sync android
	cap build android
	@echo "APK: android/app/build/outputs/apk/"

# Linux .deb + .AppImage
linux: build
	tauri build --bundles deb,appimage
	@echo "Linux packages in src-tauri/target/release/bundle/"

# Windows .exe (NSIS installer)
windows: build
	tauri build --bundles nsis
	@echo "Windows installer in src-tauri/target/release/bundle/nsis/"

# All platforms
package: build
	@echo "=== Building Android ===" && \
	  cap sync android && cap build android || echo "Android SDK not available" && \
	@echo "=== Building Linux ===" && \
	  tauri build --bundles deb,appimage || echo "Linux build deps not available" && \
	@echo "=== Building Windows ===" && \
	  tauri build --bundles nsis || echo "Cross-compile deps not available"

# Development
dev:
	npm run dev

# Clean
clean:
	rm -rf dist out
	rm -rf src-tauri/target
	rm -rf android/.gradle android/build android/app/build
