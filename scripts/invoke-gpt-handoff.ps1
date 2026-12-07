#Requires -Version 5.1
<#
.SYNOPSIS
  Acorda o GPT (via Codex CLI) quando o canal handoff está em AGUARDANDO_GPT.

.DESCRIPTION
  Lê para-gpt.md + estado.md + README do handoff, monta prompt curto e invoca
  `codex exec` em modo não-interativo no cwd do projeto.
  NÃO inventa resposta se Codex estiver ausente/não autenticado.
  Idempotência por ID em docs\handoff\.last-gpt-invoke.json.
  Log: docs\handoff\historico\codex-invoke.log

.PARAMETER ProjectRoot
  Raiz do projeto (default: pai de scripts\).

.PARAMETER SignalPath
  Signal JSON opcional (vindo do hook). Se omitido, lê estado.md.

.PARAMETER DryRun
  Monta o prompt e valida Codex/auth sem invocar nem alterar handoff.

.PARAMETER Force
  Ignora idempotência (reinvoca mesmo ID já processado).

.PARAMETER SkipProcessando
  Não marca estado PROCESSANDO_GPT antes do exec (útil em dry-run implícito).
#>

[CmdletBinding()]
param(
    [string]$ProjectRoot = "",
    [string]$SignalPath = "",
    [switch]$DryRun,
    [switch]$Force,
    [switch]$SkipProcessando
)

$ErrorActionPreference = "Stop"

if ([string]::IsNullOrWhiteSpace($ProjectRoot)) {
    $ProjectRoot = Split-Path -Parent $PSScriptRoot
}

$HandoffDir = Join-Path $ProjectRoot "docs\handoff"
$HistoricoDir = Join-Path $HandoffDir "historico"
$EstadoPath = Join-Path $HandoffDir "estado.md"
$ParaGptPath = Join-Path $HandoffDir "para-gpt.md"
$DoGptPath = Join-Path $HandoffDir "do-gpt.md"
$ReadmePath = Join-Path $HandoffDir "README.md"
$LastInvokePath = Join-Path $HandoffDir ".last-gpt-invoke.json"
$LogPath = Join-Path $HistoricoDir "codex-invoke.log"

foreach ($dir in @($HandoffDir, $HistoricoDir)) {
    if (-not (Test-Path -LiteralPath $dir)) {
        New-Item -ItemType Directory -Force -Path $dir | Out-Null
    }
}

function Write-InvokeLog {
    param([string]$Message, [string]$Level = "INFO")
    $ts = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $line = "[$ts] [$Level] $Message"
    Add-Content -LiteralPath $LogPath -Value $line -Encoding UTF8
    Write-Host $line
}

function Release-InvokeGuard {
    param(
        [AllowNull()]$Stream,
        [string]$Path,
        [string]$Key,
        [switch]$ClearInProgress
    )
    if ($null -ne $Stream) {
        try { $Stream.Close() } catch { }
        try { $Stream.Dispose() } catch { }
    }
    if (-not [string]::IsNullOrWhiteSpace($Path) -and (Test-Path -LiteralPath $Path)) {
        Remove-Item -LiteralPath $Path -Force -ErrorAction SilentlyContinue
    }
    if ($ClearInProgress -and -not [string]::IsNullOrWhiteSpace($Key)) {
        try {
            $st = Read-LastInvoke
            if ($st.processed.ContainsKey($Key)) {
                $prev = $st.processed[$Key]
                $r = ""
                if ($null -ne $prev.result) { $r = [string]$prev.result }
                if ($r -eq "in_progress") {
                    $st.processed.Remove($Key)
                    Save-LastInvoke -State $st
                }
            }
        }
        catch { }
    }
}

