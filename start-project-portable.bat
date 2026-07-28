@echo off
setlocal enabledelayedexpansion

echo ============================================
echo   CONFIGURACAO PORTAVEL - PROJETO SGMLD
echo ============================================
echo.

color 0E

set "SCRIPT_DIR=%~dp0"

REM Verificar se pnpm está instalado
where pnpm >nul 2>nul
if %errorlevel% equ 0 (
    echo [INFO] pnpm detectado! Executando monorepo com Turborepo...
    echo.
    call pnpm dev
    pause
    exit /b 0
)

REM Fallback caso pnpm nao esteja instalado globalmente
echo [INFO] pnpm nao encontrado no PATH global. Verificando subdiretorios...

set "BACKEND_DIR="
set "FRONTEND_DIR="

if exist "%SCRIPT_DIR%apps\api\package.json" (
    set "BACKEND_DIR=%SCRIPT_DIR%apps\api"
)
if exist "%SCRIPT_DIR%apps\web\package.json" (
    set "FRONTEND_DIR=%SCRIPT_DIR%apps\web"
)

if "!BACKEND_DIR!"=="" (
    for /d %%i in ("%SCRIPT_DIR%*backend*") do (
        if exist "%%i\package.json" set "BACKEND_DIR=%%i"
    )
)

if "!FRONTEND_DIR!"=="" (
    for /d %%i in ("%SCRIPT_DIR%*frontend*") do (
        if exist "%%i\package.json" set "FRONTEND_DIR=%%i"
    )
)

echo Backend: !BACKEND_DIR!
echo Frontend: !FRONTEND_DIR!

if "!BACKEND_DIR!"=="" (
    echo ERRO: Diretorio do backend nao encontrado!
    pause
    exit /b 1
)

if "!FRONTEND_DIR!"=="" (
    echo ERRO: Diretorio do frontend nao encontrado!
    pause
    exit /b 1
)

REM Iniciar servidores
start "Backend - SGMLD" cmd /k "cd /d "!BACKEND_DIR!" && npm run dev"
timeout /t 3 /nobreak >nul
start "Frontend - SGMLD" cmd /k "cd /d "!FRONTEND_DIR!" && npm run dev"
timeout /t 5 /nobreak >nul
start http://localhost:5173

echo.
echo PROJETO SGMLD INICIADO!
pause