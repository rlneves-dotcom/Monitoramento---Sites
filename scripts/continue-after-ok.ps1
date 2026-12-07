#Requires -Version 5.1
<#
.SYNOPSIS
  Continuidade A1 após estado OK: avalia rascunho/dívida e encaminha AGUARDANDO_GPT
  para o orquestrador promover a próxima proposta — sem CreateAgent e sem Renato.

.DESCRIPTION
  Disparado pelo hook quando status=OK. Não grava proposta de feature sozinho
  (conteúdo é do GPT). Se elegível, escreve para-gpt de continuidade + estado
  AGUARDANDO_GPT e inicia invoke-gpt-handoff.ps1.
#>
[CmdletBinding()]
param(
    [string]$ProjectRoot = "",
    [string]$SignalPath = "",
    [string]$ClosedId = "",
    [switch]$DryRun
)

$ErrorActionPreference = "Stop"

if ([string]::IsNullOrWhiteSpace($ProjectRoot)) {
    $ProjectRoot = Split-Path -Parent $PSScriptRoot
}

$LibCont = Join-Path $PSScriptRoot "lib\handoff-continuity.ps1"
. $LibCont

$HandoffDir = Join-Path $ProjectRoot "docs\handoff"
$HistoricoDir = Join-Path $HandoffDir "historico"
$EstadoPath = Join-Path $HandoffDir "estado.md"
$ParaPath = Join-Path $HandoffDir "para-gpt.md"
$DraftPath = Join-Path $ProjectRoot "docs\proxima-sprint-feature.md"
$DebtPath = Join-Path $ProjectRoot "docs\divida-tecnica-aberta.md"
$BlockPath = Join-Path $HandoffDir "BLOQUEIO"
$LogPath = Join-Path $HistoricoDir "continuidade.log"
$InvokeScript = Join-Path $ProjectRoot "scripts\invoke-gpt-handoff.ps1"
$LastContPath = Join-Path $HandoffDir "wake\last-continuity.json"

foreach ($dir in @($HandoffDir, $HistoricoDir, (Join-Path $HandoffDir "wake"))) {
    if (-not (Test-Path -LiteralPath $dir)) {
        New-Item -ItemType Directory -Force -Path $dir | Out-Null
    }
}

function Write-ContLog {
    param([string]$Message, [string]$Level = "INFO")
    $ts = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $line = "[$ts] [$Level] $Message"
    Add-Content -LiteralPath $LogPath -Value $line -Encoding UTF8
    Write-Host $line
}

function Get-EstadoField {
    param([string]$Path, [string]$Name)
    if (-not (Test-Path -LiteralPath $Path)) { return "" }
    foreach ($line in Get-Content -LiteralPath $Path -Encoding UTF8) {
        if ($line -match ("^\s*" + [regex]::Escape($Name) + "\s*:\s*(.+)\s*$")) {
            return $Matches[1].Trim()
        }
    }
    return ""
}

function Write-AtomicText {
    param([string]$Path, [string]$Content)
    $tmp = "$Path.tmp"
    [System.IO.File]::WriteAllText($tmp, $Content, [System.Text.UTF8Encoding]::new($false))
    Move-Item -LiteralPath $tmp -Destination $Path -Force
}

$id = $ClosedId.Trim().ToUpperInvariant()
if ([string]::IsNullOrWhiteSpace($id)) {
    $id = (Get-EstadoField -Path $EstadoPath -Name "id").ToUpperInvariant()
}
$status = (Get-EstadoField -Path $EstadoPath -Name "status").ToUpperInvariant()

Write-ContLog "continue-after-ok start id=$id status=$status DryRun=$DryRun"

if ($status -ne "OK") {
    Write-ContLog "Skip: estado não é OK (status=$status)"
    exit 0
}

# Idempotência: não reabrir continuidade para o mesmo OK já processado
if (Test-Path -LiteralPath $LastContPath) {
    try {
        $prev = Get-Content -LiteralPath $LastContPath -Raw -Encoding UTF8 | ConvertFrom-Json
        if (([string]$prev.id).ToUpperInvariant() -eq $id -and ([string]$prev.result) -match "^(INVOKED|SKIP_)") {
            Write-ContLog "Skip: continuidade já registrada para id=$id result=$($prev.result)"
            exit 0
        }
    }
    catch { }
}

function Save-ContResult {
    param([string]$Result, [string]$Detail)
    $obj = [ordered]@{
        id        = $id
        result    = $Result
        detail    = $Detail
        at        = (Get-Date).ToUniversalTime().ToString("o")
    }
    $json = ($obj | ConvertTo-Json -Compress)
    $tmp = "$LastContPath.tmp"
    Set-Content -LiteralPath $tmp -Value $json -Encoding UTF8
    Move-Item -LiteralPath $tmp -Destination $LastContPath -Force
}

