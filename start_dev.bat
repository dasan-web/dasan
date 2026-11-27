@echo off
title DASAN Homepage Development Server
echo ==============================================
echo  Starting DASAN Homepage in DEVELOPMENT mode...
echo ==============================================
cd /d %~dp0

if exist .next\dev (
    echo [INFO] Clearing stale Turbopack dev cache...
    rd /s /q .next\dev 2>nul
)

call npm run dev
pause
