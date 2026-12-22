@echo off
chcp 65001 >nul
echo ==========================================================
echo   Starting Phone Wi-Fi Server (Port 8080)...
echo   Tip: Right-click -> "Run as administrator" for Phone LAN access!
echo ==========================================================
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve-lan.ps1" -Port 8080
pause
