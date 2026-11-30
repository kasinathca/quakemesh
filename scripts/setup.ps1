param([switch]$SkipDevTools)
$ErrorActionPreference="Stop"
$Root=Split-Path -Parent $PSScriptRoot
Set-Location $Root
Write-Host "QuakeMesh setup" -ForegroundColor Cyan
$Python=(Get-Command python -ErrorAction Stop).Source
& $Python -c "import sys; assert sys.version_info >= (3,10), 'Python 3.10+ required'; print('Python',sys.version.split()[0])"
if(!(Test-Path .venv)){ & $Python -m venv .venv }
$Py=Join-Path $Root ".venv\Scripts\python.exe"
& $Py -m pip install --upgrade pip
if($SkipDevTools){ & $Py -m pip install -r requirements.txt } else { & $Py -m pip install -r requirements-dev.txt }
& $Py -c "import h3,fastapi,boto3; print('h3',h3.__version__); print('dependencies OK')"
Write-Host "Setup complete. Next: .\scripts\validate.ps1" -ForegroundColor Green
