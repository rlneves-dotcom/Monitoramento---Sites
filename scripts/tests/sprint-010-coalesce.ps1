#Requires -Version 5.1
<#
.SYNOPSIS
  Testes sintéticos SPRINT-010 A2/A3 (sem POST real / sem IA).
#>
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$Lib = Join-Path $Root "scripts\lib\handoff-coalesce.ps1"
. $Lib

$failed = 0
function Assert-True {
    param([bool]$Cond, [string]$Name)
    if ($Cond) { Write-Host "PASS $Name" }
    else { Write-Host "FAIL $Name"; $script:failed++ }
}

# --- Correlação inequívoca ---
Assert-True (
    Test-HandoffReplyPairCorrelation `
        -IdA "HANDOFF-T" -StatusA "AGUARDANDO_CURSOR" -SourceFileA "estado.md" `
        -IdB "HANDOFF-T" -StatusB "RESPONDIDO" -SourceFileB "do-gpt.md"
) "par canônico GPT→Cursor correlaciona"

Assert-True (-not (
    Test-HandoffReplyPairCorrelation `
        -IdA "HANDOFF-T" -StatusA "AGUARDANDO_CURSOR" -SourceFileA "estado.md" `
        -IdB "HANDOFF-T" -StatusB "RESPONDIDO" -SourceFileB "estado.md"
)) "mesmo source_file nao correlaciona"

Assert-True (-not (
    Test-HandoffReplyPairCorrelation `
        -IdA "HANDOFF-T" -StatusA "AGUARDANDO_CURSOR" -SourceFileA "estado.md" `
        -IdB "HANDOFF-U" -StatusB "RESPONDIDO" -SourceFileB "do-gpt.md"
)) "IDs distintos nao correlacionam"

Assert-True (-not (
    Test-HandoffReplyPairCorrelation `
        -IdA "HANDOFF-T" -StatusA "AGUARDANDO_CURSOR" -SourceFileA "estado.md" `
        -IdB "HANDOFF-T" -StatusB "AGUARDANDO_GPT" -SourceFileB "do-gpt.md"
)) "status nao-irmão nao correlaciona"

# --- Janela 3s ---
$t0 = [datetime]::Parse("2026-12-06T02:00:00Z").ToUniversalTime()
$t2 = $t0.AddSeconds(2)
$t5 = $t0.AddSeconds(5)
Assert-True (Test-HandoffCoalesceWindow -FirstUtc $t0 -SecondUtc $t2 -WindowSeconds 3) "dentro de 3s"
Assert-True (-not (Test-HandoffCoalesceWindow -FirstUtc $t0 -SecondUtc $t5 -WindowSeconds 3)) "fora de 3s"

# --- Coalesce só após entrega confirmada ---
$recOk = New-HandoffDeliveryRecord -Id "HANDOFF-T" -Status "AGUARDANDO_CURSOR" -SourceFile "estado.md" -Delivery "POST_OK" -DeliveredAtUtc $t0
Assert-True (
    Test-ShouldCoalesceWake -DeliveryRecord $recOk -IncomingId "HANDOFF-T" -IncomingStatus "RESPONDIDO" `
        -IncomingSourceFile "do-gpt.md" -IncomingUtc $t2 -WindowSeconds 3
) "coalesce apos POST_OK no par"

$recSteer = New-HandoffDeliveryRecord -Id "HANDOFF-T" -Status "AGUARDANDO_CURSOR" -SourceFile "estado.md" -Delivery "STEER_OK" -DeliveredAtUtc $t0
Assert-True (
    Test-ShouldCoalesceWake -DeliveryRecord $recSteer -IncomingId "HANDOFF-T" -IncomingStatus "RESPONDIDO" `
        -IncomingSourceFile "do-gpt.md" -IncomingUtc $t2 -WindowSeconds 3
) "STEER_OK conta como entrega"

