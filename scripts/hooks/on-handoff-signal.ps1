#Requires -Version 5.1
<#
.SYNOPSIS
  Hook do watcher: wake Cursor e/ou orquestra GPT (Codex) conforme o signal.

.DESCRIPTION
  Chamado por watch-handoff.ps1 com -SignalPath.
  - AGUARDANDO_CURSOR / RESPONDIDO (ou proximo CURSOR): enfileira wake (NEED_WAKE).
  - AGUARDANDO_GPT (ou proximo GPT): dispara scripts\invoke-gpt-handoff.ps1 em background.
  Anti-duplicata wake por id+status em pending.jsonl; idempotência GPT no invoke.

.PARAMETER SignalPath
  Caminho do JSON de signal emitido pelo watcher.
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$SignalPath
)

$ErrorActionPreference = "Stop"

# Project root = parent of scripts\
$ProjectRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$HandoffDir = Join-Path $ProjectRoot "docs\handoff"
$WakeDir = Join-Path $HandoffDir "wake"
$HistoricoDir = Join-Path $HandoffDir "historico"
$PendingPath = Join-Path $WakeDir "pending.jsonl"
$NeedWakePath = Join-Path $WakeDir "NEED_WAKE"
$LogPath = Join-Path $HistoricoDir "wake-hook.log"
$InvokeScript = Join-Path $ProjectRoot "scripts\invoke-gpt-handoff.ps1"
$WakeApiScript = Join-Path $ProjectRoot "scripts\wake-cursor-followup.ps1"
$ContinueOkScript = Join-Path $ProjectRoot "scripts\continue-after-ok.ps1"

foreach ($dir in @($WakeDir, $HistoricoDir)) {
    if (-not (Test-Path -LiteralPath $dir)) {
        New-Item -ItemType Directory -Force -Path $dir | Out-Null
    }
}

function Write-WakeLog {
    param([string]$Message, [string]$Level = "INFO")
    $ts = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $line = "[$ts] [$Level] $Message"
    Add-Content -LiteralPath $LogPath -Value $line -Encoding UTF8
    Write-Host $line
}

if (-not (Test-Path -LiteralPath $SignalPath)) {
    Write-WakeLog "Signal ausente: $SignalPath" "WARN"
    exit 1
}

try {
    $raw = Get-Content -LiteralPath $SignalPath -Raw -Encoding UTF8
    if ([string]::IsNullOrWhiteSpace($raw)) {
        Write-WakeLog "Signal vazio: $SignalPath" "WARN"
        exit 1
    }
    $signal = $raw | ConvertFrom-Json
}
catch {
    Write-WakeLog "Falha ao ler signal ($SignalPath): $($_.Exception.Message)" "ERROR"
    exit 1
}

$id = [string]$signal.id
$status = [string]$signal.status
$proximo = ""
if ($null -ne $signal.proximo_responsavel) {
    $proximo = [string]$signal.proximo_responsavel
}

$id = $id.Trim().ToUpperInvariant()
$status = $status.Trim().ToUpperInvariant()
$proximo = $proximo.Trim().ToUpperInvariant()

