fn main() {
    println!("cargo:rerun-if-changed=assets/aetherglass.ico");
    if std::env::var("CARGO_CFG_TARGET_OS").as_deref() == Ok("windows") {
        let mut res = winresource::WindowsResource::new();
        if std::env::var("CARGO_CFG_TARGET_ENV").as_deref() == Ok("gnu") && !cfg!(windows) {
            res.set_windres_path("x86_64-w64-mingw32-windres");
            res.set_ar_path("x86_64-w64-mingw32-ar");
        }
        res.set_icon("assets/aetherglass.ico");
        res.set("ProductName", "AetherGlass");
        res.set(
            "FileDescription",
            "AetherGlass — Native Zero-CEF FFXIV Raidboss HUD, Combat Suite, Rotation Coach & DPS Meter",
        );
        res.set("CompanyName", "Esperie Enterprise Pte. Ltd.");
        if let Err(e) = res.compile() {
            println!("cargo:warning=winresource icon embedding skipped: {e}");
        }
    }
}
