@echo off
title SPIDER ROULETTE 3D - Link Publico para Amigos
cd /d "%~dp0"

echo ==================================================
echo    SPIDER ROULETTE 3D - MODO ONLINE CON AMIGOS
echo ==================================================
echo.

if not exist "node_modules" (
  call npm install
)
if not exist "client\node_modules" (
  call npm --prefix client install
)
if not exist "public\index.html" (
  call npm run build
)

echo Iniciando servidor del juego en segundo plano...
start "Servidor Spider Roulette" /min cmd /c "node server/index.js"
timeout /t 2 /nobreak > nul

echo.
echo Generando enlace HTTPS gratuito para pasarle a tus amigos...
echo Busca abajo el enlace que termina en .trycloudflare.com
echo.
npx -y cloudflared tunnel --url http://localhost:3000
pause
