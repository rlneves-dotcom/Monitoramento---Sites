#Requires -Version 5.1
<#
.SYNOPSIS
  Testes sintéticos SPRINT-081 — limiar≠veto, parada admin sem reabrir A1,
  fila baixa/vazia, dívida/bloqueio, rascunho válido.
#>
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
. (Join-Path $Root "scripts\lib\handoff-continuity.ps1")

$failed = 0
function Assert-True {
    param([bool]$Cond, [string]$Name)
    if ($Cond) { Write-Host "PASS $Name" }
    else { Write-Host "FAIL $Name"; $script:failed++ }
}

# --- Contrato limiar ---
Assert-True (-not (Test-QueueThresholdIsVeto -CandidateCount 0)) "limiar 0 nao e veto"
Assert-True (-not (Test-QueueThresholdIsVeto -CandidateCount 3)) "limiar 3 nao e veto"
Assert-True (-not (Test-QueueThresholdIsVeto -CandidateCount 6)) "limiar 6 nao e veto"

$backlogCount = Get-BacklogOpenCandidateCount -ProjectRoot $Root
Assert-True ($backlogCount -ge 4) "fila atual reporta >=4 candidatas abertas (got $backlogCount)"

# --- Classificacao do-gpt ---
$adminStop = @"
## Decisao
Encerrar a continuidade administrativa com OK. A fila tem tres candidatas e o marco de Renato exige repor.
Sem documento de sprint e sem GO.
"@
Assert-True (Test-DoGptIsAdminStopWithoutSprint -DoGptText $adminStop) "OK admin e parada sem sprint"

$productOk = @"
## Decisao
Aceite explicito de produto da mesma versao entregue (SHA abc). APROVADO.
Sucessor no rascunho permanece sem GO.
"@
Assert-True (-not (Test-DoGptIsAdminStopWithoutSprint -DoGptText $productOk)) "aceite de produto nao e parada admin"

$goSprint = @"
## Decisao
SPRINT-081 ACORDADA. GO de implementacao explicito. Ver docs/175-sprint-081-saneamento-fila.md.
"@
Assert-True (-not (Test-DoGptIsAdminStopWithoutSprint -DoGptText $goSprint)) "GO/ACORDADA nao e parada admin"

# --- Fingerprint / identical ---
$fp1 = Get-AdminStopFingerprint -DraftText "rascunho A" -DebtStatus "AUSENTE" -BlockStatus "AUSENTE"
$fp2 = Get-AdminStopFingerprint -DraftText "rascunho A" -DebtStatus "AUSENTE" -BlockStatus "AUSENTE"
$fp3 = Get-AdminStopFingerprint -DraftText "rascunho B" -DebtStatus "AUSENTE" -BlockStatus "AUSENTE"
Assert-True ($fp1 -eq $fp2) "fingerprint estavel para mesmo contexto"
Assert-True ($fp1 -ne $fp3) "fingerprint muda com rascunho"

# --- Parse scripts alterados ---
foreach ($rel in @(
        "scripts\lib\handoff-continuity.ps1",
        "scripts\continue-after-ok.ps1",
        "scripts\invoke-gpt-handoff.ps1"
    )) {
    $errs = $null; $tok = $null
    $null = [System.Management.Automation.Language.Parser]::ParseFile((Join-Path $Root $rel), [ref]$tok, [ref]$errs)
    Assert-True ($null -eq $errs -or $errs.Count -eq 0) ("parse OK " + [IO.Path]::GetFileName($rel))
}

$cont = Join-Path $Root "scripts\continue-after-ok.ps1"

function New-SynthRoot {
    $tmp = Join-Path ([IO.Path]::GetTempPath()) ("sprint081-" + [guid]::NewGuid().ToString("N"))
    New-Item -ItemType Directory -Force -Path (Join-Path $tmp "docs\handoff\historico") | Out-Null
    New-Item -ItemType Directory -Force -Path (Join-Path $tmp "docs\handoff\wake") | Out-Null
    New-Item -ItemType Directory -Force -Path (Join-Path $tmp "docs") | Out-Null
    New-Item -ItemType Directory -Force -Path (Join-Path $tmp "scripts") | Out-Null
    return $tmp
}

# --- Fila baixa + rascunho valido + aceite produto → elegivel (DryRun) ---
$tmpLow = New-SynthRoot
@"
# Estado
id: HANDOFF-SYN-081A
status: OK
ultimo_autor: CURSOR
proximo_responsavel: NENHUM
"@ | Set-Content (Join-Path $tmpLow "docs\handoff\estado.md") -Encoding UTF8
@"
## Decisao
Aceite explicito de produto da mesma versao. APROVADO.
"@ | Set-Content (Join-Path $tmpLow "docs\handoff\do-gpt.md") -Encoding UTF8
"# Rascunho elegivel`nObjetivo: atalho local" | Set-Content (Join-Path $tmpLow "docs\proxima-sprint-feature.md") -Encoding UTF8
@"
| Ordem | Candidata | Objetivo |
|---|---|---|
| 1 | A | x |
| 2 | B | y |
| 3 | C | z |
"@ | Set-Content (Join-Path $tmpLow "docs\backlog-candidatas-feature.md") -Encoding UTF8
$outLow = & powershell -NoProfile -ExecutionPolicy Bypass -File $cont -ProjectRoot $tmpLow -ClosedId "HANDOFF-SYN-081A" -DryRun 2>&1 | Out-String
Assert-True ($LASTEXITCODE -eq 0) "fila baixa DryRun exit 0"
Assert-True ($outLow -match "eleg") "fila baixa com rascunho elegivel segue A1"
Remove-Item $tmpLow -Recurse -Force -ErrorAction SilentlyContinue

