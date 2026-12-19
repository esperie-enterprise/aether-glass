#!/usr/bin/env bash
# One-line macOS Apple Silicon installer for AetherGlass
# Usage: curl -fsSL https://raw.githubusercontent.com/esperie-enterprise/aether-glass/main/scripts/install.sh | bash
set -euo pipefail

REPO="esperie-enterprise/aether-glass"
ASSET="AetherGlass-macOS-arm64.dmg"
APP_DEST="/Applications/AetherGlass.app"

if [[ "$(uname -s)" != "Darwin" ]]; then
  echo "Error: scripts/install.sh is for macOS only." >&2
  exit 1
fi

if [[ "$(uname -m)" != "arm64" ]]; then
  echo "Warning: AetherGlass macOS releases are built for Apple Silicon (arm64)." >&2
fi

TMPDIR_WORK="$(mktemp -d)"
MOUNT_DIR="$TMPDIR_WORK/mnt"
mkdir -p "$MOUNT_DIR"

cleanup() {
  hdiutil detach "$MOUNT_DIR" -quiet 2>/dev/null || true
  rm -rf "$TMPDIR_WORK"
}
trap cleanup EXIT

echo "Fetching latest AetherGlass release from github.com/$REPO ..."
DMG_URL="https://github.com/$REPO/releases/latest/download/$ASSET"
SUMS_URL="https://github.com/$REPO/releases/latest/download/SHA256SUMS.txt"

curl -fsSL "$DMG_URL" -o "$TMPDIR_WORK/$ASSET"
if curl -fsSL "$SUMS_URL" -o "$TMPDIR_WORK/SHA256SUMS.txt" 2>/dev/null; then
  EXPECTED="$(grep "$ASSET" "$TMPDIR_WORK/SHA256SUMS.txt" | awk '{print $1}')"
  if [[ -n "$EXPECTED" ]]; then
    ACTUAL="$(shasum -a 256 "$TMPDIR_WORK/$ASSET" | awk '{print $1}')"
    if [[ "$EXPECTED" != "$ACTUAL" ]]; then
      echo "Error: SHA-256 verification failed! Expected $EXPECTED, got $ACTUAL." >&2
      exit 1
    fi
    echo "SHA-256 verified ($ACTUAL)."
  fi
fi

echo "Mounting $ASSET ..."
hdiutil attach "$TMPDIR_WORK/$ASSET" -mountpoint "$MOUNT_DIR" -nobrowse -quiet

echo "Installing to $APP_DEST ..."
pkill -x AetherGlass 2>/dev/null || true
rm -rf "$APP_DEST"
cp -R "$MOUNT_DIR/AetherGlass.app" "$APP_DEST"
xattr -dr com.apple.quarantine "$APP_DEST" 2>/dev/null || true

echo "Installed AetherGlass to $APP_DEST!"
echo "Launching AetherGlass..."
open "$APP_DEST"
