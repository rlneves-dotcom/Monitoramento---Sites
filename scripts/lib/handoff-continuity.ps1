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
