#Requires -Version 5.1
<#
.SYNOPSIS
  Watcher local do canal handoff GPT ↔ Cursor (Monitoramento - Sites).

.DESCRIPTION
  Observa docs\handoff\{para-gpt.md,do-gpt.md,estado.md}, aplica debounce,
  anti-duplicata (ID + status + mtime), grava signals\ e log em historico\.
  NÃO chama API OpenAI cobrada. Notifica o Cursor via signal file + hook opcional.

.NOTES
  Parar: Ctrl+C na janela do processo.
#>

[CmdletBinding()]
param(
    [string]$ProjectRoot = "",
    [int]$DebounceMs = 800,
    [switch]$Once
)

$ErrorActionPreference = "Stop"

if ([string]::IsNullOrWhiteSpace($ProjectRoot)) {
    $ProjectRoot = Split-Path -Parent $PSScriptRoot
}

$HandoffDir = Join-Path $ProjectRoot "docs\handoff"
$SignalsDir = Join-Path $HandoffDir "signals"
$HistoricoDir = Join-Path $HandoffDir "historico"
$LastSeenPath = Join-Path $HandoffDir ".last-seen.json"
$LogPath = Join-Path $HistoricoDir "watcher.log"
$WatchFiles = @("para-gpt.md", "do-gpt.md", "estado.md")
$HookCandidates = @(
    (Join-Path $ProjectRoot "scripts\hooks\on-handoff-signal.ps1"),
    (Join-Path $ProjectRoot "scripts\hooks\on-handoff-signal.cmd")
)

foreach ($dir in @($HandoffDir, $SignalsDir, $HistoricoDir)) {
    if (-not (Test-Path -LiteralPath $dir)) {
        New-Item -ItemType Directory -Force -Path $dir | Out-Null
    }
}

function Write-HandoffLog {
    param([string]$Message, [string]$Level = "INFO")
    $ts = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $line = "[$ts] [$Level] $Message"
    # Log write must never kill the watcher ($ErrorActionPreference=Stop).
    # Prefer AppendAllText (share-friendly) with short retry on lock/IO errors.
    $written = $false
    $lastErr = $null
    for ($attempt = 1; $attempt -le 3; $attempt++) {
        try {
            [System.IO.File]::AppendAllText(
                $LogPath,
                ($line + [Environment]::NewLine),
                [System.Text.Encoding]::UTF8
            )
            $written = $true
            break
        }
        catch [System.IO.IOException] {
            $lastErr = $_.Exception.Message
            Start-Sleep -Milliseconds 75
        }
        catch {
            $lastErr = $_.Exception.Message
            break
        }
    }
    if (-not $written) {
        Write-Host "WARN: falha ao gravar watcher.log ($lastErr)" -ForegroundColor Yellow
    }
    Write-Host $line
}

function Get-FileMtimeUtcString {
    param([string]$Path)
    if (-not (Test-Path -LiteralPath $Path)) { return "" }
    return (Get-Item -LiteralPath $Path).LastWriteTimeUtc.ToString("o")
}

function Read-LastSeen {
    if (-not (Test-Path -LiteralPath $LastSeenPath)) {
        return [ordered]@{
            version    = 1
            updated_at = ""
            processed  = @{}
            files      = @{}
        }
    }
    try {
        $raw = Get-Content -LiteralPath $LastSeenPath -Raw -Encoding UTF8
        if ([string]::IsNullOrWhiteSpace($raw)) {
            return [ordered]@{ version = 1; updated_at = ""; processed = @{}; files = @{} }
        }
        $obj = $raw | ConvertFrom-Json
        $processed = @{}
        if ($null -ne $obj.processed) {
            $obj.processed.PSObject.Properties | ForEach-Object { $processed[$_.Name] = $_.Value }
        }
        $files = @{}
        if ($null -ne $obj.files) {
            $obj.files.PSObject.Properties | ForEach-Object { $files[$_.Name] = $_.Value }
        }
        return [ordered]@{
            version    = 1
            updated_at = [string]$obj.updated_at
            processed  = $processed
            files      = $files
        }
    }
    catch {
        Write-HandoffLog "Falha ao ler .last-seen.json: $($_.Exception.Message)" "WARN"
        return [ordered]@{ version = 1; updated_at = ""; processed = @{}; files = @{} }
    }
}

function Save-LastSeen {
    param($State)
    $State.updated_at = (Get-Date).ToUniversalTime().ToString("o")
    $json = $State | ConvertTo-Json -Depth 6
    $tmp = "$LastSeenPath.tmp"
    Set-Content -LiteralPath $tmp -Value $json -Encoding UTF8 -NoNewline
    Move-Item -LiteralPath $tmp -Destination $LastSeenPath -Force
}

