@echo off
title NovaShop
cd /d "%~dp0"

if not exist "backend\.venv\Scripts\python.exe" (
    echo O projeto ainda nao foi instalado. De dois cliques no instalar.bat primeiro.
    pause
    exit /b 1
)

echo Iniciando a API (backend) e o site (frontend)...
start "NovaShop - API (nao feche)" /D "%~dp0backend" cmd /k ".venv\Scripts\python.exe -m uvicorn app.main:app --reload"
start "NovaShop - Site (nao feche)" /D "%~dp0frontend" cmd /k "npm run dev"

echo Aguardando os servidores subirem...
timeout /t 8 /nobreak >nul
start "" http://localhost:5173

echo.
echo Pronto! O sistema abriu no navegador: http://localhost:5173
echo Documentacao da API: http://localhost:8000/docs
echo Para parar, feche as duas janelas "NovaShop - API" e "NovaShop - Site".
echo.
pause
