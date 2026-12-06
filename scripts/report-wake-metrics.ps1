#Requires -Version 5.1
<#
.SYNOPSIS
  Contagens A4 a partir de wake-api.log / wake-hook.log (sem estimar tokens).
#>
[CmdletBinding()]
param(
    [string]$ProjectRoot = "",
    [int]$TailLines = 500
)

if ([string]::IsNullOrWhiteSpace($ProjectRoot)) {
    $ProjectRoot = Split-Path -Parent $PSScriptRoot
}

$apiLog = Join-Path $ProjectRoot "docs\handoff\historico\wake-api.log"
$hookLog = Join-Path $ProjectRoot "docs\handoff\historico\wake-hook.log"

function Get-TailLines {
    param([string]$Path, [int]$N)
    if (-not (Test-Path -LiteralPath $Path)) { return @() }
    return Get-Content -LiteralPath $Path -Tail $N -Encoding UTF8 -ErrorAction SilentlyContinue
}

$api = Get-TailLines -Path $apiLog -N $TailLines
$hook = Get-TailLines -Path $hookLog -N $TailLines

$metrics = [ordered]@{
    apiLogLinesSampled   = $api.Count
    hookLogLinesSampled  = $hook.Count
    prepareFollowup      = ($api | Select-String -SimpleMatch "Prepare followup").Count
    postOk               = ($api | Select-String -SimpleMatch "POST OK").Count
    post409              = ($api | Select-String -SimpleMatch "POST 409").Count
    steerOk              = ($api | Select-String -SimpleMatch "STEER OK").Count
    steerFail            = ($api | Select-String -SimpleMatch "STEER FAIL").Count
    postFail             = ($api | Select-String -SimpleMatch "POST FAIL").Count
    dupSkip              = ($api | Select-String -SimpleMatch "Dup skip").Count
    coalesceSkip         = ($api | Select-String -SimpleMatch "Coalesce skip").Count
    wakeEnqueuedHook     = ($hook | Select-String -SimpleMatch "Wake enfileirado").Count
    wakeApiDispatched    = ($hook | Select-String -SimpleMatch "Wake API followup disparado").Count
}

$metrics | ConvertTo-Json -Compress
$metrics.GetEnumerator() | ForEach-Object { Write-Host ("{0}={1}" -f $_.Key, $_.Value) }
