# One-line Windows x64 installer for AetherGlass
# Usage: irm https://raw.githubusercontent.com/esperie-enterprise/aether-glass/main/scripts/install.ps1 | iex
$ErrorActionPreference = "Stop"

$Repo = "esperie-enterprise/aether-glass"
$Asset = "AetherGlass-Windows-x64.zip"
$InstallDir = Join-Path $env:LOCALAPPDATA "AetherGlass"
$TmpDir = Join-Path $env:TEMP ("aetherglass-install-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Force -Path $TmpDir | Out-Null

try {
    $ZipPath = Join-Path $TmpDir $Asset
    $SumsPath = Join-Path $TmpDir "SHA256SUMS.txt"
    $ZipUrl = "https://github.com/$Repo/releases/latest/download/$Asset"
    $SumsUrl = "https://github.com/$Repo/releases/latest/download/SHA256SUMS.txt"

    Write-Host "Downloading latest AetherGlass for Windows x64..." -ForegroundColor Cyan
    Invoke-WebRequest -Uri $ZipUrl -OutFile $ZipPath -UseBasicParsing

    try {
        Invoke-WebRequest -Uri $SumsUrl -OutFile $SumsPath -UseBasicParsing
        $ExpectedLine = (Get-Content $SumsPath | Select-String -Pattern $Asset | Select-Object -First 1)
        if ($ExpectedLine) {
            $Expected = ($ExpectedLine.ToString().Trim() -split "\s+")[0].ToLowerInvariant()
            $Actual = (Get-FileHash -Algorithm SHA256 -Path $ZipPath).Hash.ToLowerInvariant()
            if ($Expected -ne $Actual) {
                throw "SHA-256 verification failed! Expected $Expected, got $Actual."
            }
            Write-Host "SHA-256 verified ($Actual)." -ForegroundColor Green
        }
    } catch {
        Write-Warning "Could not verify SHA256SUMS.txt: $_"
    }

    Get-Process -Name "AetherGlass" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
    Start-Sleep -Milliseconds 300

    New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null
    Write-Host "Extracting to $InstallDir ..." -ForegroundColor Cyan
    Expand-Archive -Path $ZipPath -DestinationPath $InstallDir -Force

    # Create Start Menu shortcut
    $StartMenu = Join-Path $env:APPDATA "Microsoft\Windows\Start Menu\Programs"
    $ShortcutPath = Join-Path $StartMenu "AetherGlass.lnk"
    $WshShell = New-Object -ComObject WScript.Shell
    $Shortcut = $WshShell.CreateShortcut($ShortcutPath)
    $Shortcut.TargetPath = Join-Path $InstallDir "AetherGlass.exe"
    $Shortcut.WorkingDirectory = $InstallDir
    $Shortcut.Description = "AetherGlass — Native Zero-CEF FFXIV Overlays"
    $Shortcut.Save()

    Write-Host "Installed AetherGlass to $InstallDir and added Start Menu shortcut!" -ForegroundColor Green
    Write-Host "Launching AetherGlass (look in your Windows System Tray)..." -ForegroundColor Cyan
    Start-Process -FilePath (Join-Path $InstallDir "AetherGlass.exe") -WorkingDirectory $InstallDir
}
finally {
    Remove-Item -Recurse -Force $TmpDir -ErrorAction SilentlyContinue
}
