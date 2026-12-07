#Requires -Version 5.1
<#
.SYNOPSIS
  Funções puras de coalescência de wake (SPRINT-010 A3).
  Correlação: mesmo ID + par RESPONDIDO/AGUARDANDO_CURSOR + source_file complementar
  (do-gpt.md ↔ estado.md) + entrega confirmada do primeiro follow-up dentro da janela.
#>

function Get-HandoffSiblingStatus {
    param([string]$Status)
    $s = $Status.Trim().ToUpperInvariant()
    if ($s -eq "RESPONDIDO") { return "AGUARDANDO_CURSOR" }
    if ($s -eq "AGUARDANDO_CURSOR") { return "RESPONDIDO" }
    return $null
}

function Get-HandoffComplementarySource {
    param([string]$SourceFile)
    $f = ([string]$SourceFile).Trim().ToLowerInvariant()
    if ($f -eq "do-gpt.md") { return "estado.md" }
    if ($f -eq "estado.md") { return "do-gpt.md" }
    return $null
}

function Test-HandoffReplyPairCorrelation {
    param(
        [string]$IdA,
        [string]$StatusA,
        [string]$SourceFileA,
        [string]$IdB,
        [string]$StatusB,
        [string]$SourceFileB
    )
    $ida = $IdA.Trim().ToUpperInvariant()
    $idb = $IdB.Trim().ToUpperInvariant()
    if ([string]::IsNullOrWhiteSpace($ida) -or $ida -ne $idb) { return $false }

    $sib = Get-HandoffSiblingStatus -Status $StatusA
    if ($null -eq $sib) { return $false }
    if ($sib -ne $StatusB.Trim().ToUpperInvariant()) { return $false }

    $comp = Get-HandoffComplementarySource -SourceFile $SourceFileA
    if ($null -eq $comp) { return $false }
    if ($comp -ne ([string]$SourceFileB).Trim().ToLowerInvariant()) { return $false }

    # Ambos devem ser o par canônico GPT→Cursor
    $sources = @(
        ([string]$SourceFileA).Trim().ToLowerInvariant(),
        ([string]$SourceFileB).Trim().ToLowerInvariant()
    ) | Sort-Object
    if ($sources[0] -ne "do-gpt.md" -or $sources[1] -ne "estado.md") { return $false }

    return $true
}

function Test-HandoffCoalesceWindow {
    param(
        [datetime]$FirstUtc,
        [datetime]$SecondUtc,
        [double]$WindowSeconds = 3
    )
    $delta = [math]::Abs(($SecondUtc.ToUniversalTime() - $FirstUtc.ToUniversalTime()).TotalSeconds)
    return ($delta -le $WindowSeconds)
}

function Test-ShouldCoalesceWake {
    param(
        [hashtable]$DeliveryRecord,
        [string]$IncomingId,
        [string]$IncomingStatus,
        [string]$IncomingSourceFile,
        [datetime]$IncomingUtc,
        [double]$WindowSeconds = 3
    )
    if ($null -eq $DeliveryRecord) { return $false }
    if ([string]::IsNullOrWhiteSpace([string]$DeliveryRecord.delivery)) { return $false }
    $del = [string]$DeliveryRecord.delivery
    if ($del -ne "POST_OK" -and $del -ne "STEER_OK") { return $false }

    $okPair = Test-HandoffReplyPairCorrelation `
        -IdA ([string]$DeliveryRecord.id) `
        -StatusA ([string]$DeliveryRecord.status) `
        -SourceFileA ([string]$DeliveryRecord.sourceFile) `
        -IdB $IncomingId `
        -StatusB $IncomingStatus `
        -SourceFileB $IncomingSourceFile
    if (-not $okPair) { return $false }

    try {
        $firstUtc = [datetime]::Parse([string]$DeliveryRecord.deliveredAtUtc, $null, [System.Globalization.DateTimeStyles]::RoundtripKind)
    }
    catch {
        return $false
    }

    if (-not (Test-HandoffCoalesceWindow -FirstUtc $firstUtc -SecondUtc $IncomingUtc -WindowSeconds $WindowSeconds)) {
        return $false
    }
    return $true
}

function New-HandoffDeliveryRecord {
    param(
        [string]$Id,
        [string]$Status,
        [string]$SourceFile,
        [string]$Delivery,
        [string]$SignalLeaf = "",
        [datetime]$DeliveredAtUtc = [datetime]::UtcNow
    )
    return @{
        id             = $Id.Trim().ToUpperInvariant()
        status         = $Status.Trim().ToUpperInvariant()
        sourceFile     = ([string]$SourceFile).Trim().ToLowerInvariant()
        delivery       = $Delivery
        signalLeaf     = $SignalLeaf
        deliveredAtUtc = $DeliveredAtUtc.ToUniversalTime().ToString("o")
    }
}
