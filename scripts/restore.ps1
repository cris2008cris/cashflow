# FinEmpire 360 - Script de Restauración
param (
    [Parameter(Mandatory=$true)]
    [string]$BackupFilePath
)

if (!(Test-Path $BackupFilePath)) {
    Write-Host "❌ Error: El archivo de respaldo especificado no existe: $BackupFilePath" -ForegroundColor Red
    exit 1
}

$dbTarget = Join-Path $PSScriptRoot "..\backend\prisma\dev.db"
Copy-Item $BackupFilePath $dbTarget -Force

Write-Host "✅ Base de datos restaurada correctamente desde: $BackupFilePath" -ForegroundColor Green
