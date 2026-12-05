#Requires -Version 5.1
<#
.SYNOPSIS
  Inspeciona (e opcionalmente acusa) a fila de wake do handoff.

.DESCRIPTION
  Se docs\handoff\wake\NEED_WAKE existir, imprime JSON com needWake=true,
  pending[] e latest. Caso contrário needWake=false.
  Com -Ack: move pending.jsonl para historico\wake-acked-*.jsonl e remove NEED_WAKE.

.PARAMETER ProjectRoot
  Raiz do projeto (default: pai de scripts\).

.PARAMETER Ack
  Consome a fila após o Cursor processar.
#>

[CmdletBinding()]
param(
    [string]$ProjectRoot = "",
    [switch]$Ack
)

$ErrorActionPreference = "Stop"

if ([string]::IsNullOrWhiteSpace($ProjectRoot)) {
    $ProjectRoot = Split-Path -Parent $PSScriptRoot
}

$HandoffDir = Join-Path $ProjectRoot "docs\handoff"
$WakeDir = Join-Path $HandoffDir "wake"
$HistoricoDir = Join-Path $HandoffDir "historico"
$PendingPath = Join-Path $WakeDir "pending.jsonl"
$NeedWakePath = Join-Path $WakeDir "NEED_WAKE"

if (-not (Test-Path -LiteralPath $NeedWakePath)) {
    Write-Output '{"needWake":false}'
    exit 0
}

$pending = New-Object System.Collections.ArrayList
if (Test-Path -LiteralPath $PendingPath) {
    foreach ($line in (Get-Content -LiteralPath $PendingPath -Encoding UTF8 -ErrorAction SilentlyContinue)) {
        if ([string]::IsNullOrWhiteSpace($line)) { continue }
        try {
            [void]$pending.Add(($line | ConvertFrom-Json))
        }
        catch { }
    }
}

$latest = $null
if ($pending.Count -gt 0) {
    $latest = $pending[$pending.Count - 1]
}
else {
    $markerId = (Get-Content -LiteralPath $NeedWakePath -Raw -Encoding UTF8).Trim()
    if (-not [string]::IsNullOrWhiteSpace($markerId)) {
        $latest = [pscustomobject]@{
            id     = $markerId
            status = ""
            signal = ""
            ts     = ""
        }
    }
}

# JSON estável: pending sempre array; latest sempre objeto ou null
if ($pending.Count -eq 0) {
    $pendingJson = "[]"
}
elseif ($pending.Count -eq 1) {
    $pendingJson = "[" + ($pending[0] | ConvertTo-Json -Compress -Depth 6) + "]"
}
else {
    $pendingJson = ($pending.ToArray() | ConvertTo-Json -Compress -Depth 6)
}

$latestJson = if ($null -eq $latest) { "null" } else { ($latest | ConvertTo-Json -Compress -Depth 6) }
Write-Output ('{"needWake":true,"pending":' + $pendingJson + ',"latest":' + $latestJson + '}')

if ($Ack) {
    if (-not (Test-Path -LiteralPath $HistoricoDir)) {
        New-Item -ItemType Directory -Force -Path $HistoricoDir | Out-Null
    }
    $stamp = Get-Date -Format "yyyyMMdd-HHmmssfff"
    $ackedPath = Join-Path $HistoricoDir "wake-acked-$stamp.jsonl"
    if (Test-Path -LiteralPath $PendingPath) {
        Move-Item -LiteralPath $PendingPath -Destination $ackedPath -Force
    }
    else {
        Set-Content -LiteralPath $ackedPath -Value "" -Encoding UTF8
    }
    Remove-Item -LiteralPath $NeedWakePath -Force -ErrorAction SilentlyContinue
}

exit 0
