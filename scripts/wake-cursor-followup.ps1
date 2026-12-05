#Requires -Version 5.1
<#
.SYNOPSIS
  Dispara follow-up no Project Cursor (Cloud Agents API) quando há NEED_WAKE.

.DESCRIPTION
  Lê a User API Key de docs\handoff\wake\.cursor-api-key (ou .cursor-api-key.txt)
  ou da env CURSOR_API_KEY. POST /v1/agents/<coordinatorBcId>/runs com Bearer.
  Anti-duplicata por id+status nos últimos DedupMinutes. Log em
  docs\handoff\historico\wake-api.log (nunca grava a key).

.PARAMETER ProjectRoot
  Raiz do projeto.

.PARAMETER Id
  Handoff id (ex.: HANDOFF-PROD-006).

.PARAMETER Status
  Status do signal (ex.: AGUARDANDO_CURSOR).

.PARAMETER SignalPath
  Path do signal (só para log).

.PARAMETER AgentId
  bcId do coordenador (default: Project atual).

.PARAMETER DedupMinutes
  Janela anti-duplicata (default 10).

.PARAMETER DryRun
  Valida key/path/body e loga sem POST.
#>

[CmdletBinding()]
param(
    [string]$ProjectRoot = "",
    [string]$Id = "",
    [string]$Status = "",
    [string]$SignalPath = "",
    [string]$AgentId = "bc-fc3ebf10-94af-4b55-8a9a-647b6d97e1da",
    [int]$DedupMinutes = 10,
    [switch]$DryRun
)

$ErrorActionPreference = "Stop"

if ([string]::IsNullOrWhiteSpace($ProjectRoot)) {
    $ProjectRoot = Split-Path -Parent $PSScriptRoot
}

$HandoffDir = Join-Path $ProjectRoot "docs\handoff"
$WakeDir = Join-Path $HandoffDir "wake"
$HistoricoDir = Join-Path $HandoffDir "historico"
$LogPath = Join-Path $HistoricoDir "wake-api.log"
$DedupPath = Join-Path $WakeDir "api-followup-dedup.json"
$KeyPathPrimary = Join-Path $WakeDir ".cursor-api-key"
$KeyPathFallback = Join-Path $WakeDir ".cursor-api-key.txt"

foreach ($dir in @($WakeDir, $HistoricoDir)) {
    if (-not (Test-Path -LiteralPath $dir)) {
        New-Item -ItemType Directory -Force -Path $dir | Out-Null
    }
}

function Write-ApiWakeLog {
    param([string]$Message, [string]$Level = "INFO")
    $ts = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $line = "[$ts] [$Level] $Message"
    Add-Content -LiteralPath $LogPath -Value $line -Encoding UTF8
    Write-Host $line
}

function Get-ApiKey {
    if (-not [string]::IsNullOrWhiteSpace($env:CURSOR_API_KEY)) {
        return @{ Key = $env:CURSOR_API_KEY.Trim(); Source = "env:CURSOR_API_KEY" }
    }
    foreach ($p in @($KeyPathPrimary, $KeyPathFallback)) {
        if (Test-Path -LiteralPath $p) {
            $raw = (Get-Content -LiteralPath $p -TotalCount 1 -ErrorAction Stop)
            if ($null -eq $raw) { continue }
            $k = ([string]$raw).Trim()
            if ($k.Length -gt 0) {
                return @{ Key = $k; Source = (Split-Path -Leaf $p) }
            }
        }
    }
    return $null
}

function Read-DedupState {
    if (-not (Test-Path -LiteralPath $DedupPath)) {
        return @{}
    }
    try {
        $obj = Get-Content -LiteralPath $DedupPath -Raw -Encoding UTF8 | ConvertFrom-Json
        $map = @{}
        if ($null -ne $obj) {
            $obj.PSObject.Properties | ForEach-Object {
                $map[$_.Name] = [string]$_.Value
            }
        }
        return $map
    }
    catch {
        Write-ApiWakeLog "Dedup state ilegível — reiniciando: $($_.Exception.Message)" "WARN"
        return @{}
    }
}

function Save-DedupState {
    param([hashtable]$Map)
    $ordered = [ordered]@{}
    foreach ($k in ($Map.Keys | Sort-Object)) {
        $ordered[$k] = $Map[$k]
    }
    $json = ($ordered | ConvertTo-Json -Compress)
    $tmp = "$DedupPath.tmp"
    Set-Content -LiteralPath $tmp -Value $json -Encoding UTF8
    Move-Item -LiteralPath $tmp -Destination $DedupPath -Force
}

$id = ([string]$Id).Trim().ToUpperInvariant()
$status = ([string]$Status).Trim().ToUpperInvariant()
if ([string]::IsNullOrWhiteSpace($id)) { $id = "UNKNOWN" }
if ([string]::IsNullOrWhiteSpace($status)) { $status = "UNKNOWN" }
$dedupKey = "$id|$status"

