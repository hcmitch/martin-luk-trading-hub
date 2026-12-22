@echo off
chcp 65001 >nul
echo ==========================================================
echo   Qullamaggie x Martin Luk Daily Screener & Tracker
echo   Updating today's US Stock Watchlist & Performance...
echo ==========================================================
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0run-daily-screener.ps1"
echo.
echo Press any key to open the Radar Website in your browser...
pause >nul
start "" "%~dp0index.html"