function Get-HandoffMeta {
    param([string]$Path, [string]$FileName)

    $text = ""
    if (Test-Path -LiteralPath $Path) {
        # Leitura tolerante a arquivo sendo escrito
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

    if ($FileName -eq "estado.md") {
        if ($text -match '(?im)^\s*id\s*:\s*(HANDOFF-[A-Z0-9-]+)\s*$') { $id = $Matches[1].ToUpper() }
        if ($text -match '(?im)^\s*status\s*:\s*([A-Z_]+)\s*$') { $status = $Matches[1].ToUpper() }
    }
    else {
        if ($text -match '(?im)^\s*ID\s*:\s*(HANDOFF-[A-Z0-9-]+)\s*$') { $id = $Matches[1].ToUpper() }
        if ($text -match '(?im)^\s*Status\s*:\s*([A-Z_]+)\s*$') { $status = $Matches[1].ToUpper() }
        if ([string]::IsNullOrWhiteSpace($id) -and $text -match '(?im)^\s*Referência\s*:\s*(HANDOFF-[A-Z0-9-]+)\s*$') {
            $id = $Matches[1].ToUpper()
        }
    }

    $mtime = Get-FileMtimeUtcString -Path $Path
    return [pscustomobject]@{
        Id     = $id
        Status = $status
        Mtime  = $mtime
        Path   = $Path
        Name   = $FileName
    }
}

function Get-ActionHint {
    param([string]$Status, [string]$FileName)
    switch ($Status) {
        "AGUARDANDO_CURSOR" { return "process_gpt_reply" }
        "AGUARDANDO_GPT" { return "wait_for_gpt" }
        "PROCESSANDO_GPT" { return "gpt_in_progress" }
        "AGUARDANDO_RENATO" { return "notify_renato" }
        "ERRO" { return "handle_error" }
        "OK" { return "idle" }
        default {
            if ($FileName -eq "do-gpt.md") { return "inspect_do_gpt" }
            if ($FileName -eq "para-gpt.md") { return "inspect_para_gpt" }
            return "inspect_estado"
        }
    }
}

function Invoke-OptionalHook {
    param([string]$SignalPath)
    foreach ($hook in $HookCandidates) {
        if (-not (Test-Path -LiteralPath $hook)) { continue }
        try {
            Write-HandoffLog "Hook local: $hook"
            if ($hook -like "*.ps1") {
                & powershell -NoProfile -ExecutionPolicy Bypass -File $hook -SignalPath $SignalPath
            }
            else {
                & cmd /c "`"$hook`" `"$SignalPath`""
            }
            return
        }
        catch {
            Write-HandoffLog "Hook falhou ($hook): $($_.Exception.Message)" "WARN"
        }
    }
}

function Write-Signal {
    param($Meta, $LastSeen)

    if ([string]::IsNullOrWhiteSpace($Meta.Id) -or [string]::IsNullOrWhiteSpace($Meta.Status)) {
        Write-HandoffLog "Ignorado $($Meta.Name): ID/status ausente (id='$($Meta.Id)' status='$($Meta.Status)')" "DEBUG"
        # Ainda assim registra mtime para não reprocessar eco de template vazio repetido
        $LastSeen.files[$Meta.Name] = [ordered]@{
            mtime_utc = $Meta.Mtime
            id        = $Meta.Id
            status    = $Meta.Status
        }
        return $false
    }

    $key = "$($Meta.Id)|$($Meta.Status)|$($Meta.Name)|$($Meta.Mtime)"
    if ($LastSeen.processed.ContainsKey($key)) {
        Write-HandoffLog "Anti-duplicata: já processado $key" "DEBUG"
        return $false
    }

    $prev = $null
    if ($LastSeen.files.ContainsKey($Meta.Name)) {
        $prev = $LastSeen.files[$Meta.Name]
    }
    if ($null -ne $prev) {
        $prevId = [string]$prev.id
        $prevStatus = [string]$prev.status
        $prevMtime = [string]$prev.mtime_utc
        if ($prevId -eq $Meta.Id -and $prevStatus -eq $Meta.Status -and $prevMtime -eq $Meta.Mtime) {
            Write-HandoffLog "Eco ignorado: $($Meta.Name) id/status/mtime iguais" "DEBUG"
            return $false
        }
    }

    $stamp = Get-Date -Format "yyyyMMdd-HHmmssfff"
    $safeId = ($Meta.Id -replace '[^\w\-]', '_')
    $safeStatus = ($Meta.Status -replace '[^\w\-]', '_')
    $signalName = "signal-$safeId-$safeStatus-$stamp.json"
    $signalPath = Join-Path $SignalsDir $signalName

    $payload = [ordered]@{
        schema_version     = 1
        project            = "Monitoramento - Sites"
        created_at_local   = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
        created_at_utc     = (Get-Date).ToUniversalTime().ToString("o")
        id                 = $Meta.Id
        status             = $Meta.Status
        source_file        = $Meta.Name
        source_path        = $Meta.Path
        source_mtime_utc   = $Meta.Mtime
        action_hint        = (Get-ActionHint -Status $Meta.Status -FileName $Meta.Name)
        cursor_instruction = "Ler docs/handoff/do-gpt.md e docs/handoff/estado.md se AGUARDANDO_CURSOR; seguir docs/handoff/README.md."
        openai_api_called  = $false
    }

    $tmp = "$signalPath.tmp"
    ($payload | ConvertTo-Json -Depth 5) | Set-Content -LiteralPath $tmp -Encoding UTF8
    Move-Item -LiteralPath $tmp -Destination $signalPath -Force

    $LastSeen.processed[$key] = (Get-Date).ToUniversalTime().ToString("o")
    $LastSeen.files[$Meta.Name] = [ordered]@{
        mtime_utc = $Meta.Mtime
        id        = $Meta.Id
        status    = $Meta.Status
    }

    Write-HandoffLog "Signal criado: $signalName (id=$($Meta.Id) status=$($Meta.Status) file=$($Meta.Name))"
    Invoke-OptionalHook -SignalPath $signalPath
    return $true
}

function Process-HandoffFile {
    param([string]$FileName, $LastSeen)
    $path = Join-Path $HandoffDir $FileName
    if (-not (Test-Path -LiteralPath $path)) {
        Write-HandoffLog "Arquivo ausente: $FileName" "WARN"
        return
    }
    $meta = Get-HandoffMeta -Path $path -FileName $FileName
    [void](Write-Signal -Meta $meta -LastSeen $LastSeen)
}

# --- estado inicial ---
$script:LastSeen = Read-LastSeen
# Estado compartilhado: Action de Register-ObjectEvent roda noutro runspace.
# $script: NÃO é compartilhado — usar MessageData + hashtable sincronizada.
$shared = [hashtable]::Synchronized(@{
        Pending     = @{}
        PendingLock = New-Object object
        WatchFiles  = $WatchFiles
    })

Write-HandoffLog "Watcher iniciado. Root=$ProjectRoot Handoff=$HandoffDir DebounceMs=$DebounceMs"
Write-HandoffLog "API OpenAI: desligada por padrão (somente signal local)."

# Scan inicial (sem flood de signals se já processado)
foreach ($f in $WatchFiles) {
    Process-HandoffFile -FileName $f -LastSeen $script:LastSeen
}
Save-LastSeen -State $script:LastSeen

if ($Once) {
    Write-HandoffLog "Modo -Once: encerrando após scan."
    exit 0
}

$watcher = New-Object System.IO.FileSystemWatcher
$watcher.Path = $HandoffDir
$watcher.Filter = "*.md"
$watcher.IncludeSubdirectories = $false
$watcher.NotifyFilter = [System.IO.NotifyFilters]::LastWrite -bor [System.IO.NotifyFilters]::FileName -bor [System.IO.NotifyFilters]::Size
$watcher.EnableRaisingEvents = $true

$onChange = {
    $state = $Event.MessageData
    $name = $Event.SourceEventArgs.Name
    if ($state.WatchFiles -notcontains $name) { return }

    $now = Get-Date
    [System.Threading.Monitor]::Enter($state.PendingLock)
    try {
        $state.Pending[$name] = $now
    }
    finally {
        [System.Threading.Monitor]::Exit($state.PendingLock)
    }
}

$handlers = @()
$handlers += Register-ObjectEvent -InputObject $watcher -EventName Changed -Action $onChange -MessageData $shared
$handlers += Register-ObjectEvent -InputObject $watcher -EventName Created -Action $onChange -MessageData $shared
$handlers += Register-ObjectEvent -InputObject $watcher -EventName Renamed -Action $onChange -MessageData $shared

Write-HandoffLog "FileSystemWatcher ativo. Ctrl+C para parar."

try {
    while ($true) {
        Start-Sleep -Milliseconds 200
        $due = @()
        $cutoff = (Get-Date).AddMilliseconds(-$DebounceMs)

        [System.Threading.Monitor]::Enter($shared.PendingLock)
        try {
            foreach ($key in @($shared.Pending.Keys)) {
                if ($shared.Pending[$key] -le $cutoff) {
                    $due += $key
                    $shared.Pending.Remove($key)
                }
            }
        }
        finally {
            [System.Threading.Monitor]::Exit($shared.PendingLock)
        }

        if ($due.Count -eq 0) { continue }

        $dirty = $false
        foreach ($name in ($due | Select-Object -Unique)) {
            try {
                Process-HandoffFile -FileName $name -LastSeen $script:LastSeen
                $dirty = $true
            }
            catch {
                Write-HandoffLog "Erro ao processar $name : $($_.Exception.Message)" "ERROR"
            }
        }
        if ($dirty) {
            Save-LastSeen -State $script:LastSeen
        }
    }
}
finally {
    Write-HandoffLog "Watcher encerrando..."
    $watcher.EnableRaisingEvents = $false
    foreach ($h in $handlers) {
        Unregister-Event -SourceIdentifier $h.Name -ErrorAction SilentlyContinue
        Remove-Job -Id $h.Id -Force -ErrorAction SilentlyContinue
    }
    $watcher.Dispose()
    Save-LastSeen -State $script:LastSeen
    Write-HandoffLog "Watcher parado."
}
