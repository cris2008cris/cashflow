# FinEmpire 360 — Arquitectura de Base de Datos y Modelo Entidad-Relación

## Estructura Relacional Normalizada

El modelo soporta tanto modo Multi-Tenant (preparado para SaaS) como multi-empresa con aislamiento estricto, partida doble para operaciones reales, historial de auditoría y almacenamiento de simulaciones desacopladas de la contabilidad real.

```mermaid
erDiagram
    User ||--o{ BusinessMember : belongs_to
    User ||--o{ FinancialAccount : owns
    User ||--o{ IncomeSource : registers
    User ||--o{ ExpenseCategory : configures
    User ||--o{ Asset : owns
    User ||--o{ Debt : contracts
    User ||--o{ FinancialGoal : sets
    User ||--o{ FinancialScenario : creates

    Business ||--o{ BusinessMember : has
    Business ||--o{ FinancialAccount : has
    Business ||--o{ Product : offers
    Business ||--o{ Service : provides
    Business ||--o{ Customer : interacts
    Business ||--o{ Supplier : purchases_from
    Business ||--o{ Transaction : records
    Business ||--o{ JournalEntry : posts

    Product ||--o{ InventoryMovement : tracks
    Product ||--o{ SaleDetail : itemizes
    Product ||--o{ PurchaseDetail : items

    JournalEntry ||--|{ JournalEntryLine : contains
    FinancialAccount ||--o{ JournalEntryLine : reconciles

    Debt ||--o{ DebtPayment : records
    Debt ||--o{ AmortizationSchedule : generates

    FinancialGoal ||--o{ GoalContribution : receives

    FinancialScenario ||--o{ SimulationParameter : configures
```

### Principales Entidades Implementadas:
1. `User`: Perfil, credenciales seguras (Argon2/bcrypt), rol, preferencias de visualización (moneda principal NIO, secundaria USD).
2. `Business`: Empresas ilimitadas (Pos-Code, Microferretería, Servicios tecnológicos, etc.), rubro, modelo, capital, socios y participación.
3. `FinancialAccount`: Cuentas personales y de negocio (Efectivo, Cajas, Bancos, Tarjetas, Billeteras).
4. `Currency & ExchangeRate`: Historial de tipos de cambio (NIO base, USD secundario, referencia C$36.6243).
5. `Transaction & Transfer`: Movimientos clasificados (ingresos recurrentes/extraordinarios, egresos fijos/variables/esenciales/discrecionales, transferencias internas sin impacto en P&L).
6. `Product & Service`: Estructura detallada de costos (compra, transporte, arancel, empaque, comisión, otros), inventario mínimo/máximo, precios minorista/mayorista, cálculos en tiempo real.
7. `InventoryMovement`: Entradas, salidas, ajustes, costo promedio ponderado.
8. `Debt & DebtPayment`: Amortización francesa/alemana, tasas, cálculo avalancha y bola de nieve.
9. `Asset & Liability`: Activos fijos, vida útil, depreciación acumulada.
10. `FinancialGoal`: Metas financieras cuantitativas, aportes periódicos, simulador de viabilidad.
11. `Simulation & FinancialScenario`: Simulaciones de productos, ideas de negocio, SaaS y escenarios (pesimista, conservador, realista, optimista, crisis) completamente aisladas de los registros contables reales.
