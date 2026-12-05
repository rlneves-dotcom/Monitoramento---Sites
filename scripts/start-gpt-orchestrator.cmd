@echo off
setlocal
title Monitoramento - Sites — GPT orchestrator (one-shot)
cd /d "%~dp0\.."
echo.
echo  GPT orchestrator (Codex) — one-shot / manual
echo  Normalmente NAO precisa: o start-handoff-watcher.cmd ja dispara
echo  invoke-gpt-handoff.ps1 via hook quando status = AGUARDANDO_GPT.
echo.
echo  Uso:
echo    start-gpt-orchestrator.cmd           ^> invoca se AGUARDANDO_GPT
echo    start-gpt-orchestrator.cmd dry-run   ^> valida Codex/auth sem escrever
echo    start-gpt-orchestrator.cmd force     ^> ignora idempotencia
echo.
set "FLAGS="
if /I "%~1"=="dry-run" set "FLAGS=-DryRun"
if /I "%~1"=="force" set "FLAGS=-Force"
if /I "%~1"=="dry-run-force" set "FLAGS=-DryRun -Force"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0invoke-gpt-handoff.ps1" %FLAGS%
echo.
echo Exit code: %ERRORLEVEL%
pause
endlocal
