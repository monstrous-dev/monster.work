# monster.work installer — Windows.
#
#   irm https://raw.githubusercontent.com/monstrous-dev/monster.work/main/install.ps1 | iex
#
# Requires Node 22+ (nodejs.org). No git, no repository, no manual steps: downloads the app,
# installs dependencies, builds it, registers the monster:// launcher + logon autostart,
# starts the server and opens https://app.monster.work.

$ErrorActionPreference = 'Stop'
$Repo = 'https://github.com/monstrous-dev/monster.work'
$Branch = 'main'
$InstallDir = Join-Path $env:LOCALAPPDATA 'monster.work'

function Fail($msg) {
	Write-Host "install stopped: $msg" -ForegroundColor Red
	exit 1
}

# 1. Node 22+
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
	Fail 'Node.js was not found. Install Node 22 or newer from https://nodejs.org and run this installer again.'
}
$nodeVersion = [version](((node -v)) -replace '^v', '')
if ($nodeVersion.Major -lt 22) {
	Fail "Node $nodeVersion is too old. Install Node 22 or newer from https://nodejs.org and run this installer again."
}

# 2. download the app as a plain zip — no git needed
$zip = Join-Path $env:TEMP 'monster.work.zip'
$extract = Join-Path $env:TEMP "monster.work-$Branch"
Write-Host 'Downloading monster.work...'
Invoke-WebRequest -Uri "$Repo/archive/refs/heads/$Branch.zip" -OutFile $zip -UseBasicParsing
if (Test-Path $extract) { Remove-Item $extract -Recurse -Force }
Expand-Archive -Path $zip -DestinationPath $env:TEMP -Force

# 3. a fresh copy into the install folder
if (Test-Path $InstallDir) { Remove-Item $InstallDir -Recurse -Force }
Move-Item $extract $InstallDir -Force

# 4. dependencies + build
Push-Location (Join-Path $InstallDir 'app')
Write-Host 'Installing dependencies (this takes a few minutes)...'
npm install --no-fund --no-audit
if ($LASTEXITCODE -ne 0) { Pop-Location; Fail 'npm install failed — see the output above.' }
Write-Host 'Building...'
npm run build
if ($LASTEXITCODE -ne 0) { Pop-Location; Fail 'npm run build failed — see the output above.' }

# 5. let app.monster.work talk to this server; register the monster:// launcher + logon autostart
Set-Content -Path '.env' -Value 'APP_ORIGIN=https://app.monster.work'
npm run install-launcher
npm run install-autostart
Pop-Location

# 6. start the server detached, then open the hosted app
Start-Process -WindowStyle Hidden -FilePath 'node' -ArgumentList "`"$InstallDir\app\build\index.js`"" -WorkingDirectory (Join-Path $InstallDir 'app')
Start-Sleep -Seconds 4
Start-Process 'https://app.monster.work'
Write-Host 'monster.work is installed and running — https://app.monster.work'
Write-Host 'Your data lives in %USERPROFILE%\.monster.work — the installer can be re-run any time to update the app.'
