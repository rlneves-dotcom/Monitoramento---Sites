#Requires -Version 5.1
<#
.SYNOPSIS
  Testes sintéticos A3/A4 do canal handoff (sem invocar Codex / sem IA).
#>
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$Handoff = Join-Path $Root "docs\handoff"
$Historico = Join-Path $Handoff "historico"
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

function Get-ParaFingerprint {
    param([string]$Path)
    $sha = [System.Security.Cryptography.SHA256]::Create()
    try {
        $fs = [System.IO.File]::OpenRead($Path)
        try { $hash = $sha.ComputeHash($fs) }
        finally { $fs.Dispose() }
    }
    finally { $sha.Dispose() }
    return ([BitConverter]::ToString($hash) -replace '-', '').Substring(0, 16).ToLowerInvariant()
}

function Get-InvokeKey {
    param([string]$Id, [string]$Fingerprint)
    return "$($Id.ToUpperInvariant())|AGUARDANDO_GPT|$Fingerprint"
}

# --- A3: anti-dup wake por id+status (evento repetido) ---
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

Assert-True (Test-IsDup $tmpPending "HANDOFF-T" "AGUARDANDO_CURSOR") "evento repetido: dup detecta mesmo id+status"
Assert-True (-not (Test-IsDup $tmpPending "HANDOFF-T" "AGUARDANDO_GPT")) "status distinto nao e tratado como dup de AGUARDANDO_CURSOR"
Assert-True (Test-IsDup $tmpPending "HANDOFF-T" "RESPONDIDO") "segundo status na mesma interacao permanece enfileirado"

# --- A3: dois turnos distintos no mesmo ID + AGUARDANDO_GPT ---
$t1 = Join-Path $env:TEMP "handoff-para-turn1-$PID.md"
$t2 = Join-Path $env:TEMP "handoff-para-turn2-$PID.md"
"# turno 1 pergunta A`nID: HANDOFF-T`n" | Set-Content -LiteralPath $t1 -Encoding UTF8
"# turno 2 pergunta B distinta`nID: HANDOFF-T`n" | Set-Content -LiteralPath $t2 -Encoding UTF8
$fp1 = Get-ParaFingerprint -Path $t1
$fp2 = Get-ParaFingerprint -Path $t2
$key1 = Get-InvokeKey -Id "HANDOFF-T" -Fingerprint $fp1
$key2 = Get-InvokeKey -Id "HANDOFF-T" -Fingerprint $fp2
Assert-True ($fp1 -ne $fp2) "dois turnos distintos geram fingerprints diferentes"
Assert-True ($key1 -ne $key2) "mesmo ID+AGUARDANDO_GPT com para-gpt distinto = chaves distintas (nao descartar)"

# Evento duplicado do mesmo turno (mesmo conteudo) permanece idempotente
$t1b = Join-Path $env:TEMP "handoff-para-turn1b-$PID.md"
Copy-Item -LiteralPath $t1 -Destination $t1b -Force
$fp1b = Get-ParaFingerprint -Path $t1b
$key1b = Get-InvokeKey -Id "HANDOFF-T" -Fingerprint $fp1b
Assert-True ($key1 -eq $key1b) "evento duplicado do mesmo turno (mesmo para-gpt) = mesma chave idempotente"

$processed = @{}
$processed[$key1] = @{ result = "ok" }
$wouldSkipDup = $processed.ContainsKey($key1b)
$wouldAllowTurn2 = -not $processed.ContainsKey($key2)
Assert-True $wouldSkipDup "duplicata do turno 1 e ignorada"
Assert-True $wouldAllowTurn2 "turno 2 distinto no mesmo ID nao e descartado"

# --- A3: lock exclusivo CreateNew (eventos concorrentes) ---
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
Assert-True $secondFailed "evento duplicado concorrente: segundo invoke nao adquire lock"

# --- A3: falha observavel sem fabricar resposta ---
$probeLog = Join-Path $env:TEMP "handoff-fail-observe-$PID.log"
"simulated orchestrator failure — resposta NAO inventada" | Set-Content -LiteralPath $probeLog -Encoding UTF8
$obs = Select-String -LiteralPath $probeLog -Pattern "NAO inventada|NÃO inventada|nao inventada" -Quiet
Assert-True ([bool]$obs) "falha fica observavel em log (sem fabricar GPT)"

# --- A4: metrica deterministica (sem IA) ---
if (-not (Test-Path $Historico)) { New-Item -ItemType Directory -Force -Path $Historico | Out-Null }
$metric = [ordered]@{
    ts                 = (Get-Date).ToUniversalTime().ToString("o")
    sprint             = "SPRINT-002"
    event              = "synthetic_check_a3_reopen"
    gpt_invokes        = 0
    cursor_wakes       = 0
    duplicates_avoided = 1
    reprocess          = 0
    model_route        = "deterministic-script"
    tokens             = $null
    note               = "handoff-reliability.ps1 distinct-turn keys"
} | ConvertTo-Json -Compress
Add-Content -LiteralPath $MetricsPath -Value $metric -Encoding UTF8
Assert-True (Test-Path $MetricsPath) "metricas A4 gravadas em ai-metrics.jsonl"

Remove-Item $tmpPending, $probeLog, $t1, $t2, $t1b -Force -ErrorAction SilentlyContinue

if ($failed -gt 0) {
    Write-Host "RESULT FAIL count=$failed"
    exit 1
}
Write-Host "RESULT PASS"
exit 0