function Get-EstadoMeta {
    param([string]$Path)
    $text = ""
    if (Test-Path -LiteralPath $Path) {
        for ($i = 0; $i -lt 5; $i++) {
            try {
                $text = Get-Content -LiteralPath $Path -Raw -Encoding UTF8 -ErrorAction Stop
                break
            }
            catch {
                Start-Sleep -Milliseconds 120
            }
        }
    }
    $id = ""
    $status = ""
    $proximo = ""
    if ($text -match '(?im)^\s*id\s*:\s*(HANDOFF-[A-Z0-9-]+)\s*$') { $id = $Matches[1].ToUpper() }
    if ($text -match '(?im)^\s*status\s*:\s*([A-Z_]+)\s*$') { $status = $Matches[1].ToUpper() }
    if ($text -match '(?im)^\s*proximo_responsavel\s*:\s*([A-Z_]+)\s*$') { $proximo = $Matches[1].ToUpper() }
    return [pscustomobject]@{
        Id      = $id
        Status  = $status
        Proximo = $proximo
        Text    = $text
    }
}

function Read-LastInvoke {
    if (-not (Test-Path -LiteralPath $LastInvokePath)) {
        return [ordered]@{
            version    = 1
            updated_at = ""
            last_id    = ""
            last_key   = ""
            processed  = @{}
        }
    }
    try {
        $raw = Get-Content -LiteralPath $LastInvokePath -Raw -Encoding UTF8
        if ([string]::IsNullOrWhiteSpace($raw)) {
            return [ordered]@{ version = 1; updated_at = ""; last_id = ""; last_key = ""; processed = @{} }
        }
        $obj = $raw | ConvertFrom-Json
        $processed = @{}
        if ($null -ne $obj.processed) {
            $obj.processed.PSObject.Properties | ForEach-Object { $processed[$_.Name] = $_.Value }
        }
        return [ordered]@{
            version    = 1
            updated_at = [string]$obj.updated_at
            last_id    = [string]$obj.last_id
            last_key   = [string]$obj.last_key
            processed  = $processed
        }
    }
    catch {
        Write-InvokeLog "Falha ao ler .last-gpt-invoke.json: $($_.Exception.Message)" "WARN"
        return [ordered]@{ version = 1; updated_at = ""; last_id = ""; last_key = ""; processed = @{} }
    }
}

function Save-LastInvoke {
    param($State)
    $State.updated_at = (Get-Date).ToUniversalTime().ToString("o")
    $json = $State | ConvertTo-Json -Depth 8
    $tmp = "$LastInvokePath.tmp"
    Set-Content -LiteralPath $tmp -Value $json -Encoding UTF8 -NoNewline
    Move-Item -LiteralPath $tmp -Destination $LastInvokePath -Force
}

function Set-EstadoProcessando {
    param([string]$Id)
    $now = (Get-Date).ToUniversalTime().ToString("o")
    $content = @"
# Estado do handoff
id: $Id
status: PROCESSANDO_GPT
atualizado_em: $now
ultimo_autor: ORCHESTRATOR
proximo_responsavel: GPT
"@
    $tmp = "$EstadoPath.tmp"
    Set-Content -LiteralPath $tmp -Value $content.TrimEnd() -Encoding UTF8
    Move-Item -LiteralPath $tmp -Destination $EstadoPath -Force
}

function Find-CodexExe {
    $cmd = Get-Command codex -ErrorAction SilentlyContinue
    if ($null -ne $cmd) { return $cmd.Source }
    $wingetGuess = Join-Path $env:LOCALAPPDATA "Microsoft\WinGet\Packages"
    if (Test-Path -LiteralPath $wingetGuess) {
        $hit = Get-ChildItem -LiteralPath $wingetGuess -Filter "codex.exe" -Recurse -ErrorAction SilentlyContinue |
            Select-Object -First 1
        if ($null -ne $hit) { return $hit.FullName }
    }
    return $null
}

