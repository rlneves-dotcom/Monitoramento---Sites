#Requires -Version 5.1
<#
.SYNOPSIS
  Helpers de continuidade A1 (ID de handoff válido para parsers).
#>

function Get-NextHandoffId {
    <#
    .SYNOPSIS
      Novo ciclo = novo ID HANDOFF-* (incrementa sufixo numérico).
      Nunca usa prefixo CONTINUIDADE- (parsers exigem HANDOFF-[A-Z0-9-]+).
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$ClosedId
    )
    $closed = $ClosedId.Trim().ToUpperInvariant()
    if ($closed -match '^(HANDOFF-[A-Z0-9-]*?)(\d+)$') {
        $prefix = $Matches[1]
        $digits = $Matches[2]
        $n = [int]$digits
        $width = $digits.Length
        $nextNum = ($n + 1).ToString("D$width")
        return ("{0}{1}" -f $prefix, $nextNum)
    }
    if ($closed -match '^HANDOFF-[A-Z0-9-]+$') {
        return "$closed-CONT"
    }
    throw "ClosedId inválido para continuidade: $ClosedId (exige HANDOFF-[A-Z0-9-]+)"
}

function Test-HandoffIdFormat {
    param([string]$Id)
    return [bool]($Id -match '^HANDOFF-[A-Z0-9-]+$')
}

function Test-DraftBlocksContinuity {
    <#
    .SYNOPSIS
      Rascunho que NÃO deve ser promovido automaticamente.
      Preferir marcadores explícitos; 'nao encaminhar' permanece legado.
    #>
    param([string]$DraftText)
    if ([string]::IsNullOrWhiteSpace($DraftText)) { return $true }
    return [bool]($DraftText -match '(?i)aguardar\s+saneamento|dívida\s+aberta\s+bloqueia|nao\s+encaminhar|rascunho_consumido\s*:|adiar_encaminhamento\s*:')
}

function Test-MayCloseHandoffAsOk {
    <#
    .SYNOPSIS
      OK só após aceite explícito de produto da mesma versão.
      GO de implementação sozinho NÃO autoriza OK.
    #>
    param(
        [string]$DoGptText,
        [string]$ClosingStatus
    )
    if ($ClosingStatus -ne "OK") { return $true }
    if ([string]::IsNullOrWhiteSpace($DoGptText)) { return $false }
    # Aceite de produto explícito (não basta "GO")
    $hasAccept = [bool]($DoGptText -match '(?i)aceite\s+(expl[ií]cito|de\s+produto)|APROVADO.*mesma\s+vers[aã]o|(?m)^##\s*Decis[aã]o\s*$[\s\S]{0,800}?aceite')
    $goOnly = [bool]($DoGptText -match '(?i)GO\s+(expl[ií]cito|de\s+implementa)') -and -not $hasAccept
    if ($goOnly) { return $false }
    return $hasAccept
}

function Test-TechnicalDeliveryStatus {
    <#
    .SYNOPSIS
      Após QA/SegInfo, a entrega técnica deve ir para AGUARDANDO_GPT (não OK).
    #>
    param([string]$ProposedStatus)
    return ($ProposedStatus -eq "AGUARDANDO_GPT")
}

function Test-IsContinuityAdminPara {
    <#
    .SYNOPSIS
      Detecta pedido de continuidade administrativa (contrato A1 distinto do handoff genérico).
    #>
    param([string]$ParaText)
    if ([string]::IsNullOrWhiteSpace($ParaText)) { return $false }
    return [bool]($ParaText -match '(?im)modo:\s*CONTINUIDADE_ADMIN|Continuidade pós-aceite \(A1\)')
}

function Test-QueueThresholdIsVeto {
    <#
    .SYNOPSIS
      SPRINT-081: limiar de três candidatas NÃO é veto de promoção A1.
      Sempre $false — a contagem só dispara reposição de planejamento pelo GPT.
    #>
    param([int]$CandidateCount = 0)
    return $false
}

function Get-BacklogOpenCandidateCount {
    <#
    .SYNOPSIS
      Conta linhas de candidatas abertas em docs/backlog-candidatas-feature.md
      (ordem numérica 1..N na tabela "Fila atual"). Concluídas (—) não entram.
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$ProjectRoot
    )
    $path = Join-Path $ProjectRoot "docs\backlog-candidatas-feature.md"
    if (-not (Test-Path -LiteralPath $path)) { return 0 }
    $raw = Get-Content -LiteralPath $path -Raw -Encoding UTF8
    $n = 0
    foreach ($line in ($raw -split "`r?`n")) {
        if ($line -match '^\|\s*(\d+)\s*\|') { $n++ }
    }
    return $n
}