if (Test-Path -LiteralPath $BlockPath) {
    Write-ContLog "Skip: BLOQUEIO presente — parar e reportar" "WARN"
    Save-ContResult -Result "SKIP_BLOQUEIO" -Detail "BLOQUEIO file present"
    exit 0
}

if (Test-Path -LiteralPath $DebtPath) {
    $debt = Get-Content -LiteralPath $DebtPath -Raw -Encoding UTF8 -ErrorAction SilentlyContinue
    if ($debt -match "(?i)aberta|pendente|bloqueia\s+feature") {
        Write-ContLog "Skip: dívida técnica aberta — saneamento exclusivo" "WARN"
        Save-ContResult -Result "SKIP_DIVIDA" -Detail "divida-tecnica-aberta.md"
        exit 0
    }
}

if (-not (Test-Path -LiteralPath $DraftPath)) {
    Write-ContLog "Skip: proxima-sprint-feature.md ausente — GPT deve justificar no próximo GO" "WARN"
    Save-ContResult -Result "SKIP_SEM_RASCUNHO" -Detail "draft missing"
    exit 0
}

$draft = Get-Content -LiteralPath $DraftPath -Raw -Encoding UTF8
if (Test-DraftBlocksContinuity -DraftText $draft) {
    $reason = "draft blocked"
    if ($draft -match "(?im)^\s*adiar_encaminhamento\s*:\s*(.+)\s*$") {
        $reason = "adiar: " + $Matches[1].Trim()
    }
    elseif ($draft -match "(?im)^\s*rascunho_consumido\s*:\s*(.+)\s*$") {
        $reason = "consumido: " + $Matches[1].Trim()
    }
    Write-ContLog "Skip: rascunho bloqueia continuidade ($reason)" "WARN"
    Save-ContResult -Result "SKIP_RASCUNHO_BLOQUEADO" -Detail $reason
    exit 0
}

# SPRINT-081: limiar de fila NÃO veta continuidade; só avisa reposição no contexto.
$queueCount = Get-BacklogOpenCandidateCount -ProjectRoot $ProjectRoot
if (Test-QueueThresholdIsVeto -CandidateCount $queueCount) {
    Write-ContLog "Skip: limiar tratado como veto (não deveria ocorrer)" "ERROR"
    Save-ContResult -Result "SKIP_LIMIAR_VETO_BUG" -Detail "count=$queueCount"
    exit 0
}

# SPRINT-081: OK/ERRO administrativo sem sprint NÃO reabre A1 (evita loop 088–145).
# Próximo A1 só após OK de produto real (do-gpt com aceite/promoção), não após parada admin.
$DoGptPath = Join-Path $HandoffDir "do-gpt.md"
$doGptText = ""
if (Test-Path -LiteralPath $DoGptPath) {
    $doGptText = Get-Content -LiteralPath $DoGptPath -Raw -Encoding UTF8 -ErrorAction SilentlyContinue
}
$preCtx = Get-ContinuityAdminContext -ProjectRoot $ProjectRoot
if (Test-DoGptIsAdminStopWithoutSprint -DoGptText $doGptText) {
    $fp = Get-AdminStopFingerprint -DraftText $draft -DebtStatus $preCtx.DebtStatus -BlockStatus $preCtx.BlockStatus
    Save-AdminStopFingerprint -ProjectRoot $ProjectRoot -Fingerprint $fp -ClosedId $id -Detail "admin stop; A1 nao reabre"
    Write-ContLog "Skip: parada administrativa sem sprint — nao reabrir A1 (SPRINT-081) fingerprint=$fp" "WARN"
    Save-ContResult -Result "SKIP_PARADA_ADMIN" -Detail $fp
    exit 0
}

# Novo ciclo = novo ID HANDOFF-* (parsers de invoke/watch rejeitam CONTINUIDADE-*)
$nextId = Get-NextHandoffId -ClosedId $id
if (-not (Test-HandoffIdFormat -Id $nextId)) {
    Write-ContLog "ID de continuidade inválido: $nextId" "ERROR"
    Save-ContResult -Result "ERROR_BAD_ID" -Detail $nextId
    exit 4
}

