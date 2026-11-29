# FinEmpire 360 - Script de Respaldo Automatizado
param (
    [string]$BackupDir = "backups"
)

$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$targetFolder = Join-Path $PSScriptRoot "..\$BackupDir"
if (!(Test-Path $targetFolder)) {
    New-Item -ItemType Directory -Path $targetFolder | Out-Null
}

$dbFile = Join-Path $PSScriptRoot "..\backend\prisma\dev.db"
$backupFile = Join-Path $targetFolder "finempire_backup_$timestamp.db"

if (Test-Path $dbFile) {
    Copy-Item $dbFile $backupFile
    Write-Host "✅ Respaldo de base de datos generado con éxito: $backupFile" -ForegroundColor Green
} else {
    Write-Host "⚠️ No se encontró dev.db en backend\prisma" -ForegroundColor Yellow
}
