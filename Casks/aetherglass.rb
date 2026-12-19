cask "aetherglass" do
  arch arm: "arm64"

  version "0.7.9"
  sha256 "8b36471e7459714d68f330bc5370c31606332ca4dcf1f3eaeec83568bf75e466"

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
