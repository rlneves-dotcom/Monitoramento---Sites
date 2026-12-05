@echo off
REM Entrada unica do canal handoff (compatível com atalhos antigos).
REM Delega para start-handoff-channel.cmd: watcher + wake Cursor + orquestrador GPT/Codex.
call "%~dp0start-handoff-channel.cmd"