function Test-CodexAuth {
    param([string]$CodexPath)
    # `codex login status` imprime em stderr; com $ErrorActionPreference=Stop isso vira exceção.
    $prevEap = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    $text = ""
    try {
        $lines = & $CodexPath login status 2>&1 | ForEach-Object { "$_" }
        $text = ($lines -join "`n").Trim()
    }
    catch {
        $text = $_.Exception.Message
    }
    finally {
        $ErrorActionPreference = $prevEap
    }
    if ($text -match '(?i)logged in') {
        return [pscustomobject]@{ Ok = $true; Detail = $text }
    }
    if ($text -match '(?i)not logged|unauthenticated|login required|no .*auth') {
        return [pscustomobject]@{ Ok = $false; Detail = $text }
    }
    # Fallback: se a saída não for clara, trata como não autenticado
    return [pscustomobject]@{ Ok = $false; Detail = $text }
}

function Build-HandoffPrompt {
    param(
        [string]$Id,
        [string]$EstadoText,
        [string]$ParaText,
        [string]$ReadmeSnippet
    )
    $paraTrim = if ($ParaText.Length -gt 4000) { $ParaText.Substring(0, 4000) + "`n...[truncado]" } else { $ParaText }
    $estadoTrim = if ($EstadoText.Length -gt 1500) { $EstadoText.Substring(0, 1500) + "`n...[truncado]" } else { $EstadoText }

    return @"
Você é o GPT de produto no canal handoff local do projeto Monitoramento - Sites (NÃO Eloevo).

Tarefa: responder o pedido ativo ${Id} sem inventar código fora do protocolo.

Regras obrigatórias:
1) Leia docs/handoff/para-gpt.md (conteúdo abaixo) e docs/handoff/README.md.
2) Escreva a resposta completa em docs/handoff/do-gpt.md no template existente (ID, Referência, Data, Status RESPONDIDO, Pergunta, Decisão, Impacto, Pendências, Próxima ação).
3) Atualize docs/handoff/estado.md para status AGUARDANDO_CURSOR, mesmo ID, ultimo_autor GPT, proximo_responsavel CURSOR, atualizado_em em ISO UTC.
4) Use gravação atômica (arquivo .tmp na mesma pasta + rename/move). Ordem: do-gpt.md depois estado.md.
5) Não chame API OpenAI cobrada aparte; trabalhe só nestes arquivos do handoff.
6) Não inicie outro HANDOFF; responda só ${Id}.

--- estado.md ---
$estadoTrim

--- para-gpt.md ---
$paraTrim

--- README (trecho) ---
$ReadmeSnippet
"@.Trim()
}

function Build-ContinuityAdminPrompt {
    <#
    .SYNOPSIS
      Contrato A1: contexto já embutido em para-gpt; permite materializar um docs/NN-sprint-*.md;
      proposta de revisão no mesmo ID (sem novo HANDOFF; sem GO de execução).
    #>
    param(
        [string]$Id,
        [string]$EstadoText,
        [string]$ParaText,
        [string]$ReadmeSnippet
    )
    # Continuidade embute rascunho/dívida/evidência — permitir para-gpt maior
    $paraTrim = if ($ParaText.Length -gt 9000) { $ParaText.Substring(0, 9000) + "`n...[truncado]" } else { $ParaText }
    $estadoTrim = if ($EstadoText.Length -gt 1500) { $EstadoText.Substring(0, 1500) + "`n...[truncado]" } else { $EstadoText }

    return @"
Você é o GPT de produto no canal handoff local do projeto Monitoramento - Sites (NÃO Eloevo).

Tarefa: CONTINUIDADE ADMINISTRATIVA (modo CONTINUIDADE_ADMIN) no ID ${Id} — promover proposta de revisão ou justificar parada.

Regras obrigatórias (contrato A1 — SPRINT-081; distinto do handoff genérico):
1) Use o contexto mínimo já embutido em para-gpt.md (rascunho, dívida/bloqueio, evidência, fila). Não explore o repositório além do permitido abaixo.
2) Escreva docs/handoff/do-gpt.md (template: ID, Referência, Data, Status RESPONDIDO, Pergunta, Decisão, Impacto, Pendências, Próxima ação).
3) Transição de estado autorizada neste ID ${Id}:
   - Elegível (rascunho válido + sem dívida/bloqueio reais): materializar UMA proposta ``docs/NN-sprint-….md`` (somente documentação de sprint; sem código de produto) e atualizar estado.md → AGUARDANDO_CURSOR (ultimo_autor GPT, proximo_responsavel CURSOR, atualizado_em ISO UTC).
   - Limiar de três candidatas = aviso de reposição, NÃO veto. Fila baixa com rascunho elegível → promover. Não exigir "Marco Renato"/autorização humana só pelo limiar.
   - Bloqueio real (sem candidata legítima, dívida, BLOQUEIO, marcador de rascunho): NÃO materializar sprint; estado.md → OK com causa concreta. ERRO só para falha de protocolo/execução. Não repetir avaliação idêntica.
