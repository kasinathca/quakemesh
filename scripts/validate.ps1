$ErrorActionPreference="Stop";$Root=Split-Path -Parent $PSScriptRoot;$Py=Join-Path $Root ".venv\Scripts\python.exe"
if(!(Test-Path $Py)){throw "Run .\scripts\setup.ps1 first"};$env:PYTHONPATH="$Root\src;$Root";Set-Location $Root
Write-Host "[1/5] Python compilation" -ForegroundColor Cyan
& $Py scripts/release_audit.py --compile-only
Write-Host "[2/5] Tests" -ForegroundColor Cyan
& $Py -m pytest -q
Write-Host "[3/5] Ruff critical checks" -ForegroundColor Cyan
& $Py -m ruff check .
Write-Host "[4/5] Secret scan" -ForegroundColor Cyan
& $Py scripts/check_secrets.py
Write-Host "[5/5] Repository audit" -ForegroundColor Cyan
& $Py scripts/release_audit.py
Write-Host "Validation complete" -ForegroundColor Green
