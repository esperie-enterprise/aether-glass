fn main() {
    println!("cargo:rerun-if-changed=assets/aetherglass.ico");
    #[cfg(windows)]
    {
        if std::env::var("CARGO_CFG_TARGET_OS").as_deref() == Ok("windows") {
            let mut res = winresource::WindowsResource::new();
            res.set_icon("assets/aetherglass.ico");
            res.set("ProductName", "AetherGlass");
            res.set(
                "FileDescription",
                "AetherGlass — Native Zero-CEF FFXIV Raidboss HUD, DPS Meter & Proxy",
            );
            res.set("CompanyName", "AetherGlass Contributors");
            if let Err(e) = res.compile() {
                println!("cargo:warning=winresource icon embedding skipped: {e}");
            }
        }
    }
}