function Test-DoGptIsAdminStopWithoutSprint {
    <#
    .SYNOPSIS
      Detecta encerramento administrativo A1 sem materializar sprint
      (OK/ERRO justificado; não promoção). Aceite de produto real NÃO conta.
    #>
    param([string]$DoGptText)
    if ([string]::IsNullOrWhiteSpace($DoGptText)) { return $false }
    # Aceite de produto da sprint entregue → continuidade A1 deve seguir
    if ($DoGptText -match '(?i)aceite\s+(expl[ií]cito|de\s+produto)|APROVADO.*mesma\s+vers[aã]o') {
        return $false
    }
    # Proposta materializada / GO neste ciclo → não é parada admin
    if ($DoGptText -match '(?i)(SPRINT-\d{3}\s+ACORDADA|GO\s+de\s+implementa|docs/\d+-sprint-\d{3})') {
        return $false
    }
    return [bool]($DoGptText -match '(?i)OK\s+administrativ|parada\s+(justificada|administrativ)|Encerrar\s+(a\s+)?(continuidade|ciclo|avalia)|n[aã]o\s+promov|adiar\s+a\s+promo|Marco\s+Renato|sem\s+documento\s+de\s+sprint|fila\s+(tem\s+)?tr[eê]s\s+candidat')
}

function Get-AdminStopFingerprint {
    <#
    .SYNOPSIS
      Impressão estável do contexto de parada A1 (rascunho + dívida/bloqueio).
      Mudança no rascunho/dívida/bloqueio libera nova avaliação.
    #>
    param(
        [string]$DraftText,
        [string]$DebtStatus,
        [string]$BlockStatus,
        [string]$StopKind = "ADMIN_STOP"
    )
    $normDraft = ""
    if (-not [string]::IsNullOrWhiteSpace($DraftText)) {
        $normDraft = (($DraftText -replace '\s+', ' ').Trim().ToLowerInvariant())
        if ($normDraft.Length -gt 1200) { $normDraft = $normDraft.Substring(0, 1200) }
    }
    $payload = "{0}|{1}|{2}|{3}" -f $StopKind, $DebtStatus, $BlockStatus, $normDraft
    $sha = [System.Security.Cryptography.SHA256]::Create()
    try {
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($payload)
        $hash = $sha.ComputeHash($bytes)
        return ([BitConverter]::ToString($hash) -replace '-', '').ToLowerInvariant()
    }
    finally {
        $sha.Dispose()
    }
}

function Test-IdenticalAdminStop {
    <#
    .SYNOPSIS
      True se a impressão atual coincide com wake/last-admin-stop.json
      (SPRINT-081: não reabrir avaliação idêntica).
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$ProjectRoot,
        [Parameter(Mandatory = $true)]
        [string]$Fingerprint
    )
    $path = Join-Path $ProjectRoot "docs\handoff\wake\last-admin-stop.json"
    if (-not (Test-Path -LiteralPath $path)) { return $false }
    try {
        $prev = Get-Content -LiteralPath $path -Raw -Encoding UTF8 | ConvertFrom-Json
        return (([string]$prev.fingerprint).ToLowerInvariant() -eq $Fingerprint.ToLowerInvariant())
    }
    catch {
        return $false
    }
}

function Save-AdminStopFingerprint {
    param(
        [Parameter(Mandatory = $true)]
        [string]$ProjectRoot,
        [Parameter(Mandatory = $true)]
        [string]$Fingerprint,
        [string]$ClosedId = "",
        [string]$Detail = ""
    )
    $wakeDir = Join-Path $ProjectRoot "docs\handoff\wake"
    if (-not (Test-Path -LiteralPath $wakeDir)) {
        New-Item -ItemType Directory -Force -Path $wakeDir | Out-Null
    }
    $path = Join-Path $wakeDir "last-admin-stop.json"
    $obj = [ordered]@{
        fingerprint = $Fingerprint
        closedId    = $ClosedId
        detail      = $Detail
        at          = (Get-Date).ToUniversalTime().ToString("o")
    }
    $tmp = "$path.tmp"
    Set-Content -LiteralPath $tmp -Value ($obj | ConvertTo-Json -Compress) -Encoding UTF8
    Move-Item -LiteralPath $tmp -Destination $path -Force
}

