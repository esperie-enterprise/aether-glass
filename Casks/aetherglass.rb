cask "aetherglass" do
  arch arm: "arm64"

  version "1.4.0"
  sha256 "3ab47dc73e65455792153b9c3ff3267749e3566f7b9e57c892fb5892f95d11e3"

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
