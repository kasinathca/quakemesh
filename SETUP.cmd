@echo off
setlocal
call "%~dp0SETUP-DASHBOARD.cmd" %*
exit /b %errorlevel%
