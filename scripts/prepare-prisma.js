const fs = require('fs');
const path = require('path');

const dbUrl = process.env.DATABASE_URL || '';
const backendPrismaDir = path.join(__dirname, '../backend/prisma');
const targetSchema = path.join(backendPrismaDir, 'schema.prisma');
const postgresSchema = path.join(backendPrismaDir, 'schema.postgresql.prisma');

if (dbUrl.startsWith('postgres') || dbUrl.startsWith('postgresql')) {
  console.log('🔄 Detectada base de datos PostgreSQL (Render / Producción). Aplicando schema.postgresql.prisma...');
  if (fs.existsSync(postgresSchema)) {
    fs.copyFileSync(postgresSchema, targetSchema);
    console.log('✅ schema.prisma actualizado a proveedor PostgreSQL.');
  }
} else {
  console.log('📁 Modo SQLite activo para desarrollo local.');
}