4) Gravação atômica (.tmp + rename). Ordem: sprint doc (se houver) → do-gpt.md → estado.md.
5) Não inicie outro HANDOFF. Não reutilize ID antigo. Responda só ${Id}.
6) Rascunho ≠ GO de execução. Sem CreateAgent, sem deploy, sem editar src/, sem ampliar permissões, sem gasto extra.
7) Não chame API OpenAI cobrada aparte.

--- estado.md ---
$estadoTrim

--- para-gpt.md (inclui contexto mínimo) ---
$paraTrim

--- README (trecho) ---
$ReadmeSnippet
"@.Trim()
}

# --- main ---
Write-InvokeLog "invoke-gpt-handoff start DryRun=$DryRun Force=$Force ProjectRoot=$ProjectRoot"

$id = ""
$status = ""
$proximo = ""

if (-not [string]::IsNullOrWhiteSpace($SignalPath) -and (Test-Path -LiteralPath $SignalPath)) {
    try {
        $signal = (Get-Content -LiteralPath $SignalPath -Raw -Encoding UTF8) | ConvertFrom-Json
        $id = ([string]$signal.id).Trim().ToUpperInvariant()
        $status = ([string]$signal.status).Trim().ToUpperInvariant()
        if ($null -ne $signal.proximo_responsavel) {
            $proximo = ([string]$signal.proximo_responsavel).Trim().ToUpperInvariant()
        }
        Write-InvokeLog "Signal: id=$id status=$status path=$SignalPath"
    }
    catch {
        Write-InvokeLog "Signal inválido ($SignalPath): $($_.Exception.Message)" "WARN"
    }
}

$estado = Get-EstadoMeta -Path $EstadoPath
if ([string]::IsNullOrWhiteSpace($id)) { $id = $estado.Id }
if ([string]::IsNullOrWhiteSpace($status)) { $status = $estado.Status }
if ([string]::IsNullOrWhiteSpace($proximo)) { $proximo = $estado.Proximo }

$id = $id.Trim().ToUpperInvariant()
$status = $status.Trim().ToUpperInvariant()
$proximo = $proximo.Trim().ToUpperInvariant()

$shouldInvoke = ($status -eq "AGUARDANDO_GPT") -or ($proximo -eq "GPT" -and $status -ne "AGUARDANDO_CURSOR" -and $status -ne "OK" -and $status -ne "ERRO" -and $status -ne "RESPONDIDO")

if (-not $shouldInvoke) {
    Write-InvokeLog "Skip: status=$status proximo=$proximo (não é AGUARDANDO_GPT/GPT)"
    exit 0
}

if ([string]::IsNullOrWhiteSpace($id)) {
    Write-InvokeLog "Abort: ID ausente em estado/signal" "ERROR"
    exit 2
}

function Get-ParaGptFingerprint {
    param([string]$Path)
    if (-not (Test-Path -LiteralPath $Path)) { return "nopara" }
    try {
        $sha = [System.Security.Cryptography.SHA256]::Create()
        try {
            $fs = [System.IO.File]::OpenRead($Path)
            try {
                $hash = $sha.ComputeHash($fs)
            }
            finally { $fs.Dispose() }
        }
        finally { $sha.Dispose() }
        return ([BitConverter]::ToString($hash) -replace '-', '').Substring(0, 16).ToLowerInvariant()
    }
    catch {
        $item = Get-Item -LiteralPath $Path
        return ("mtime-" + $item.LastWriteTimeUtc.ToString("yyyyMMddHHmmssfff"))
    }
}

