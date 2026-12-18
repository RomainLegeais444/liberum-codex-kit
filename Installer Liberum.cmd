@echo off
rem Double-clic : installe tout le kit Liberum, puis copie le rapport pour Codex.
cd /d "%~dp0"
set "PATH=%LOCALAPPDATA%\node;%APPDATA%\npm;%USERPROFILE%\.npm-global;%PATH%"
where node >nul 2>nul || (echo Node.js manque. Retourne dans Codex et ecris : installe Node.js, puis je relance. & pause & exit /b 1)
node tout-installer.mjs
pause
