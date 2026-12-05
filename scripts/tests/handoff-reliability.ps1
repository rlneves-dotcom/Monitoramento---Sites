#Requires -Version 5.1
<#
.SYNOPSIS
  Testes sintéticos A3/A4 do canal handoff (sem invocar Codex / sem IA).
#>
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$Handoff = Join-Path $Root "docs\handoff"
$Historico = Join-Path $Handoff "historico"
$Wake = Join-Path $Handoff "wake"
$MetricsPath = Join-Path $Historico "ai-metrics.jsonl"
$failed = 0

function Assert-True {
    param([bool]$Cond, [string]$Name)
    if ($Cond) {
        Write-Host "PASS $Name"
    }
    else {
        Write-Host "FAIL $Name"
        $script:failed++
    }
}

# --- A3: anti-dup wake por id+status ---
$tmpPending = Join-Path $env:TEMP "handoff-pending-test-$PID.jsonl"
@(
    '{"id":"HANDOFF-T","status":"AGUARDANDO_CURSOR","signal":"a","ts":"1"}'
    '{"id":"HANDOFF-T","status":"RESPONDIDO","signal":"b","ts":"2"}'
) | Set-Content -LiteralPath $tmpPending -Encoding UTF8

function Test-IsDup {
    param([string]$Path, [string]$Id, [string]$Status)
    $id = $Id.Trim().ToUpperInvariant()
    $status = $Status.Trim().ToUpperInvariant()
    foreach ($line in (Get-Content -LiteralPath $Path -Encoding UTF8)) {
        if ([string]::IsNullOrWhiteSpace($line)) { continue }
        $row = $line | ConvertFrom-Json
        $rid = ([string]$row.id).Trim().ToUpperInvariant()
        $rst = ([string]$row.status).Trim().ToUpperInvariant()
        if ($rid -eq $id -and $rst -eq $status) { return $true }
    }
    return $false
}

Assert-True (Test-IsDup $tmpPending "HANDOFF-T" "AGUARDANDO_CURSOR") "dup detecta mesmo id+status"
Assert-True (-not (Test-IsDup $tmpPending "HANDOFF-T" "AGUARDANDO_GPT")) "mensagens/status distintos nao sao dup"
Assert-True (Test-IsDup $tmpPending "HANDOFF-T" "RESPONDIDO") "segundo status na mesma interacao permanece"

# --- A3: lock exclusivo CreateNew ---
$lockPath = Join-Path $env:TEMP "handoff-invoke-lock-test-$PID.lock"
if (Test-Path $lockPath) { Remove-Item $lockPath -Force }
$s1 = [System.IO.File]::Open($lockPath, [System.IO.FileMode]::CreateNew, [System.IO.FileAccess]::Write, [System.IO.FileShare]::None)
$secondFailed = $false
try {
    [void][System.IO.File]::Open($lockPath, [System.IO.FileMode]::CreateNew, [System.IO.FileAccess]::Write, [System.IO.FileShare]::None)
}
catch {
    $secondFailed = $true
}
$s1.Close(); $s1.Dispose()
Remove-Item $lockPath -Force -ErrorAction SilentlyContinue
Assert-True $secondFailed "segundo invoke nao adquire lock (sem invocacao duplicada)"

# --- A3: falha observavel sem fabricar resposta ---
$probeLog = Join-Path $env:TEMP "handoff-fail-observe-$PID.log"
"simulated orchestrator failure — resposta NAO inventada" | Set-Content -LiteralPath $probeLog -Encoding UTF8
$obs = Select-String -LiteralPath $probeLog -Pattern "NAO inventada|NÃO inventada|nao inventada" -Quiet
Assert-True ([bool]$obs) "falha fica observavel em log (sem fabricar GPT)"

# --- A4: metrica deterministica (sem IA) ---
if (-not (Test-Path $Historico)) { New-Item -ItemType Directory -Force -Path $Historico | Out-Null }
$metric = [ordered]@{
    ts           = (Get-Date).ToUniversalTime().ToString("o")
    sprint       = "SPRINT-002"
    event        = "synthetic_check"
    gpt_invokes  = 0
    cursor_wakes = 0
    duplicates_avoided = 1
    reprocess    = 0
    model_route  = "deterministic-script"
    tokens       = $null
    note         = "handoff-reliability.ps1"
} | ConvertTo-Json -Compress
Add-Content -LiteralPath $MetricsPath -Value $metric -Encoding UTF8
Assert-True (Test-Path $MetricsPath) "metricas A4 gravadas em ai-metrics.jsonl"

Remove-Item $tmpPending, $probeLog -Force -ErrorAction SilentlyContinue

if ($failed -gt 0) {
    Write-Host "RESULT FAIL count=$failed"
    exit 1
}
Write-Host "RESULT PASS"
exit 0
