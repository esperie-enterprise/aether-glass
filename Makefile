.PHONY: all proxy ir test app dmg install clean

CARGO ?= cargo
CODESIGN_IDENTITY ?= -
ENTITLEMENTS := macos/AetherGlass.entitlements
APP_BUNDLE := build/AetherGlass.app
APP_BIN := $(APP_BUNDLE)/Contents/MacOS/AetherGlass
PROXY_BIN := proxy/target/release/aether-proxy
DMG_OUT := build/AetherGlass-macOS-arm64.dmg
SWIFT_SOURCES := $(wildcard macos/Sources/*.swift)

all: ir proxy app

# Compile all 6 FFXIV expansions (if CACTBOT_DIR is set) + repo-bundled cactbot-user triggers into split IR
ir:
	python3 scripts/compile_cactbot_ir.py --split-dir ~/.config/aether-glass/ir --split-dir resources/ir

# Build stripped LTO Rust aether-proxy binary
proxy:
	$(CARGO) build --release --manifest-path proxy/Cargo.toml

# Run Rust unit + WebSocket integration tests (both default and embedded boa JS engine)
test:
	$(CARGO) test --manifest-path proxy/Cargo.toml
	$(CARGO) test --manifest-path proxy/Cargo.toml --features js

# Compile native macOS Swift overlay app and package AetherGlass.app
# Automatically bundles Rust aether-proxy, crystal app icon, split IR, and cactbot-user triggers.
app: $(SWIFT_SOURCES) macos/Info.plist
	mkdir -p $(APP_BUNDLE)/Contents/MacOS $(APP_BUNDLE)/Contents/Resources
	swiftc -O -framework AppKit -framework WebKit -framework Network -framework CryptoKit -framework AVFoundation -framework Carbon -framework ServiceManagement -framework QuartzCore -framework JavaScriptCore $(SWIFT_SOURCES) -o $(APP_BIN)
	@if [ -f $(PROXY_BIN) ]; then \
		cp $(PROXY_BIN) $(APP_BUNDLE)/Contents/MacOS/aether-proxy && \
		chmod +x $(APP_BUNDLE)/Contents/MacOS/aether-proxy; \
	fi
	@if [ -f macos/Resources/AetherGlass.icns ]; then \
		cp macos/Resources/AetherGlass.icns $(APP_BUNDLE)/Contents/Resources/AetherGlass.icns; \
	fi
	@if [ -d resources/ir ]; then \
		rm -rf $(APP_BUNDLE)/Contents/Resources/ir $(APP_BUNDLE)/Contents/Resources/aether-ir.json && \
		cp -R resources/ir $(APP_BUNDLE)/Contents/Resources/ir; \
	fi
	@if [ -d cactbot-user ]; then \
		rm -rf $(APP_BUNDLE)/Contents/Resources/cactbot-user && \
		cp -R cactbot-user $(APP_BUNDLE)/Contents/Resources/cactbot-user; \
	fi
	@if [ -f scripts/compile_cactbot_ir.py ]; then \
		cp scripts/compile_cactbot_ir.py $(APP_BUNDLE)/Contents/Resources/compile_cactbot_ir.py; \
	fi
	cp macos/Info.plist $(APP_BUNDLE)/Contents/Info.plist
	@if [ "$(CODESIGN_IDENTITY)" = "-" ]; then \
		codesign --force --deep --sign - $(APP_BUNDLE); \
	else \
		if [ -f $(APP_BUNDLE)/Contents/MacOS/aether-proxy ]; then \
			codesign --force --options runtime --timestamp --sign "$(CODESIGN_IDENTITY)" $(APP_BUNDLE)/Contents/MacOS/aether-proxy; \
		fi; \
		codesign --force --options runtime --timestamp --entitlements $(ENTITLEMENTS) --sign "$(CODESIGN_IDENTITY)" $(APP_BUNDLE); \
	fi

# Build drag-to-Applications macOS DMG installer
dmg: app
	rm -rf build/dmg-stage $(DMG_OUT)
	mkdir -p build/dmg-stage
	cp -R $(APP_BUNDLE) build/dmg-stage/AetherGlass.app
	ln -s /Applications build/dmg-stage/Applications
	hdiutil create -volname "AetherGlass" -srcfolder build/dmg-stage -ov -format UDZO $(DMG_OUT)
	rm -rf build/dmg-stage
	@if [ "$(CODESIGN_IDENTITY)" != "-" ]; then \
		codesign --force --timestamp --sign "$(CODESIGN_IDENTITY)" $(DMG_OUT); \
	fi

$(PROXY_BIN):
	$(MAKE) proxy

install: app
	rm -rf /Applications/AetherGlass.app
	cp -R $(APP_BUNDLE) /Applications/AetherGlass.app

clean:
	rm -rf build proxy/target windows/target