$ctx = Get-ContinuityAdminContext -ProjectRoot $ProjectRoot
$now = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
$debtBlock = ""
if (-not [string]::IsNullOrWhiteSpace($ctx.DebtSnippet)) {
    $debtBlock = @"

### Dívida (trecho)
$($ctx.DebtSnippet)
"@
}
$para = @"
# Continuidade pós-aceite (A1) — automático
modo: CONTINUIDADE_ADMIN
ID: $nextId
Referência: $id encerrado OK
Data: $now (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: ORCHESTRATOR
proximo_responsavel: GPT

## Pedido
Sprint anterior ``$id`` encerrou com OK. Sem Renato no chat. Ciclo de continuidade = este ID ``$nextId`` (não abrir outro HANDOFF).

Contrato administrativo (A1) — SPRINT-081:
1. Avaliar o contexto mínimo embutido abaixo (rascunho, dívida/bloqueio, evidência, fila).
2. Se elegível (rascunho válido + sem dívida/bloqueio reais): atribuir número de sprint de produto (sugestão SPRINT-$(($ctx.NextSprintNum).ToString('000'))) e prefixo documental livre ≥ $($ctx.NextDocHint) (não reutilizar prefixos de evidência), materializar **apenas** ``docs/NN-sprint-….md`` (proposta), responder neste mesmo ID com ``do-gpt.md`` = proposta de revisão e ``estado.md`` = AGUARDANDO_CURSOR.
3. Limiar de três candidatas = **aviso de reposição** (planejamento GPT), **não veto**. Fila baixa com candidata/rascunho elegível → promover. Não exigir autorização humana ("Marco Renato") só por causa do limiar.
4. Bloqueio real (sem candidata legítima, dívida bloqueante, BLOQUEIO, marcador de rascunho): uma única parada com causa concreta em ``do-gpt.md`` e ``estado.md`` = OK. Reservar ``ERRO`` a falha de protocolo/execução. Não repetir a mesma avaliação idêntica.
5. Rascunho ≠ GO de execução. Sem CreateAgent, sem editar código de produto, sem gasto, wake 60 min intacto.

## Contexto mínimo verificável
- BLOQUEIO handoff: $($ctx.BlockStatus)
- Dívida técnica: $($ctx.DebtStatus)
- Evidência recente: $($ctx.EvidenceHint)
- Rascunho bloqueado pelo marcador: $($ctx.DraftBlocked)
- Candidatas abertas na fila: $queueCount (limiar ≤3 = aviso de reposição, não veto)

### Rascunho (docs/proxima-sprint-feature.md)
$($ctx.DraftSnippet)

### Evidência (trecho de $($ctx.EvidenceHint))
$($ctx.EvidenceSnippet)
$debtBlock

## Próxima ação
Responsável: GPT
Ação: Promover proposta de revisão neste ID ou justificar parada (``docs/handoff/continuidade-pos-aceite.md``).
"@

$estado = @"
# Estado do handoff
id: $nextId
status: AGUARDANDO_GPT
ultimo_autor: ORCHESTRATOR
proximo_responsavel: GPT
atualizado_em: $now (America/Sao_Paulo)
nota: Continuidade A1 (CONTINUIDADE_ADMIN) após OK de $id. Aguardando proposta de revisão ou justificativa.
"@

if ($DryRun) {
    Write-ContLog "DryRun: elegível para continuidade closed=$id next=$nextId (não grava/invoca)"
    Save-ContResult -Result "DRYRUN_ELIGIBLE" -Detail "would invoke GPT as $nextId"
    exit 0
}

Write-AtomicText -Path $ParaPath -Content $para
Write-AtomicText -Path $EstadoPath -Content $estado
Write-ContLog "Escrito para-gpt + estado AGUARDANDO_GPT (next=$nextId closed=$id)"

if (-not (Test-Path -LiteralPath $InvokeScript)) {
    Write-ContLog "Invoke script ausente: $InvokeScript" "ERROR"
    Save-ContResult -Result "ERROR_NO_INVOKE" -Detail $InvokeScript
    exit 2
}

try {
    $argLine = "-NoProfile -ExecutionPolicy Bypass -File `"$InvokeScript`" -ProjectRoot `"$ProjectRoot`""
    Start-Process -FilePath "powershell.exe" -ArgumentList $argLine -WorkingDirectory $ProjectRoot -WindowStyle Hidden | Out-Null
    Write-ContLog "invoke-gpt-handoff disparado em background"
    Save-ContResult -Result "INVOKED" -Detail $nextId
}
catch {
    Write-ContLog "Falha ao iniciar invoke: $($_.Exception.Message)" "ERROR"
    Save-ContResult -Result "ERROR_INVOKE" -Detail $_.Exception.Message
    exit 3
}

exit 0
