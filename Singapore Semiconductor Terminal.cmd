@echo off
setlocal EnableExtensions
title Singapore Semiconductor Terminal
cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
  echo.
  echo Singapore Semiconductor Terminal needs Node.js to start from this folder.
  echo Install the LTS build from https://nodejs.org , then double-click this file again.
  echo.
  echo Day-to-day users should open the installed Windows build instead of this launcher.
  echo.
  pause
  exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
  echo.
  echo npm was not found. Reinstall Node.js LTS from https://nodejs.org and try again.
  echo.
  pause
  exit /b 1
)

if not exist "node_modules\" (
  echo First run: installing dependencies. This can take a few minutes...
  call npm install
  if errorlevel 1 (
    echo.
    echo Dependency install failed. Check your network connection and try again.
    echo.
    pause
    exit /b 1
  )
)

echo Starting Singapore Semiconductor Terminal...
call npm run dev
set "exitCode=%ERRORLEVEL%"
if not "%exitCode%"=="0" (
  echo.
  echo The Terminal exited with an error.
  echo.
  pause
  exit /b %exitCode%
)
endlocal
