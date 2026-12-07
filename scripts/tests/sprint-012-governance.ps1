#Requires -Version 5.1
<#
.SYNOPSIS
  Testes sintéticos SPRINT-012 — governança GO/entrega/OK + marcadores de rascunho.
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

# --- Docs / checklist ---
Assert-True (Test-Path (Join-Path $Root "docs\handoff\checklist-cursor.md")) "checklist-cursor.md existe"
$readme = Get-Content (Join-Path $Root "docs\handoff\README.md") -Raw -Encoding UTF8
Assert-True ($readme -match 'GO ≠ entrega ≠ OK|GO de implementação') "README documenta GO≠OK"
Assert-True ($readme -match 'AGUARDANDO_GPT') "README cita AGUARDANDO_GPT na entrega"

# --- GO não autoriza OK ---
$goOnly = @"
## Decisão
SPRINT-X ACORDADA. GO explícito de implementação local.
"@
Assert-True (-not (Test-MayCloseHandoffAsOk -DoGptText $goOnly -ClosingStatus "OK")) "GO sozinho nao permite OK"
Assert-True (Test-MayCloseHandoffAsOk -DoGptText $goOnly -ClosingStatus "AGUARDANDO_GPT") "entrega AGUARDANDO_GPT permitida apos GO"

$accept = @"
## Decisão
Aceite explícito de produto da mesma versão entregue. APROVADO.
"@
Assert-True (Test-MayCloseHandoffAsOk -DoGptText $accept -ClosingStatus "OK") "aceite explicito permite OK"

Assert-True (Test-TechnicalDeliveryStatus -ProposedStatus "AGUARDANDO_GPT") "entrega tecnica = AGUARDANDO_GPT"
Assert-True (-not (Test-TechnicalDeliveryStatus -ProposedStatus "OK")) "OK nao e status de entrega tecnica"

# --- Marcadores de rascunho ---
Assert-True (Test-DraftBlocksContinuity -DraftText "rascunho_consumido: SPRINT-011 materializada") "rascunho_consumido bloqueia"
Assert-True (Test-DraftBlocksContinuity -DraftText "adiar_encaminhamento: aguardar aceite SPRINT-012") "adiar_encaminhamento bloqueia"
Assert-True (Test-DraftBlocksContinuity -DraftText "nao encaminhar até autorização") "legado nao encaminhar bloqueia"
Assert-True (-not (Test-DraftBlocksContinuity -DraftText "# Rascunho elegivel`nObjetivo: foo")) "rascunho limpo nao bloqueia"

# --- Parse gate scripts alterados ---
foreach ($rel in @(
        "scripts\lib\handoff-continuity.ps1",
        "scripts\continue-after-ok.ps1",
        "scripts\invoke-gpt-handoff.ps1"
    )) {
    $errs = $null; $tok = $null
    $null = [System.Management.Automation.Language.Parser]::ParseFile((Join-Path $Root $rel), [ref]$tok, [ref]$errs)
    Assert-True ($null -eq $errs -or $errs.Count -eq 0) ("parse OK " + [IO.Path]::GetFileName($rel))
}

# --- Ciclo admin sintético (estados) ---
$cycle = @("PROPOSTA", "EM_REVISAO", "GO", "ENTREGA_AGUARDANDO_GPT", "ACEITE", "OK", "PROXIMA_PROPOSTA")
Assert-True ($cycle[3] -eq "ENTREGA_AGUARDANDO_GPT") "ciclo inclui entrega AGUARDANDO_GPT antes do OK"
Assert-True ($cycle.IndexOf("ENTREGA_AGUARDANDO_GPT") -lt $cycle.IndexOf("OK")) "entrega precede OK no ciclo"

# Temp: adiar_encaminhamento registra motivo no skip
$tmp = Join-Path ([IO.Path]::GetTempPath()) ("sprint012-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Force -Path (Join-Path $tmp "docs\handoff\historico") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $tmp "docs\handoff\wake") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $tmp "scripts") | Out-Null
@"
# Estado
id: HANDOFF-SYN-030
status: OK
ultimo_autor: CURSOR
proximo_responsavel: NENHUM
"@ | Set-Content (Join-Path $tmp "docs\handoff\estado.md") -Encoding UTF8
"adiar_encaminhamento: teste sprint-012 motivo especifico`n# rascunho" | Set-Content (Join-Path $tmp "docs\proxima-sprint-feature.md") -Encoding UTF8
# continue-after-ok precisa do lib no ProjectRoot? Ele usa $PSScriptRoot do script real
$cont = Join-Path $Root "scripts\continue-after-ok.ps1"
$out = & powershell -NoProfile -ExecutionPolicy Bypass -File $cont -ProjectRoot $tmp -ClosedId "HANDOFF-SYN-030" 2>&1 | Out-String
Assert-True ($LASTEXITCODE -eq 0) "skip adiar exit 0"
Assert-True ($out -match "adiar:") "log inclui motivo adiar"
$lc = Get-Content (Join-Path $tmp "docs\handoff\wake\last-continuity.json") -Raw -Encoding UTF8
Assert-True ($lc -match "SKIP_RASCUNHO_BLOQUEADO") "last-continuity skip adiar"
Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue

if ($failed -gt 0) {
    Write-Host "FAILED $failed"
    exit 1
}
Write-Host "ALL PASS"
exit 0