# --- Continuidade A1 após OK (sem wake Cursor) ---
if ($status -eq "OK") {
    if (Test-Path -LiteralPath $ContinueOkScript) {
        try {
            Write-WakeLog "Continuidade A1: continue-after-ok id=$id"
            $contArgs = "-NoProfile -ExecutionPolicy Bypass -File `"$ContinueOkScript`" -ProjectRoot `"$ProjectRoot`" -ClosedId `"$id`" -SignalPath `"$SignalPath`""
            Start-Process -FilePath "powershell.exe" -ArgumentList $contArgs -WorkingDirectory $ProjectRoot -WindowStyle Hidden | Out-Null
        }
        catch {
            Write-WakeLog "Falha continue-after-ok: $($_.Exception.Message)" "ERROR"
        }
    }
    else {
        Write-WakeLog "Continuidade A1 skip: script ausente $ContinueOkScript" "WARN"
    }
    Write-WakeLog "Skip wake após OK (continuidade GPT) id=$id"
    exit 0
}

# --- GPT orchestrator (AGUARDANDO_GPT) ---
$shouldInvokeGpt = $false
if ($status -eq "AGUARDANDO_GPT") {
    $shouldInvokeGpt = $true
}
elseif ($proximo -eq "GPT" -and $status -ne "PROCESSANDO_GPT" -and $status -ne "AGUARDANDO_CURSOR" -and $status -ne "OK" -and $status -ne "ERRO" -and $status -ne "RESPONDIDO") {
    $shouldInvokeGpt = $true
}

if ($shouldInvokeGpt) {
    if (-not (Test-Path -LiteralPath $InvokeScript)) {
        Write-WakeLog "GPT invoke skip: script ausente $InvokeScript" "WARN"
    }
    else {
        try {
            Write-WakeLog "GPT orchestrator background id=$id status=$status"
            # Single quoted arg string: string[] ArgumentList does not quote paths with spaces.
            $argLine = "-NoProfile -ExecutionPolicy Bypass -File `"$InvokeScript`" -ProjectRoot `"$ProjectRoot`" -SignalPath `"$SignalPath`""
            Start-Process -FilePath "powershell.exe" -ArgumentList $argLine -WorkingDirectory $ProjectRoot -WindowStyle Hidden | Out-Null
        }
        catch {
            Write-WakeLog "Falha ao iniciar invoke-gpt-handoff: $($_.Exception.Message)" "ERROR"
        }
    }
}

# --- Cursor wake ---
$shouldWake = $false
if ($status -eq "AGUARDANDO_CURSOR" -or $status -eq "RESPONDIDO") {
    $shouldWake = $true
}
elseif ($proximo -eq "CURSOR") {
    $shouldWake = $true
}

if (-not $shouldWake) {
    if (-not $shouldInvokeGpt) {
        Write-WakeLog "Skip wake/gpt id=$id status=$status proximo=$proximo"
    }
    else {
        Write-WakeLog "Skip wake (GPT já disparado) id=$id status=$status"
    }
    exit 0
}

if ([string]::IsNullOrWhiteSpace($id)) {
    Write-WakeLog "Skip wake: id ausente no signal $SignalPath" "WARN"
    exit 0
}

# Anti-duplicata: mesmo id+status já em pending.jsonl
$dup = $false
if (Test-Path -LiteralPath $PendingPath) {
    $existing = Get-Content -LiteralPath $PendingPath -Encoding UTF8 -ErrorAction SilentlyContinue
    foreach ($line in $existing) {
        if ([string]::IsNullOrWhiteSpace($line)) { continue }
        try {
            $row = $line | ConvertFrom-Json
            $rid = ([string]$row.id).Trim().ToUpperInvariant()
            $rst = ([string]$row.status).Trim().ToUpperInvariant()
            if ($rid -eq $id -and $rst -eq $status) {
                $dup = $true
                break
            }
        }
        catch {
            # linha inválida — ignora
        }
    }
}

if ($dup) {
    Write-WakeLog "Dup skip id=$id status=$status"
    exit 0
}

$ts = (Get-Date).ToUniversalTime().ToString("o")
# signal relativo a docs/handoff quando possível; senão path absoluto
$signalRel = $SignalPath
$handoffPrefix = $HandoffDir.TrimEnd('\') + '\'
if ($SignalPath.StartsWith($handoffPrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
    $signalRel = $SignalPath.Substring($handoffPrefix.Length) -replace '\\', '/'
}

$event = [ordered]@{
    id     = $id
    status = $status
    signal = $signalRel
    ts     = $ts
}

$jsonLine = ($event | ConvertTo-Json -Compress -Depth 4)
Add-Content -LiteralPath $PendingPath -Value $jsonLine -Encoding UTF8
Set-Content -LiteralPath $NeedWakePath -Value $id -Encoding UTF8 -NoNewline

Write-WakeLog "Wake enfileirado id=$id status=$status signal=$signalRel"

# Follow-up API no coordenador (não bloqueia Codex / watcher)
if (Test-Path -LiteralPath $WakeApiScript) {
    try {
        $apiArgs = "-NoProfile -ExecutionPolicy Bypass -File `"$WakeApiScript`" -ProjectRoot `"$ProjectRoot`" -Id `"$id`" -Status `"$status`" -SignalPath `"$SignalPath`""
        Start-Process -FilePath "powershell.exe" -ArgumentList $apiArgs -WorkingDirectory $ProjectRoot -WindowStyle Hidden | Out-Null
        Write-WakeLog "Wake API followup disparado em background id=$id status=$status"
    }
    catch {
        Write-WakeLog "Falha ao iniciar wake-cursor-followup: $($_.Exception.Message)" "ERROR"
    }
}
else {
    Write-WakeLog "Wake API script ausente: $WakeApiScript" "WARN"
}

exit 0