# Turno distinto = mesmo ID/status com para-gpt.md diferente (A3).
# Eventos duplicados do mesmo turno (mesmo fingerprint) continuam idempotentes.
$paraFp = Get-ParaGptFingerprint -Path $ParaGptPath
$invokeKey = "$id|AGUARDANDO_GPT|$paraFp"
Write-InvokeLog "Invoke key turn=$invokeKey"
$last = Read-LastInvoke
if (-not $Force -and $last.processed.ContainsKey($invokeKey)) {
    $prev = $last.processed[$invokeKey]
    $prevResult = ""
    if ($null -ne $prev.result) { $prevResult = [string]$prev.result }
    elseif ($null -ne $prev) { $prevResult = [string]$prev }
    # in_progress recente bloqueia; stale (>45min) permite retentar
    if ($prevResult -eq "in_progress") {
        $prevAt = $null
        if ($null -ne $prev.at) {
            try { $prevAt = [datetime]::Parse([string]$prev.at, $null, [System.Globalization.DateTimeStyles]::RoundtripKind) } catch { }
        }
        if ($null -ne $prevAt -and ((Get-Date).ToUniversalTime() - $prevAt.ToUniversalTime()).TotalMinutes -lt 45) {
            Write-InvokeLog "Idempotente: in_progress ativo key=$invokeKey at=$($prev.at)"
            exit 0
        }
        Write-InvokeLog "in_progress stale key=$invokeKey — permitindo retry" "WARN"
        $last.processed.Remove($invokeKey)
        Save-LastInvoke -State $last
    }
    else {
        Write-InvokeLog "Idempotente: já processado key=$invokeKey result=$prevResult"
        exit 0
    }
}

# Lock exclusivo cedo (antes de auth/Codex) — evita corrida entre dois signals
$lockName = ($invokeKey -replace '[^\w\-]', '_')
$lockPath = Join-Path $HistoricoDir "invoke-lock-$lockName.lock"
$lockStream = $null
if (-not $Force) {
    try {
        $lockStream = [System.IO.File]::Open(
            $lockPath,
            [System.IO.FileMode]::CreateNew,
            [System.IO.FileAccess]::Write,
            [System.IO.FileShare]::None
        )
        $lockBytes = [Text.Encoding]::UTF8.GetBytes("pid=$PID`nat=$((Get-Date).ToUniversalTime().ToString('o'))`nkey=$invokeKey`n")
        $lockStream.Write($lockBytes, 0, $lockBytes.Length)
        $lockStream.Flush()
        Write-InvokeLog "Lock adquirido: $lockPath"
    }
    catch {
        $stale = $false
        if (Test-Path -LiteralPath $lockPath) {
            $ageMin = ((Get-Date) - (Get-Item -LiteralPath $lockPath).LastWriteTime).TotalMinutes
            if ($ageMin -gt 45) { $stale = $true }
        }
        if ($stale) {
            Write-InvokeLog "Lock stale (${ageMin}min) — removendo e retentando" "WARN"
            Remove-Item -LiteralPath $lockPath -Force -ErrorAction SilentlyContinue
            try {
                $lockStream = [System.IO.File]::Open(
                    $lockPath,
                    [System.IO.FileMode]::CreateNew,
                    [System.IO.FileAccess]::Write,
                    [System.IO.FileShare]::None
                )
            }
            catch {
                Write-InvokeLog "Idempotente: lock concorrente key=$invokeKey" 
                exit 0
            }
        }
        else {
            Write-InvokeLog "Idempotente: lock concorrente key=$invokeKey ($($_.Exception.Message))"
            exit 0
        }
    }
}

