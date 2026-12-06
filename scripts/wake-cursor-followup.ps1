#Requires -Version 5.1
<#
.SYNOPSIS
  Dispara follow-up no Project Cursor (Cloud Agents API) quando há NEED_WAKE.

.DESCRIPTION
  Lê a User API Key de docs\handoff\wake\.cursor-api-key (ou .cursor-api-key.txt)
  ou da env CURSOR_API_KEY. POST /v1/agents/<coordinatorBcId>/runs com Bearer
  (Basic também aceito pela API).   Anti-duplicata por id|status|signalLeaf.
  Coalescência SPRINT-010: par RESPONDIDO+AGUARDANDO_CURSOR da mesma resposta
  (source_file complementar do-gpt.md↔estado.md) após entrega confirmada, janela 3s.
  Log em docs\handoff\historico\wake-api.log (nunca grava a key).

.PARAMETER PromptText
  Sobrescreve o texto do prompt (smoke / testes).

.PARAMETER SkipDedup
  Ignora anti-duplicata (só para smoke autorizado).

.PARAMETER SkipCoalesce
  Ignora coalescência de par da mesma resposta (só para smoke autorizado).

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
    [double]$CoalesceWindowSeconds = 3,
    [string]$PromptText = "",
    [string]$SourceFile = "",
    [switch]$SkipDedup,
    [switch]$SkipCoalesce,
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
$CoalescePath = Join-Path $WakeDir "api-coalesce-delivery.json"
$LocksDir = Join-Path $WakeDir "locks"
$CoalesceLib = Join-Path $PSScriptRoot "lib\handoff-coalesce.ps1"
$KeyPathPrimary = Join-Path $WakeDir ".cursor-api-key"
$KeyPathFallback = Join-Path $WakeDir ".cursor-api-key.txt"

foreach ($dir in @($WakeDir, $HistoricoDir, $LocksDir)) {
    if (-not (Test-Path -LiteralPath $dir)) {
        New-Item -ItemType Directory -Force -Path $dir | Out-Null
    }
}

if (Test-Path -LiteralPath $CoalesceLib) {
    . $CoalesceLib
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

function Read-CoalesceState {
    if (-not (Test-Path -LiteralPath $CoalescePath)) {
        return @{}
    }
    try {
        $obj = Get-Content -LiteralPath $CoalescePath -Raw -Encoding UTF8 | ConvertFrom-Json
        $map = @{}
        if ($null -ne $obj) {
            $obj.PSObject.Properties | ForEach-Object {
                $v = $_.Value
                $map[$_.Name] = @{
                    id             = [string]$v.id
                    status         = [string]$v.status
                    sourceFile     = [string]$v.sourceFile
                    delivery       = [string]$v.delivery
                    signalLeaf     = [string]$v.signalLeaf
                    deliveredAtUtc = [string]$v.deliveredAtUtc
                }
            }
        }
        return $map
    }
    catch {
        Write-ApiWakeLog "Coalesce state ilegível — reiniciando: $($_.Exception.Message)" "WARN"
        return @{}
    }
}

function Save-CoalesceState {
    param([hashtable]$Map)
    $ordered = [ordered]@{}
    foreach ($k in ($Map.Keys | Sort-Object)) {
        $ordered[$k] = $Map[$k]
    }
    $json = ($ordered | ConvertTo-Json -Compress -Depth 6)
    $tmp = "$CoalescePath.tmp"
    Set-Content -LiteralPath $tmp -Value $json -Encoding UTF8
    Move-Item -LiteralPath $tmp -Destination $CoalescePath -Force
}

function Resolve-SignalSourceFile {
    param([string]$Path, [string]$Fallback)
    if (-not [string]::IsNullOrWhiteSpace($Fallback)) {
        return $Fallback.Trim().ToLowerInvariant()
    }
    if ([string]::IsNullOrWhiteSpace($Path) -or -not (Test-Path -LiteralPath $Path)) {
        return ""
    }
    try {
        $sig = Get-Content -LiteralPath $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        if ($null -ne $sig.source_file) {
            return ([string]$sig.source_file).Trim().ToLowerInvariant()
        }
    }
    catch { }
    return ""
}

function Register-CoalesceDelivery {
    param(
        [string]$IdValue,
        [string]$StatusValue,
        [string]$Source,
        [string]$DeliveryKind,
        [string]$Leaf
    )
    if (-not (Get-Command New-HandoffDeliveryRecord -ErrorAction SilentlyContinue)) {
        return
    }
    $map = Read-CoalesceState
    $rec = New-HandoffDeliveryRecord `
        -Id $IdValue `
        -Status $StatusValue `
        -SourceFile $Source `
        -Delivery $DeliveryKind `
        -SignalLeaf $Leaf
    $map[$IdValue.Trim().ToUpperInvariant()] = $rec
    Save-CoalesceState -Map $map
}

function ConvertTo-JsonEscape([string]$s) {
    if ($null -eq $s) { return "" }
    $sb = New-Object System.Text.StringBuilder
    foreach ($ch in $s.ToCharArray()) {
        switch ($ch) {
            '"' { [void]$sb.Append('\"') }
            ([char]'\') { [void]$sb.Append('\\') }
            "`n" { [void]$sb.Append('\n') }
            "`r" { [void]$sb.Append('\r') }
            "`t" { [void]$sb.Append('\t') }
            default {
                $code = [int]$ch
                if ($code -lt 0x20) {
                    [void]$sb.AppendFormat('\u{0:x4}', $code)
                }
                else {
                    [void]$sb.Append($ch)
                }
            }
        }
    }
    return $sb.ToString()
}

