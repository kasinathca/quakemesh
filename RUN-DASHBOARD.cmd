@echo off
setlocal
call "%~dp0SETUP-DASHBOARD.cmd" || exit /b 1
pushd "%~dp0dashboard" || exit /b 1
call npm.cmd run dev
set "RC=%errorlevel%"
popd
exit /b %RC%
