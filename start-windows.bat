@echo off
title PropEstate SaaS - Startup
color 0A

echo ============================================
echo   PropEstate Real Estate SaaS Platform
echo   Starting Development Servers...
echo ============================================
echo.

:: Check Node.js
node --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
  echo [ERROR] Node.js is NOT installed!
  echo Please install Node.js from https://nodejs.org
  pause
  exit /b 1
)

:: Check MongoDB
echo [INFO] Checking MongoDB...
sc query MongoDB >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
  echo [WARN] MongoDB service not found. Make sure MongoDB is running.
  echo Download MongoDB from: https://www.mongodb.com/try/download/community
)

:: Copy .env if not exists
if not exist .env (
  copy .env.example .env >nul
  echo [INFO] Created .env from .env.example — please edit it with your settings!
)

:: Create uploads directory
if not exist uploads mkdir uploads
if not exist uploads\properties mkdir uploads\properties
if not exist uploads\documents mkdir uploads\documents
if not exist uploads\avatars mkdir uploads\avatars

:: Install root dependencies
echo.
echo [STEP 1/3] Installing server dependencies...
call npm install
if %ERRORLEVEL% NEQ 0 (
  echo [ERROR] Server npm install failed!
  pause
  exit /b 1
)

:: Install client dependencies
echo.
echo [STEP 2/3] Installing client dependencies...
cd client
call npm install
if %ERRORLEVEL% NEQ 0 (
  echo [ERROR] Client npm install failed!
  pause
  exit /b 1
)
cd ..

echo.
echo [STEP 3/3] Starting servers...
echo.
echo ============================================
echo   Server : http://localhost:5000
echo   Client : http://localhost:3000  (opens automatically)
echo ============================================
echo.
echo Press Ctrl+C in each window to stop.
echo.

:: Start server in new window
start "PropEstate - Backend Server" cmd /k "color 0B && echo [SERVER] Starting backend on port 5000... && npm run server"

:: Wait a moment then start client
timeout /t 3 /nobreak >nul
start "PropEstate - React Client" cmd /k "color 0E && echo [CLIENT] Starting React on port 3000... && cd client && npm start"

echo [SUCCESS] Both servers are starting!
echo Visit http://localhost:3000 in your browser.
echo.
pause
