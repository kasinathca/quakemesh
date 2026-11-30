@echo off
setlocal
python -B "%~dp0clean_project_cache.py" %*
exit /b %errorlevel%
