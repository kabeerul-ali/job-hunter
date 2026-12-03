$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot
Write-Host ""
Write-Host "  JOB HUNTER - Local Startup" -ForegroundColor Cyan
Write-Host "  --------------------------" -ForegroundColor DarkCyan
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw "Node.js is missing. Install Node.js 20 LTS first." }
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) { throw "npm is missing. Reinstall Node.js 20 LTS." }
$envFile = Join-Path $PSScriptRoot "server/.env"
if (-not (Test-Path $envFile)) {
  Copy-Item (Join-Path $PSScriptRoot "server/.example.env") $envFile
  Write-Host "Created server/.env from the safe template." -ForegroundColor Yellow
  Write-Host "Open server/.env, set MONGODB_URI and a private JWT_SECRET, then run this script again." -ForegroundColor Yellow
  Start-Process notepad.exe $envFile
  exit 1
}
$settings = @{}
Get-Content $envFile | ForEach-Object {
  if ($_ -match '^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$' -and $matches[1] -notmatch '^#') { $settings[$matches[1]] = $matches[2].Trim().Trim('"').Trim("'") }
}
if (-not $settings.MONGODB_URI -or $settings.MONGODB_URI -match '^(REPLACE|your_|<)') { throw "Set a real local MongoDB URI in server/.env before starting." }
if (-not $settings.JWT_SECRET -or $settings.JWT_SECRET -match '^(REPLACE|your_|<)') { throw "Set a private JWT_SECRET in server/.env before starting." }
if (-not (Test-Path (Join-Path $PSScriptRoot "node_modules"))) { Write-Host "Installing root dependencies..."; npm install; if ($LASTEXITCODE -ne 0) { throw "Root dependency installation failed." } }
if (-not (Test-Path (Join-Path $PSScriptRoot "server/node_modules"))) { Write-Host "Installing backend dependencies..."; npm --prefix server install; if ($LASTEXITCODE -ne 0) { throw "Backend dependency installation failed." } }
if (-not (Test-Path (Join-Path $PSScriptRoot "client/node_modules"))) { Write-Host "Installing frontend dependencies..."; npm --prefix client install; if ($LASTEXITCODE -ne 0) { throw "Frontend dependency installation failed." } }
Write-Host "Starting API and Vite. Open http://localhost:5173 in your browser." -ForegroundColor Green
npm run dev
