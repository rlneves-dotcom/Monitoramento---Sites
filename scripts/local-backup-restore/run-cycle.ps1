#Requires -Version 5.1
<#
.SYNOPSIS
  Ciclo local SPRINT-085: seed 2 orgs → pg_dump → wipe descartável → pg_restore → verify.

.NOTES
  Limpeza (-v) SOMENTE no docker-compose.restore-harness.yml (nunca no compose principal).
#>
[CmdletBinding()]
param(
  [string]$RepoRoot = ""
)

$ErrorActionPreference = "Stop"
if (-not $RepoRoot) {
  $here = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $MyInvocation.MyCommand.Path }
  $RepoRoot = (Resolve-Path (Join-Path $here "..\..")).Path
}
Set-Location -LiteralPath $RepoRoot

$MainContainer = "monitoramento-sites-db"
$HarnessCompose = Join-Path $RepoRoot "docker-compose.restore-harness.yml"
$HarnessContainer = "monitoramento-sites-db-restore-harness"
$Artifacts = Join-Path $RepoRoot "artifacts\local-backups"
$DumpFile = Join-Path $Artifacts "sprint-085-local.dump"
$ExpectedJson = Join-Path $Artifacts "expected-fingerprint.json"
$ReportJson = Join-Path $Artifacts "restore-report.json"
$RestoreUrl = "postgresql://monitoramento:monitoramento_local_dev@localhost:5434/monitoramento?schema=public"

New-Item -ItemType Directory -Force -Path $Artifacts | Out-Null

function Assert-MainDb {
  $running = docker ps --format "{{.Names}}" | Where-Object { $_ -eq $MainContainer }
  if (-not $running) {
    throw "Container $MainContainer não está em execução. Suba o compose principal primeiro."
  }
}

function Wait-HarnessHealthy {
  for ($i = 0; $i -lt 40; $i++) {
    $status = docker inspect --format="{{.State.Health.Status}}" $HarnessContainer 2>$null
    if ($status -eq "healthy") { return }
    Start-Sleep -Seconds 2
  }
  throw "Harness $HarnessContainer não ficou healthy a tempo."
}

Write-Host "== SPRINT-085 backup/restore cycle =="
Assert-MainDb

Write-Host "1) Seed duas organizações de teste no DB principal"
npx --yes tsx scripts/local-backup-restore/seed-two-orgs.ts
if ($LASTEXITCODE -ne 0) { throw "seed-two-orgs falhou" }

Write-Host "2) Fingerprint esperado"
npx --yes tsx scripts/local-backup-restore/fingerprint.ts $ExpectedJson
if ($LASTEXITCODE -ne 0) { throw "fingerprint falhou" }

Write-Host "3) pg_dump (custom) no container principal"
docker exec $MainContainer pg_dump -U monitoramento -Fc -f /tmp/sprint-085.dump monitoramento
if ($LASTEXITCODE -ne 0) { throw "pg_dump falhou" }
docker cp "${MainContainer}:/tmp/sprint-085.dump" $DumpFile
if (-not (Test-Path -LiteralPath $DumpFile)) { throw "Dump não copiado: $DumpFile" }

$HarnessProject = "monitoramento-restore-harness"

Write-Host "4) Wipe + sobe instância DESCARTÁVEL (somente harness)"
docker compose -p $HarnessProject -f $HarnessCompose down -v
docker compose -p $HarnessProject -f $HarnessCompose up -d
Wait-HarnessHealthy

Write-Host "5) pg_restore no harness"
docker cp $DumpFile "${HarnessContainer}:/tmp/sprint-085.dump"
docker exec $HarnessContainer pg_restore -U monitoramento -d monitoramento --clean --if-exists --no-owner /tmp/sprint-085.dump
# pg_restore pode retornar 1 com warnings; checar se tabelas existem
$tables = docker exec $HarnessContainer psql -U monitoramento -d monitoramento -tAc "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='public' AND table_name='Organization'"
if ($tables.Trim() -ne "1") { throw "pg_restore aparentemente incompleto (Organization ausente)" }

Write-Host "6) Verificar fingerprint + integridade + isolamento no restore"
$env:DATABASE_URL = $RestoreUrl
npx --yes tsx scripts/local-backup-restore/verify-restored.ts $ExpectedJson $ReportJson
$verifyCode = $LASTEXITCODE

Write-Host "7) Derruba harness descartável (-v)"
docker compose -p $HarnessProject -f $HarnessCompose down -v

if ($verifyCode -ne 0) {
  Write-Host "VERIFY FAIL — ver $ReportJson"
  exit $verifyCode
}

Write-Host "ALL PASS — report: $ReportJson"
exit 0