function New-FollowupBodyJson {
    param(
        [Parameter(Mandatory = $true)][string]$Text,
        [string]$Delivery = ""
    )
    # JSON manual: evita ConvertTo-Json do PS 5.1 (Hashtable aninhado / encoding).
    $escaped = ConvertTo-JsonEscape $Text
    if ([string]::IsNullOrWhiteSpace($Delivery)) {
        return "{`"prompt`":{`"text`":`"$escaped`"}}"
    }
    $d = ConvertTo-JsonEscape $Delivery
    return "{`"prompt`":{`"text`":`"$escaped`"},`"delivery`":`"$d`"}"
}

function Get-HttpErrorBody {
    param($ErrorRecord)
    try {
        $resp = $ErrorRecord.Exception.Response
        if ($null -eq $resp) { return "" }
        $stream = $resp.GetResponseStream()
        if ($null -eq $stream) { return "" }
        $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::UTF8)
        $text = $reader.ReadToEnd()
        $reader.Close()
        if ([string]::IsNullOrWhiteSpace($text)) { return "" }
        # Sanitiza key se vazou no corpo (improvável)
        return $text.Trim()
    }
    catch {
        return ""
    }
}

function Invoke-CursorFollowupPost {
    param(
        [Parameter(Mandatory = $true)][string]$Url,
        [Parameter(Mandatory = $true)][hashtable]$Headers,
        [Parameter(Mandatory = $true)][string]$BodyJson
    )
    $ProgressPreference = "SilentlyContinue"
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($BodyJson)
    return Invoke-RestMethod -Method Post -Uri $Url -Headers $Headers -Body $bytes `
        -ContentType "application/json; charset=utf-8" -TimeoutSec 60
}

function Sanitize-Msg {
    param([string]$Msg, [string]$Key)
    if ([string]::IsNullOrEmpty($Msg)) { return "" }
    if ($Key.Length -gt 8) { return $Msg.Replace($Key, "***") }
    return $Msg
}

$id = ([string]$Id).Trim().ToUpperInvariant()
$status = ([string]$Status).Trim().ToUpperInvariant()
if ([string]::IsNullOrWhiteSpace($id)) { $id = "UNKNOWN" }
if ([string]::IsNullOrWhiteSpace($status)) { $status = "UNKNOWN" }
# Inclui o signal (timestamp no nome) — mesmo id|status em turnos distintos (GO vs aceite) não colidem.
$signalLeaf = ""
if (-not [string]::IsNullOrWhiteSpace($SignalPath)) {
    $signalLeaf = [System.IO.Path]::GetFileName($SignalPath.Trim())
}
if ([string]::IsNullOrWhiteSpace($signalLeaf)) {
    $dedupKey = "$id|$status"
}
else {
    $dedupKey = "$id|$status|$signalLeaf"
}

$auth = Get-ApiKey
if ($null -eq $auth) {
    Write-ApiWakeLog "Skip: API key ausente (arquivo .cursor-api-key / .cursor-api-key.txt ou env CURSOR_API_KEY) id=$id status=$status" "WARN"
    exit 2
}

# Lock por ID: serializa concorrência RESPONDIDO+AGUARDANDO_CURSOR (corrida que gerava POST+STEER).
$lockPath = Join-Path $LocksDir ("api-" + ($id -replace '[^A-Z0-9_-]', '_') + ".lock")
$lockStream = $null
$lockWaitDeadline = (Get-Date).AddSeconds(45)
while ($null -eq $lockStream) {
    try {
        $lockStream = [System.IO.File]::Open(
            $lockPath,
            [System.IO.FileMode]::CreateNew,
            [System.IO.FileAccess]::Write,
            [System.IO.FileShare]::None
        )
    }
    catch {
        if ((Get-Date) -ge $lockWaitDeadline) {
            Write-ApiWakeLog "Lock timeout api-followup id=$id status=$status path=$lockPath" "ERROR"
            exit 6
        }
        Start-Sleep -Milliseconds 150
    }
}

$script:lockStream = $lockStream
$script:lockPath = $lockPath

function Release-ApiWakeLock {
    if ($null -ne $script:lockStream) {
        try { $script:lockStream.Close() } catch { }
        try { $script:lockStream.Dispose() } catch { }
        $script:lockStream = $null
    }
    if (-not [string]::IsNullOrWhiteSpace($script:lockPath) -and (Test-Path -LiteralPath $script:lockPath)) {
        Remove-Item -LiteralPath $script:lockPath -Force -ErrorAction SilentlyContinue
    }
}

$exitCode = 0
try {
    $dedup = Read-DedupState
    if (-not $SkipDedup -and $dedup.ContainsKey($dedupKey)) {
        try {
            $prev = [datetime]::Parse($dedup[$dedupKey], $null, [System.Globalization.DateTimeStyles]::RoundtripKind)
            $ageMin = ((Get-Date).ToUniversalTime() - $prev.ToUniversalTime()).TotalMinutes
            if ($ageMin -lt $DedupMinutes) {
                Write-ApiWakeLog "Dup skip api-followup key=$dedupKey ageMin=$([math]::Round($ageMin,1)) window=$DedupMinutes source=$($auth.Source)"
                $exitCode = 0
                return
            }
        }
        catch { }
    }

    $resolvedSource = Resolve-SignalSourceFile -Path $SignalPath -Fallback $SourceFile
    if (-not $SkipCoalesce -and (Get-Command Test-ShouldCoalesceWake -ErrorAction SilentlyContinue)) {
        $coMap = Read-CoalesceState
        if ($coMap.ContainsKey($id)) {
            $shouldCoalesce = Test-ShouldCoalesceWake `
                -DeliveryRecord $coMap[$id] `
                -IncomingId $id `
                -IncomingStatus $status `
                -IncomingSourceFile $resolvedSource `
                -IncomingUtc (Get-Date).ToUniversalTime() `
                -WindowSeconds $CoalesceWindowSeconds
            if ($shouldCoalesce) {
                Write-ApiWakeLog "Coalesce skip api-followup id=$id status=$status source=$resolvedSource sibling=$($coMap[$id].status) delivery=$($coMap[$id].delivery) windowSec=$CoalesceWindowSeconds key=$dedupKey"
                $exitCode = 0
                return
            }
        }
    }

    if ([string]::IsNullOrWhiteSpace($PromptText)) {
        $promptText = @"
Handoff wake (NEED_WAKE). id=$id status=$status.

Rode no PC Monitoramento - Sites (NÃO Eloevo):
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\Monitoramento - Sites\scripts\check-handoff-wake.ps1"

Se needWake:true: SendToAgent worker fixo para processar do-gpt.md + estado.md (sprint a sprint; sem gasto/produção sem OK Renato; sem CreateAgent); depois -Ack.
Se needWake:false: responda só needWake:false.
"@.Trim()
    }
    else {
        $promptText = $PromptText.Trim()
    }

    $bodyJson = New-FollowupBodyJson -Text $promptText
    $url = "https://api.cursor.com/v1/agents/$AgentId/runs"

    Write-ApiWakeLog "Prepare followup agent=$AgentId id=$id status=$status dryRun=$DryRun keySource=$($auth.Source) url=$url bodyChars=$($bodyJson.Length)"

    if ($DryRun) {
        $preview = if ($bodyJson.Length -gt 120) { $bodyJson.Substring(0, 80) + "..." } else { $bodyJson }
        Write-ApiWakeLog "DryRun OK — POST não enviado. bodyPreview=$preview dedupKey=$dedupKey"
        $exitCode = 0
        return
    }

    $headers = @{
        Authorization = "Bearer $($auth.Key)"
    }

    try {
        $resp = Invoke-CursorFollowupPost -Url $url -Headers $headers -BodyJson $bodyJson
        $runId = $null
        $runStatus = ""
        if ($null -ne $resp.run) {
            if ($null -ne $resp.run.id) { $runId = [string]$resp.run.id }
            if ($null -ne $resp.run.status) { $runStatus = [string]$resp.run.status }
        }
        elseif ($null -ne $resp.id) { $runId = [string]$resp.id }
        elseif ($null -ne $resp.runId) { $runId = [string]$resp.runId }
        $del = ""
        if ($null -ne $resp.delivery) { $del = [string]$resp.delivery }
        Write-ApiWakeLog "POST OK agent=$AgentId dedupKey=$dedupKey runId=$runId runStatus=$runStatus delivery=$del"
        if (-not $SkipDedup) {
            $dedup[$dedupKey] = (Get-Date).ToUniversalTime().ToString("o")
            Save-DedupState -Map $dedup
        }
        Register-CoalesceDelivery -IdValue $id -StatusValue $status -Source $resolvedSource -DeliveryKind "POST_OK" -Leaf $signalLeaf
        $exitCode = 0
    }
    catch {
        $code = ""
        if ($null -ne $_.Exception.Response -and $null -ne $_.Exception.Response.StatusCode) {
            $code = [int]$_.Exception.Response.StatusCode
        }
        $msg = Sanitize-Msg -Msg $_.Exception.Message -Key $auth.Key
        $errBody = Sanitize-Msg -Msg (Get-HttpErrorBody -ErrorRecord $_) -Key $auth.Key
        $errBodyOne = ($errBody -replace "[\r\n]+", " ").Trim()
        if ($errBodyOne.Length -gt 500) { $errBodyOne = $errBodyOne.Substring(0, 500) + "..." }

        if ($code -eq 409) {
            Write-ApiWakeLog "POST 409 agent_busy agent=$AgentId dedupKey=$dedupKey body=$errBodyOne — tentando delivery=steer" "WARN"
            try {
                $steerJson = New-FollowupBodyJson -Text $promptText -Delivery "steer"
                $resp2 = Invoke-CursorFollowupPost -Url $url -Headers $headers -BodyJson $steerJson
                $del = ""
                $runId = ""
                if ($null -ne $resp2.delivery) { $del = [string]$resp2.delivery }
                if ($null -ne $resp2.runId) { $runId = [string]$resp2.runId }
                Write-ApiWakeLog "STEER OK agent=$AgentId dedupKey=$dedupKey delivery=$del runId=$runId"
                if (-not $SkipDedup) {
                    $dedup[$dedupKey] = (Get-Date).ToUniversalTime().ToString("o")
                    Save-DedupState -Map $dedup
                }
                Register-CoalesceDelivery -IdValue $id -StatusValue $status -Source $resolvedSource -DeliveryKind "STEER_OK" -Leaf $signalLeaf
                $exitCode = 0
            }
            catch {
                $msg2 = Sanitize-Msg -Msg $_.Exception.Message -Key $auth.Key
                $body2 = Sanitize-Msg -Msg (Get-HttpErrorBody -ErrorRecord $_) -Key $auth.Key
                $body2 = ($body2 -replace "[\r\n]+", " ").Trim()
                Write-ApiWakeLog "STEER FAIL agent=$AgentId dedupKey=$dedupKey err=$msg2 body=$body2" "ERROR"
                $exitCode = 5
            }
        }
        else {
            Write-ApiWakeLog "POST FAIL agent=$AgentId dedupKey=$dedupKey statusCode=$code err=$msg body=$errBodyOne" "ERROR"
            $exitCode = 4
        }
    }
}
finally {
    Release-ApiWakeLock
    $auth = $null
    $headers = $null
}
exit $exitCode
