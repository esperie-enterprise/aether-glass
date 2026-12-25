cask "aetherglass" do
  arch arm: "arm64"

  version "1.5.0"
  sha256 "f92d9763fd378465038041feeec4479a2a998f1ac86468d40587f17e1f321368"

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
