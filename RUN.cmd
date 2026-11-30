@echo off
setlocal
call "%~dp0RUN-DASHBOARD.cmd" %*
exit /b %errorlevel%
