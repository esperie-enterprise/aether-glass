cask "aetherglass" do
  arch arm: "arm64"

  version "1.4.2"
  sha256 "893b5202bc6dd9fc7f4a1f3cda5215f15d20911d80f852f65e33ca9dcfc56294"

  url "https://github.com/esperie-enterprise/aether-glass/releases/download/v#{version}/AetherGlass-macOS-#{arch}.dmg"
  name "AetherGlass"
  desc "Native zero-CEF FFXIV Raidboss HUD, DPS Meter, and O(1) Rust Pre-Filter Proxy"
  homepage "https://github.com/esperie-enterprise/aether-glass"

  livecheck do
    url :url
    strategy :github_latest
  end

  depends_on arch: :arm64
  depends_on macos: ">= :ventura"

  app "AetherGlass.app"

  postflight do
    system_command "/usr/bin/xattr",
                   args: ["-dr", "com.apple.quarantine", "#{appdir}/AetherGlass.app"],
                   sudo: false
  end

  zap trash: [
    "~/.config/aether-glass",
  ]
end
