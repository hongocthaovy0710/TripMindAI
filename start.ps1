$ErrorActionPreference = 'Stop'
$projectDir = $PSScriptRoot
$interpreters = @('apps\api\.venv313\Scripts\python.exe', 'apps\api\.venv\Scripts\python.exe', '.venv\Scripts\python.exe')
$pythonPath = $null
foreach ($relativePath in $interpreters) {
    $candidate = Join-Path $projectDir $relativePath
    if (Test-Path -LiteralPath $candidate) {
        & $candidate -c 'import uvicorn, httpx' 2>$null
        if ($LASTEXITCODE -eq 0) { $pythonPath = $candidate; break }
    }
}
if (-not $pythonPath) { throw 'Python environment missing. Install apps/api/requirements.txt into apps/api/.venv first.' }
$backendRunning = $false
try { $backendRunning = (Invoke-WebRequest 'http://127.0.0.1:8000/api/v1/health' -UseBasicParsing -TimeoutSec 2).StatusCode -eq 200 } catch {}
if (-not $backendRunning) {
    $backend = Start-Process -FilePath $pythonPath -ArgumentList @('-m', 'uvicorn', 'tripmind.main:app', '--port', '8000', '--reload') -WorkingDirectory (Join-Path $projectDir 'apps\api') -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $projectDir 'apps\api\server.log') -RedirectStandardError (Join-Path $projectDir 'apps\api\server-error.log')
    Write-Host "Backend started (PID $($backend.Id)). Log: apps/api/server-error.log"
}
Write-Host 'Backend: http://127.0.0.1:8000/docs'
Write-Host 'Frontend: http://localhost:5173'
$webRunning = $false
try { $webRunning = (Invoke-WebRequest 'http://localhost:5173' -UseBasicParsing -TimeoutSec 2).StatusCode -eq 200 } catch {}
if ($webRunning) { Write-Host 'Frontend is already running. Refresh the browser.'; return }
Push-Location (Join-Path $projectDir 'apps\web')
try { & npm.cmd run dev } finally { Pop-Location }
