@echo off
title SPIDER ROULETTE 3D - Servidor Local
cd /d "%~dp0"

echo ==================================================
echo      SPIDER ROULETTE 3D - MULTIJUGADOR WEB
echo ==================================================
echo.

if not exist "node_modules" (
  echo Instalando dependencias del servidor...
  call npm install
)

if not exist "client\node_modules" (
  echo Instalando dependencias del cliente 3D...
  call npm --prefix client install
)

if not exist "public\index.html" (
  echo Compilando cliente 3D...
  call npm run build
)

echo.
echo Iniciando servidor en http://localhost:3000 ...
echo (No cierres esta ventana mientras juegas)
echo.

start "" http://localhost:3000
node server/index.js
pause