$auth = Get-ApiKey
if ($null -eq $auth) {
    Write-ApiWakeLog "Skip: API key ausente (arquivo .cursor-api-key / .cursor-api-key.txt ou env CURSOR_API_KEY) id=$id status=$status" "WARN"
    exit 2
}

$dedup = Read-DedupState
if ($dedup.ContainsKey($dedupKey)) {
    try {
        $prev = [datetime]::Parse($dedup[$dedupKey], $null, [System.Globalization.DateTimeStyles]::RoundtripKind)
        $ageMin = ((Get-Date).ToUniversalTime() - $prev.ToUniversalTime()).TotalMinutes
        if ($ageMin -lt $DedupMinutes) {
            Write-ApiWakeLog "Dup skip api-followup key=$dedupKey ageMin=$([math]::Round($ageMin,1)) window=$DedupMinutes source=$($auth.Source)"
            exit 0
        }
    }
    catch {
        # timestamp inválido — segue
    }
}

$promptText = @"
Handoff wake (NEED_WAKE). id=$id status=$status.

Rode no PC Monitoramento - Sites (NÃO Eloevo):
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\Monitoramento - Sites\scripts\check-handoff-wake.ps1"

Se needWake:true: SendToAgent worker fixo para processar do-gpt.md + estado.md (sprint a sprint; sem gasto/produção sem OK Renato; sem CreateAgent); depois -Ack.
Se needWake:false: responda só needWake:false.
"@.Trim()

$bodyObj = @{
    prompt = @{
        text = $promptText
    }
}
$bodyJson = $bodyObj | ConvertTo-Json -Compress -Depth 5
$url = "https://api.cursor.com/v1/agents/$AgentId/runs"

Write-ApiWakeLog "Prepare followup agent=$AgentId id=$id status=$status dryRun=$DryRun keySource=$($auth.Source) url=$url"

if ($DryRun) {
    Write-ApiWakeLog "DryRun OK — POST não enviado. bodyChars=$($bodyJson.Length) dedupKey=$dedupKey"
    exit 0
}

$headers = @{
    Authorization  = "Bearer $($auth.Key)"
    "Content-Type" = "application/json"
}

try {
    # Evita vazar Authorization em erros verbosos
    $ProgressPreference = "SilentlyContinue"
    $resp = Invoke-RestMethod -Method Post -Uri $url -Headers $headers -Body $bodyJson -TimeoutSec 60
    $runId = $null
    if ($null -ne $resp.id) { $runId = [string]$resp.id }
    elseif ($null -ne $resp.runId) { $runId = [string]$resp.runId }
    elseif ($null -ne $resp.run -and $null -ne $resp.run.id) { $runId = [string]$resp.run.id }
    Write-ApiWakeLog "POST OK agent=$AgentId dedupKey=$dedupKey runId=$runId"
    $dedup[$dedupKey] = (Get-Date).ToUniversalTime().ToString("o")
    Save-DedupState -Map $dedup
    exit 0
}
catch {
    $code = ""
    if ($null -ne $_.Exception.Response -and $null -ne $_.Exception.Response.StatusCode) {
        $code = [int]$_.Exception.Response.StatusCode
    }
    $msg = $_.Exception.Message
    # Sanitiza qualquer vazamento acidental da key na mensagem
    if ($auth.Key.Length -gt 8) {
        $msg = $msg.Replace($auth.Key, "***")
    }
    if ($code -eq 409) {
        Write-ApiWakeLog "POST 409 agent_busy agent=$AgentId dedupKey=$dedupKey — tentando delivery=steer" "WARN"
        try {
            $steerBody = (@{
                    prompt   = @{ text = $promptText }
                    delivery = "steer"
                } | ConvertTo-Json -Compress -Depth 5)
            $resp2 = Invoke-RestMethod -Method Post -Uri $url -Headers $headers -Body $steerBody -TimeoutSec 60
            $del = ""
            if ($null -ne $resp2.delivery) { $del = [string]$resp2.delivery }
            Write-ApiWakeLog "STEER OK agent=$AgentId dedupKey=$dedupKey delivery=$del"
            $dedup[$dedupKey] = (Get-Date).ToUniversalTime().ToString("o")
            Save-DedupState -Map $dedup
            exit 0
        }
        catch {
            $msg2 = $_.Exception.Message
            if ($auth.Key.Length -gt 8) { $msg2 = $msg2.Replace($auth.Key, "***") }
            Write-ApiWakeLog "STEER FAIL agent=$AgentId dedupKey=$dedupKey err=$msg2" "ERROR"
            exit 5
        }
    }
    Write-ApiWakeLog "POST FAIL agent=$AgentId dedupKey=$dedupKey statusCode=$code err=$msg" "ERROR"
    exit 4
}
finally {
    # Limpa referência local
    $auth = $null
    $headers = $null
}
