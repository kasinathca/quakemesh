param([int]$Devices=25,[ValidateSet("isolated","same-cell","distributed","degraded")][string]$Scenario="distributed")
$ErrorActionPreference="Stop";$Root=Split-Path -Parent $PSScriptRoot
if(!(Test-Path "$Root\.venv\Scripts\python.exe")){throw "Run .\scripts\setup.ps1 first"}
Start-Process powershell -ArgumentList @("-NoExit","-ExecutionPolicy","Bypass","-File","$Root\scripts\run_local.ps1")
Start-Process powershell -ArgumentList @("-NoExit","-ExecutionPolicy","Bypass","-File","$Root\scripts\run_dashboard.ps1")
Start-Sleep -Seconds 3
& "$Root\scripts\run_scenario.ps1" -Scenario $Scenario -Devices $Devices
Write-Host "Open http://127.0.0.1:8080" -ForegroundColor Green
