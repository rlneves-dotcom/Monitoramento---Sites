@echo off
setlocal
title Monitoramento - Sites — Canal handoff (GPT + Cursor)
cd /d "%~dp0\.."
echo.
echo  ============================================================
echo   Monitoramento - Sites — canal handoff GPT ^<^> Cursor
echo   Entrada unica: sobe watcher + hook wake + orquestrador GPT
echo  ============================================================
echo.
echo  Pasta: %CD%\docs\handoff
echo  Watcher: FileSystemWatcher em para/do/estado.md
echo  Hook:    scripts\hooks\on-handoff-signal.ps1
echo           - AGUARDANDO_CURSOR -^> docs\handoff\wake\NEED_WAKE
echo           - AGUARDANDO_GPT    -^> Codex via invoke-gpt-handoff.ps1
echo  Docs:    docs\handoff\README.md + docs\handoff\orchestrator-gpt.md
echo.
echo  Requisitos GPT: Codex CLI no PATH + "codex login" (ChatGPT).
echo  Parar: Ctrl+C nesta janela
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0watch-handoff.ps1"
echo.
echo Canal handoff encerrado.
pause
endlocal