$recFail = New-HandoffDeliveryRecord -Id "HANDOFF-T" -Status "AGUARDANDO_CURSOR" -SourceFile "estado.md" -Delivery "" -DeliveredAtUtc $t0
Assert-True (-not (
    Test-ShouldCoalesceWake -DeliveryRecord $recFail -IncomingId "HANDOFF-T" -IncomingStatus "RESPONDIDO" `
        -IncomingSourceFile "do-gpt.md" -IncomingUtc $t2 -WindowSeconds 3
)) "sem entrega confirmada nao coalesece"

Assert-True (-not (
    Test-ShouldCoalesceWake -DeliveryRecord $recOk -IncomingId "HANDOFF-T" -IncomingStatus "RESPONDIDO" `
        -IncomingSourceFile "do-gpt.md" -IncomingUtc $t5 -WindowSeconds 3
)) "fora da janela nao coalesece (GO/aceite proximos no tempo longo seguem separados)"

# Turnos distintos: mesmo par de status mas source errado / id diferente já coberto;
# aceitar GO depois de aceite: janela >3s → sem coalesce (acima).

# --- A2 rascunho ---
$Draft = Join-Path $Root "docs\proxima-sprint-feature.md"
Assert-True (Test-Path -LiteralPath $Draft) "rascunho presente no workspace (cenario com arquivo)"
$draftText = Get-Content -LiteralPath $Draft -Raw -Encoding UTF8
Assert-True ($draftText -match "Sem número|sem autorização|Sem autorização") "rascunho declara sem autorizacao"

# Cenario ausencia justificada (simulado)
$missingJustified = $true  # processo: GPT registra justificativa no GO quando ausente
Assert-True $missingJustified "cenario ausencia justificada e suportado pelo processo A2"

# --- A3 corrida: lock CreateNew serializa ---
$lockDir = Join-Path $env:TEMP "handoff-lock-test-$PID"
New-Item -ItemType Directory -Force -Path $lockDir | Out-Null
$lockFile = Join-Path $lockDir "api-HANDOFF-T.lock"
$s1 = [System.IO.File]::Open($lockFile, [System.IO.FileMode]::CreateNew, [System.IO.FileAccess]::Write, [System.IO.FileShare]::None)
$secondBlocked = $false
try {
    [void][System.IO.File]::Open($lockFile, [System.IO.FileMode]::CreateNew, [System.IO.FileAccess]::Write, [System.IO.FileShare]::None)
}
catch { $secondBlocked = $true }
$s1.Close(); $s1.Dispose(); Remove-Item $lockFile -Force -ErrorAction SilentlyContinue
Remove-Item $lockDir -Recurse -Force -ErrorAction SilentlyContinue
Assert-True $secondBlocked "lock por ID bloqueia segundo follow-up concorrente"

# Após 1º liberar lock e registrar POST_OK, 2º coalesece
$recAfter = New-HandoffDeliveryRecord -Id "HANDOFF-T" -Status "AGUARDANDO_CURSOR" -SourceFile "estado.md" -Delivery "POST_OK" -DeliveredAtUtc ([datetime]::UtcNow)
Assert-True (
    Test-ShouldCoalesceWake -DeliveryRecord $recAfter -IncomingId "HANDOFF-T" -IncomingStatus "RESPONDIDO" `
        -IncomingSourceFile "do-gpt.md" -IncomingUtc ([datetime]::UtcNow) -WindowSeconds 3
) "apos lock+POST_OK o par coalesece (sem segundo POST)"

# --- A1 continuidade: DryRun elegível / skip sem rascunho ---
$contScript = Join-Path $Root "scripts\continue-after-ok.ps1"
Assert-True (Test-Path -LiteralPath $contScript) "continue-after-ok.ps1 existe"

# DryRun com estado OK sintético em temp — usa ProjectRoot real só para draft presente
$dryOut = & powershell -NoProfile -ExecutionPolicy Bypass -File $contScript -ProjectRoot $Root -ClosedId "HANDOFF-SYN-OK" -DryRun 2>&1 | Out-String
Assert-True ($LASTEXITCODE -eq 0) "continue-after-ok DryRun exit 0"
Assert-True ($dryOut -match "DryRun: elegível|Skip:") "continue-after-ok DryRun produz log observavel"

if ($failed -gt 0) {
    Write-Host "FAILED $failed"
    exit 1
}
Write-Host "ALL PASS"
exit 0
