#Requires -Version 5.1
<#
.SYNOPSIS
  Registra metrica deterministica de uso de IA/handoff (A4). Sem estimativa ficticia.
#>
[CmdletBinding()]
param(
    [string]$ProjectRoot = "",
    [string]$Event = "manual",
    [int]$GptInvokes = 0,
    [int]$CursorWakes = 0,
    [int]$DuplicatesAvoided = 0,
    [int]$Reprocess = 0,
    [string]$ModelRoute = "unavailable",
    [string]$Sprint = "SPRINT-002",
    [string]$Note = ""
)

if ([string]::IsNullOrWhiteSpace($ProjectRoot)) {
    $ProjectRoot = Split-Path -Parent $PSScriptRoot
}

$Historico = Join-Path $ProjectRoot "docs\handoff\historico"
if (-not (Test-Path $Historico)) {
    New-Item -ItemType Directory -Force -Path $Historico | Out-Null
}
$path = Join-Path $Historico "ai-metrics.jsonl"
$row = [ordered]@{
    ts                 = (Get-Date).ToUniversalTime().ToString("o")
    sprint             = $Sprint
    event              = $Event
    gpt_invokes        = $GptInvokes
    cursor_wakes       = $CursorWakes
    duplicates_avoided = $DuplicatesAvoided
    reprocess          = $Reprocess
    model_route        = $ModelRoute
    tokens             = $null
    tokens_note        = "telemetria de tokens indisponivel nesta ferramenta"
    note               = $Note
} | ConvertTo-Json -Compress
Add-Content -LiteralPath $path -Value $row -Encoding UTF8
Write-Output $path
