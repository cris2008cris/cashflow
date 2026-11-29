# FinEmpire 360 V3.0 — Arquitectura del Sistema (ARCHITECTURE_V3)

## 1. Visión Arquitectónica General

FinEmpire 360 V3.0 — Financial Freedom Edition adopta una **Arquitectura en Capas Limpias (Clean Layered Architecture)** con motor contable de partida doble, servicios reactivos en la nube (Firebase Firestore) y módulos analíticos puros en el cliente.

```mermaid
graph TD
    UI["Capa de Presentación (React 18 + Tailwind + Recharts)"]
    CTX["Capa de Estado Global y Contexto (FinancialContext)"]
    API["Capa de Servicios y Fachada API (src/api.ts)"]
    ENG["Motor Financiero & Contable Puro (financial-math.ts + accounting.ts)"]
    DB["Capa de Persistencia & Sincronización (firestoreService.ts)"]
    CLOUD["Google Firebase Firestore (cashflow-e57bf)"]
    LOCAL["Caché de Respaldo Local (IndexedDB / localStorage)"]

    UI --> CTX
    CTX --> API
    API --> ENG
    API --> DB
    DB --> CLOUD
    DB --> LOCAL
```

---

## 2. Capas del Sistema

### 2.1 Capa de Presentación (UI)
- **Vistas Especializadas**: 25+ vistas temáticas organizadas por áreas de responsabilidad (Dashboard, Contabilidad, Capital, Interés Compuesto, Libertad Financiera, Observatorio Nicaragua, Radar, Deudas, Empresas, CRM, Monte Carlo, Reportes, etc.).
- **Componentes Atómicos y Moleculares**: Modales de registro contable, tablas de amortización, gráficos interactivos Recharts, medidores de liquidez, y tarjetas glassmorphism.
- **Enrutamiento Reactivo**: Controlado centralmente por `activeTab` en `FinancialContext` para asegurar transiciones sin recargas ni latencia de red.

### 2.2 Capa de Dominio Financiero y Contable (Core Engines)
- **`src/common/accounting.ts`**: Motor de partida doble.
  - Generación de asientos contables (`JournalEntry`) con Debe y Haber balanceados.
  - Validación de partida doble: $\sum Debe = \sum Haber$.
  - Mapeo automático de transacciones operativas a cuentas del Catálogo General.
  - Generación de Balanza de Comprobación, Libro Diario y Mayor.
- **`src/common/financial-math.ts`**: Motor de fórmulas matemáticas exactas (`Decimal.js`).
  - Motor avanzado de Interés Compuesto (TEA, periodicidades múltiples, anualidades ordinarias y anticipadas, inflación).
  - Algoritmos de amortización de préstamos (Sistema Francés y Alemán).
  - Evaluación de proyectos (VPN, TIR con flujos acumulados, Payback).
  - Métricas SaaS (MRR, ARR, LTV, CAC, Churn, Magic Number).
  - Simulador de Monte Carlo con distribuciones estadísticas y percentiles P10/P50/P90.

### 2.3 Capa de Integración y Servicios (`src/api.ts`)
- Fachada unificada que expone todas las operaciones a la UI.
- Garantiza que las vistas no se comuniquen directamente con Firestore de forma desordenada, asegurando validaciones y transformaciones de tipo consistentes.

### 2.4 Capa de Persistencia y Sincronización (`src/firebase/firestoreService.ts`)
- Conexión al proyecto `cashflow-e57bf`.
- Sincronización bidireccional en tiempo real con Firestore.
- Registro de transacciones atómicas e identificadores de idempotencia para evitar duplicados ante desconexiones.
- Aislamiento seguro por `userId`.

---

## 3. Modelo de Entidades y Colecciones de Base de Datos V3

```mermaid
erDiagram
    ACCOUNTING_ACCOUNT ||--o{ JOURNAL_ENTRY_LINE : "recibe cargos/abonos"
    JOURNAL_ENTRY ||--|{ JOURNAL_ENTRY_LINE : "contiene lineas balanceadas"
    FINANCIAL_ACCOUNT ||--o{ TRANSACTION : "registra movimientos"
    BUSINESS ||--o{ PRODUCT : "posee catalogo"
    BUSINESS ||--o{ FINANCIAL_ACCOUNT : "posee cuentas"
    USER ||--o{ BUSINESS : "es propietario"
    USER ||--o{ FINANCIAL_ACCOUNT : "es titular"
    USER ||--o{ DEBT : "gestiona pasivos"
    USER ||--o{ ASSET : "posee activos"
    USER ||--o{ COMPOUND_PLAN : "simula inversiones"
    USER ||--o{ FREEDOM_PROFILE : "define estilo de vida"
```

### Entidades Nuevas Incorporadas en V3:
1. `accountingAccounts`: Catálogo de cuentas contables clasificado por código (1. Activo, 2. Pasivo, 3. Patrimonio, 4. Ingresos, 5. Costos, 6. Gastos) con subcuentas ilimitadas.
2. `journalEntries`: Libro diario con encabezado de asiento (fecha, glosa/concepto, referencia, estado auditado).
3. `journalEntryLines`: Líneas del asiento contable con cuenta contable, monto debe y monto haber.
4. `capitalAllocations`: Registro de análisis de optimización de capital para fondos disponibles.
5. `compoundPlans`: Planes y simulaciones de interés compuesto guardados.
6. `freedomProfiles`: Perfiles de estilos de vida para el cálculo del Índice de Libertad Financiera.
7. `economicIndicators`: Series históricas y actuales de indicadores macroeconómicos de Nicaragua (BCN, INIDE, etc.).
8. `supplierCatalogs`: Registro de proveedores, cotizaciones y comparativas de precios.
9. `businessOpportunities`: Radar de oportunidades de negocio con matriz de puntuación y evidencia documentada.
10. `salesLeads`: CRM comercial con prospectos, etapas de embudo y tasas de conversión.
11. `timeEntries`: Registro de tiempo invertido del titular por negocio y cálculo de rentabilidad horaria.

---

## 4. Política de Aislamiento y Resguardo Patrimonial

1. **Partición Estricta Personal vs Negocios**:
   - Toda transacción pertenece a un ámbito: `isPersonal: true` (Finanzas Personales) o `businessId: 'biz-X'` (Empresa específica).
   - Ninguna transferencia de capital entre la cuenta personal y una empresa computa como ingreso o gasto; se asienta como Aporte de Capital o Retiro de Utilidades en el Patrimonio.
2. **Exclusión de Terceros**:
   - Queda terminantemente prohibido consolidar ingresos ajenos (como ingresos de la esposa). La plataforma refleja con exactitud la capacidad económica y patrimonial del titular.
3. **Resguardo de Datos**:
   - Todo cambio crítico queda registrado en una bitácora de auditoría (`auditLogs`) con fecha y valor previo.
