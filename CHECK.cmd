@echo off
setlocal
call "%~dp0CHECK-DASHBOARD.cmd" %*
exit /b %errorlevel%