function Get-ContinuityAdminContext {
    <#
    .SYNOPSIS
      Contexto mínimo verificável para continuidade: rascunho, dívida, bloqueio, evidência recente.
      Não amplia permissões do agente: o orquestrador embute o texto no prompt.
    #>
    param(
        [Parameter(Mandatory = $true)]
        [string]$ProjectRoot,
        [int]$DraftMaxChars = 1800,
        [int]$EvidenceMaxChars = 900
    )

    $draftPath = Join-Path $ProjectRoot "docs\proxima-sprint-feature.md"
    $debtPath = Join-Path $ProjectRoot "docs\divida-tecnica-aberta.md"
    $blockPath = Join-Path $ProjectRoot "docs\handoff\BLOQUEIO"
    $docsDir = Join-Path $ProjectRoot "docs"

    $draftSnippet = "(ausente)"
    $draftBlocked = $false
    if (Test-Path -LiteralPath $draftPath) {
        $raw = Get-Content -LiteralPath $draftPath -Raw -Encoding UTF8
        $draftBlocked = Test-DraftBlocksContinuity -DraftText $raw
        if ($raw.Length -gt $DraftMaxChars) {
            $draftSnippet = $raw.Substring(0, $DraftMaxChars) + "`n...[truncado]"
        }
        else {
            $draftSnippet = $raw
        }
    }

    $debtStatus = "AUSENTE"
    $debtSnippet = ""
    if (Test-Path -LiteralPath $debtPath) {
        $debtRaw = Get-Content -LiteralPath $debtPath -Raw -Encoding UTF8
        if ($debtRaw -match "(?i)aberta|pendente|bloqueia\s+feature") {
            $debtStatus = "BLOQUEANTE"
        }
        else {
            $debtStatus = "PRESENTE_NAO_BLOQUEANTE"
        }
        if ($debtRaw.Length -gt 600) {
            $debtSnippet = $debtRaw.Substring(0, 600) + "`n...[truncado]"
        }
        else {
            $debtSnippet = $debtRaw
        }
    }

    $blockStatus = if (Test-Path -LiteralPath $blockPath) { "PRESENTE" } else { "AUSENTE" }

    $evidenceHint = "(nenhuma evidência 3x encontrada)"
    $evidenceSnippet = ""
    if (Test-Path -LiteralPath $docsDir) {
        $ev = Get-ChildItem -LiteralPath $docsDir -Filter "3*-evidencia*.md" -File -ErrorAction SilentlyContinue |
            Sort-Object Name -Descending |
            Select-Object -First 1
        if ($null -ne $ev) {
            $evidenceHint = $ev.Name
            $evRaw = Get-Content -LiteralPath $ev.FullName -Raw -Encoding UTF8
            if ($evRaw.Length -gt $EvidenceMaxChars) {
                $evidenceSnippet = $evRaw.Substring(0, $EvidenceMaxChars) + "`n...[truncado]"
            }
            else {
                $evidenceSnippet = $evRaw
            }
        }
    }

    # Prefixo documental = max(qualquer docs/NN-*)+1; evita colidir com evidências (ex.: 32-evidencia-*).
    # Número de sprint de produto = max(docs/NN-sprint-0XX)+1.
    $docNums = @()
    $sprintNums = @()
    if (Test-Path -LiteralPath $docsDir) {
        Get-ChildItem -LiteralPath $docsDir -Filter "*.md" -File -ErrorAction SilentlyContinue | ForEach-Object {
            if ($_.Name -match '^(\d+)-') { $docNums += [int]$Matches[1] }
            if ($_.Name -match '^\d+-sprint-0*(\d+)') { $sprintNums += [int]$Matches[1] }
        }
    }
    $nextDocHint = 36
    if ($docNums.Count -gt 0) {
        $nextDocHint = ([int]($docNums | Measure-Object -Maximum).Maximum) + 1
    }
    $nextSprintNum = 11
    if ($sprintNums.Count -gt 0) {
        $nextSprintNum = ([int]($sprintNums | Measure-Object -Maximum).Maximum) + 1
    }
    $nextSprintHint = $nextDocHint

    return [pscustomobject]@{
        DraftSnippet    = $draftSnippet
        DraftBlocked    = $draftBlocked
        DebtStatus      = $debtStatus
        DebtSnippet     = $debtSnippet
        BlockStatus     = $blockStatus
        EvidenceHint    = $evidenceHint
        EvidenceSnippet = $evidenceSnippet
        NextSprintHint  = $nextSprintHint
        NextSprintNum   = $nextSprintNum
        NextDocHint     = $nextDocHint
    }
}