# Marca in_progress imediatamente após lock (antes de auth demorada)
if (-not $DryRun) {
    $last = Read-LastInvoke
    $last.processed[$invokeKey] = [ordered]@{
        at        = (Get-Date).ToUniversalTime().ToString("o")
        result    = "in_progress"
        exit_code = $null
        codex     = $null
    }
    $last.last_id = $id
    $last.last_key = $invokeKey
    Save-LastInvoke -State $last
}

$codex = Find-CodexExe
if ([string]::IsNullOrWhiteSpace($codex)) {
    Write-InvokeLog "Codex CLI não encontrado no PATH. Instale: winget install OpenAI.Codex  OU  npm i -g @openai/codex" "ERROR"
    Write-InvokeLog "Fallback API cobrada: NÃO usar por padrão. Documentação: docs/handoff/orchestrator-gpt.md" "ERROR"
    Release-InvokeGuard -Stream $lockStream -Path $lockPath -Key $invokeKey -ClearInProgress
    exit 3
}
Write-InvokeLog "Codex: $codex"

$auth = Test-CodexAuth -CodexPath $codex
if (-not $auth.Ok) {
    Write-InvokeLog "Codex NÃO autenticado. Rode: codex login   Detalhe: $($auth.Detail)" "ERROR"
    Write-InvokeLog "Não inventando resposta GPT. Abortando." "ERROR"
    Release-InvokeGuard -Stream $lockStream -Path $lockPath -Key $invokeKey -ClearInProgress
    exit 4
}
Write-InvokeLog "Auth OK: $($auth.Detail -replace '\s+', ' ')"

$paraText = ""
if (Test-Path -LiteralPath $ParaGptPath) {
    $paraText = Get-Content -LiteralPath $ParaGptPath -Raw -Encoding UTF8
}
$readmeSnippet = ""
if (Test-Path -LiteralPath $ReadmePath) {
    $rm = Get-Content -LiteralPath $ReadmePath -Raw -Encoding UTF8
    $readmeSnippet = if ($rm.Length -gt 1800) { $rm.Substring(0, 1800) + "`n...[truncado]" } else { $rm }
}

$contLibPath = Join-Path $PSScriptRoot "lib\handoff-continuity.ps1"
if (Test-Path -LiteralPath $contLibPath) { . $contLibPath }
$isContinuityAdmin = $false
if (Get-Command Test-IsContinuityAdminPara -ErrorAction SilentlyContinue) {
    $isContinuityAdmin = Test-IsContinuityAdminPara -ParaText $paraText
}
if ($isContinuityAdmin) {
    $prompt = Build-ContinuityAdminPrompt -Id $id -EstadoText $estado.Text -ParaText $paraText -ReadmeSnippet $readmeSnippet
    Write-InvokeLog "Prompt modo CONTINUIDADE_ADMIN id=$id"
}
else {
    $prompt = Build-HandoffPrompt -Id $id -EstadoText $estado.Text -ParaText $paraText -ReadmeSnippet $readmeSnippet
}
$promptPath = Join-Path $HistoricoDir "codex-prompt-$id.txt"
Set-Content -LiteralPath $promptPath -Value $prompt -Encoding UTF8
Write-InvokeLog "Prompt gravado: $promptPath ($($prompt.Length) chars)"

if ($DryRun) {
    Write-InvokeLog "DryRun: não invoca Codex; não altera estado/do-gpt."
    $last = Read-LastInvoke
    $last.processed[$invokeKey] = [ordered]@{
        at        = (Get-Date).ToUniversalTime().ToString("o")
        result    = "dry-run"
        exit_code = 0
        codex     = $codex
    }
    $last.last_id = $id
    $last.last_key = $invokeKey
    # Dry-run NÃO marca processed permanente de produção — só registra dry-run se -Force não for reentrada real
    # Mantém registro dry-run para auditoria, mas chave dry-run distinta se Force não setado
    $dryKey = "$invokeKey|dry-run"
    $last.processed[$dryKey] = $last.processed[$invokeKey]
    $last.processed.Remove($invokeKey)
    Save-LastInvoke -State $last
    Write-InvokeLog "DryRun OK id=$id"
    Release-InvokeGuard -Stream $lockStream -Path $lockPath
    exit 0
}

