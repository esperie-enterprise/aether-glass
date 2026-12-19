; AetherGlass Windows x64 Installer (Inno Setup)
; Installs per-user into %LOCALAPPDATA%\AetherGlass with zero UAC elevation required.

#ifndef AppVersion
  #define AppVersion "0.7.4"
#endif

[Setup]
AppId={{8D6E4E90-4A31-4B6C-9D33-7B9E0D3D4A1F}
AppName=AetherGlass
AppVersion={#AppVersion}
AppPublisher=AetherGlass Contributors
AppPublisherURL=https://github.com/esperie-enterprise/aether-glass
AppSupportURL=https://github.com/esperie-enterprise/aether-glass/issues
AppUpdatesURL=https://github.com/esperie-enterprise/aether-glass/releases
DefaultDirName={localappdata}\AetherGlass
DefaultGroupName=AetherGlass
DisableProgramGroupPage=yes
LicenseFile=..\LICENSE
OutputDir=..
OutputBaseFilename=AetherGlass-Windows-x64-Setup
SetupIconFile=assets\aetherglass.ico
UninstallDisplayIcon={app}\AetherGlass.exe
Compression=lzma2/ultra64
SolidCompression=yes
WizardStyle=modern
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
CloseApplications=yes

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: unchecked
Name: "autostart"; Description: "Launch AetherGlass automatically when Windows starts"; GroupDescription: "Startup:"; Flags: unchecked

[Files]
Source: "..\dist\AetherGlass.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\dist\WINDOWS_SETUP.md"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\dist\ir\*"; DestDir: "{app}\ir"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "..\dist\cactbot-user\*"; DestDir: "{app}\cactbot-user"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\AetherGlass"; Filename: "{app}\AetherGlass.exe"
Name: "{group}\Uninstall AetherGlass"; Filename: "{uninstallexe}"
Name: "{autodesktop}\AetherGlass"; Filename: "{app}\AetherGlass.exe"; Tasks: desktopicon

[Registry]
Root: HKCU; Subkey: "Software\Microsoft\Windows\CurrentVersion\Run"; ValueType: string; ValueName: "AetherGlass"; ValueData: """{app}\AetherGlass.exe"""; Flags: uninsdeletevalue; Tasks: autostart

[Run]
Filename: "{app}\AetherGlass.exe"; Description: "Launch AetherGlass now"; Flags: nowait postinstall skipifsilent