# --- Fila vazia (sem rascunho) → skip ---
$tmpEmpty = New-SynthRoot
@"
# Estado
id: HANDOFF-SYN-081B
status: OK
"@ | Set-Content (Join-Path $tmpEmpty "docs\handoff\estado.md") -Encoding UTF8
$outEmpty = & powershell -NoProfile -ExecutionPolicy Bypass -File $cont -ProjectRoot $tmpEmpty -ClosedId "HANDOFF-SYN-081B" 2>&1 | Out-String
Assert-True ($LASTEXITCODE -eq 0) "sem rascunho exit 0"
Assert-True ($outEmpty -match "SEM_RASCUNHO|ausente") "fila/rascunho ausente registra skip"
Remove-Item $tmpEmpty -Recurse -Force -ErrorAction SilentlyContinue

# --- Divida bloqueante → skip ---
$tmpDebt = New-SynthRoot
@"
# Estado
id: HANDOFF-SYN-081C
status: OK
"@ | Set-Content (Join-Path $tmpDebt "docs\handoff\estado.md") -Encoding UTF8
"# Rascunho`nObjetivo: x" | Set-Content (Join-Path $tmpDebt "docs\proxima-sprint-feature.md") -Encoding UTF8
"Divida aberta bloqueia feature" | Set-Content (Join-Path $tmpDebt "docs\divida-tecnica-aberta.md") -Encoding UTF8
$outDebt = & powershell -NoProfile -ExecutionPolicy Bypass -File $cont -ProjectRoot $tmpDebt -ClosedId "HANDOFF-SYN-081C" 2>&1 | Out-String
Assert-True ($LASTEXITCODE -eq 0) "divida exit 0"
$lcDebt = ""
$lcDebtPath = Join-Path $tmpDebt "docs\handoff\wake\last-continuity.json"
if (Test-Path $lcDebtPath) { $lcDebt = Get-Content $lcDebtPath -Raw -Encoding UTF8 }
Assert-True (($outDebt -match "d[ií]vida") -or ($lcDebt -match "SKIP_DIVIDA")) "divida bloqueante skip"
Remove-Item $tmpDebt -Recurse -Force -ErrorAction SilentlyContinue

# --- BLOQUEIO → skip ---
$tmpBlock = New-SynthRoot
@"
# Estado
id: HANDOFF-SYN-081D
status: OK
"@ | Set-Content (Join-Path $tmpBlock "docs\handoff\estado.md") -Encoding UTF8
"# Rascunho`nObjetivo: x" | Set-Content (Join-Path $tmpBlock "docs\proxima-sprint-feature.md") -Encoding UTF8
"bloqueio" | Set-Content (Join-Path $tmpBlock "docs\handoff\BLOQUEIO") -Encoding UTF8
$outBlock = & powershell -NoProfile -ExecutionPolicy Bypass -File $cont -ProjectRoot $tmpBlock -ClosedId "HANDOFF-SYN-081D" 2>&1 | Out-String
Assert-True ($LASTEXITCODE -eq 0) "bloqueio exit 0"
Assert-True ($outBlock -match "BLOQUEIO|SKIP_BLOQUEIO") "BLOQUEIO skip"
Remove-Item $tmpBlock -Recurse -Force -ErrorAction SilentlyContinue

# --- Rascunho valido preservado + parada admin nao reabre A1 ---
$tmpAdmin = New-SynthRoot
@"
# Estado
id: HANDOFF-SYN-081E
status: OK
"@ | Set-Content (Join-Path $tmpAdmin "docs\handoff\estado.md") -Encoding UTF8
@"
## Decisao
Encerrar a continuidade administrativa com OK. A fila tem tres candidatas.
Sem documento de sprint.
"@ | Set-Content (Join-Path $tmpAdmin "docs\handoff\do-gpt.md") -Encoding UTF8
$draftText = "# Rascunho sucessor preservado`nObjetivo: conclusao caixa avisos`nNao constitui GO."
Set-Content (Join-Path $tmpAdmin "docs\proxima-sprint-feature.md") -Value $draftText -Encoding UTF8
$outAdmin = & powershell -NoProfile -ExecutionPolicy Bypass -File $cont -ProjectRoot $tmpAdmin -ClosedId "HANDOFF-SYN-081E" 2>&1 | Out-String
Assert-True ($LASTEXITCODE -eq 0) "parada admin exit 0"
Assert-True ($outAdmin -match "SKIP_PARADA_ADMIN|parada administrativa") "parada admin nao reabre A1"
$draftAfter = Get-Content (Join-Path $tmpAdmin "docs\proxima-sprint-feature.md") -Raw -Encoding UTF8
Assert-True ($draftAfter -match "conclusao caixa avisos") "rascunho sucessor preservado apos skip"
$fpFile = Join-Path $tmpAdmin "docs\handoff\wake\last-admin-stop.json"
Assert-True (Test-Path $fpFile) "fingerprint de parada admin gravado"
Remove-Item $tmpAdmin -Recurse -Force -ErrorAction SilentlyContinue

# --- Prompt A1 menciona limiar ≠ veto ---
$invoke = Get-Content (Join-Path $Root "scripts\invoke-gpt-handoff.ps1") -Raw -Encoding UTF8
Assert-True ($invoke -match 'aviso de reposi[cç][aã]o|N[AÃ]O veto|nao veto') "prompt A1 limiar≠veto"
$contSrc = Get-Content (Join-Path $Root "scripts\continue-after-ok.ps1") -Raw -Encoding UTF8
Assert-True ($contSrc -match 'SKIP_PARADA_ADMIN') "continue-after-ok tem SKIP_PARADA_ADMIN"

if ($failed -gt 0) {
    Write-Host "FAILED $failed"
    exit 1
}
Write-Host "ALL PASS"
exit 0
