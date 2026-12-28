@echo off
chcp 65001 >nul
title Plataforma 80/20 - PC TO 2027
where python >nul 2>nul
if %errorlevel%==0 (
    python "%~dp0server.py"
) else (
    echo Python nao encontrado. Abrindo index.html diretamente...
    echo Dica: instale Python 3 para ativar o player YouTube embutido.
    start "" "%~dp0index.html"
)
pause