# Marca idempotência + PROCESSANDO_GPT antes do exec (anti reentrada)
$last.processed[$invokeKey] = [ordered]@{
    at        = (Get-Date).ToUniversalTime().ToString("o")
    result    = "in_progress"
    exit_code = $null
    codex     = $codex
}
$last.last_id = $id
$last.last_key = $invokeKey
Save-LastInvoke -State $last

if (-not $SkipProcessando) {
    try {
        Set-EstadoProcessando -Id $id
        Write-InvokeLog "estado.md -> PROCESSANDO_GPT id=$id"
    }
    catch {
        Write-InvokeLog "Falha ao marcar PROCESSANDO_GPT: $($_.Exception.Message)" "WARN"
    }
}

$outLast = Join-Path $HistoricoDir "codex-last-message-$id.txt"
# --approve-for-me já implica workspace-write; não combinar com --sandbox
$argList = @(
    "exec",
    "--skip-git-repo-check",
    "--approve-for-me",
    "-C", $ProjectRoot,
    "--color", "never",
    "-o", $outLast,
    "-"
)

Write-InvokeLog "Invocando: `"$codex`" $($argList -join ' ') <prompt"
$exitCode = 1
$prevEap = $ErrorActionPreference
$ErrorActionPreference = "Continue"
try {
    $prompt | & $codex @argList 2>&1 | ForEach-Object {
        $line = "$_"
        if ($line -match 'NativeCommandError|CategoryInfo|FullyQualifiedErrorId|NotSpecified:') {
            # ruído do PowerShell ao capturar stderr — só loga cru
        }
        Write-Host $line
        Add-Content -LiteralPath $LogPath -Value $line -Encoding UTF8
    }
    $exitCode = $LASTEXITCODE
    if ($null -eq $exitCode) { $exitCode = 0 }
}
catch {
    Write-InvokeLog "Codex exec falhou: $($_.Exception.Message)" "ERROR"
    $exitCode = 5
}
finally {
    $ErrorActionPreference = $prevEap
}

$result = if ($exitCode -eq 0) { "ok" } else { "error" }
$last.processed[$invokeKey] = [ordered]@{
    at        = (Get-Date).ToUniversalTime().ToString("o")
    result    = $result
    exit_code = $exitCode
    codex     = $codex
    last_msg  = $outLast
}
# Em erro, remove a chave de idempotência para permitir retry sem -Force
if ($exitCode -ne 0) {
    $last.processed.Remove($invokeKey)
}
Save-LastInvoke -State $last

if ($exitCode -ne 0) {
    Write-InvokeLog "Codex exit=$exitCode — resposta NÃO inventada. Verifique login/quota e $LogPath" "ERROR"
    # Devolve AGUARDANDO_GPT para o canal poder retentar
    try {
        $nowUtc = (Get-Date).ToUniversalTime().ToString("o")
        $revert = @"
# Estado do handoff
id: $id
status: AGUARDANDO_GPT
atualizado_em: $nowUtc
ultimo_autor: ORCHESTRATOR
proximo_responsavel: GPT
"@
        $tmp = "$EstadoPath.tmp"
        Set-Content -LiteralPath $tmp -Value $revert.TrimEnd() -Encoding UTF8
        Move-Item -LiteralPath $tmp -Destination $EstadoPath -Force
        Write-InvokeLog "estado.md revertido para AGUARDANDO_GPT (falha Codex)" "WARN"
    }
    catch {
        Write-InvokeLog "Falha ao reverter estado: $($_.Exception.Message)" "WARN"
    }
    Release-InvokeGuard -Stream $lockStream -Path $lockPath
    exit $exitCode
}

Write-InvokeLog "Codex OK id=$id — conferir $DoGptPath e $EstadoPath"
Release-InvokeGuard -Stream $lockStream -Path $lockPath
exit 0
