# FinEmpire 360 V3.0 — Estrategia de Migración y Preservación de Datos (DATA_MIGRATION)

## 1. Principio Fundamental de Preservación

> **REGLA SUPREMA**: Ningún dato real preexistente en Firestore (`cashflow-e57bf`) ni en el respaldo local será eliminado, truncado ni sobrescrito por información demostrativa.

---

## 2. Respaldo Integral Previo (Snapshot V2)

Antes de cualquier migración, se ha generado el respaldo completo en:
- **Directorio de Respaldo**: `backups/v2_state_pre_v3/`
- **Contenido**: 44 archivos fuente íntegros de `src/`, configuraciones de entorno y dependencias.
- **Commit Base en Git**: `7d16b5e` en la rama `main`.
- **Rama Aislada de Desarrollo**: `v3-financial-freedom`.

---

## 3. Mapeo de Colecciones Existentes a V3

Las colecciones existentes en Firestore conservan su esquema y se enriquecen con campos retrocompatibles:

| Colección Existente | Modificación en V3 | Compatibilidad |
| :--- | :--- | :--- |
| `businesses` | Se añade `accountingCodePrefix` y `assignedCapital`. | Retrocompatible (campos opcionales). |
| `accounts` | Se vincula con cuenta de mayor del Catálogo (`accountingAccountId`). | Retrocompatible. |
| `incomeSources` | Se añade indicador de pasividad real (`isPassiveIncome: boolean`). | Retrocompatible. |
| `expenseCategories` | Se vincula con cuenta contable de Gastos (clase 6). | Retrocompatible. |
| `transactions` | Cada transacción genera un `journalEntryId` para trazabilidad contable. | Retrocompatible. |
| `products` | Se añaden campos para cálculo de lote, rotación y clasificación ABC. | Retrocompatible. |
| `debts` | Se añade desglose de amortización de principal vs intereses. | Retrocompatible. |
| `assets` | Se añade vinculación contable con cuentas de Activo No Corriente y Depreciación Acumulada. | Retrocompatible. |
| `goals` | Se vincula con acciones estratégicas diarias/semanales. | Retrocompatible. |
| `scenarios` | Se asocian con indicadores macroeconómicos de Nicaragua. | Retrocompatible. |
| `exchangeRates` | Conserva histórico inmutable. | Intacto. |
| `moneyDistribution` | Conserva regla 30/10/60. | Intacto. |

---

## 4. Inicialización Segura de Nuevas Colecciones V3

Las nuevas entidades se inicializan únicamente si la colección está vacía en Firestore:

```typescript
// Patrón de inicialización no destructivo
export async function initializeCollectionIfEmpty<T>(
  collName: string,
  initialData: T[]
): Promise<void> {
  const snap = await getDocs(collection(db, collName));
  if (snap.empty) {
    console.log(`🌱 Sembrando nueva colección ${collName}...`);
    for (const item of initialData) {
      await setDoc(doc(db, collName, (item as any).id), item);
    }
  } else {
    console.log(`ℹ️ Colección ${collName} ya posee datos en Firestore. Se preservan intactos.`);
  }
}
```

Nuevas colecciones a inicializar:
1. `accountingAccounts`: Catálogo de 6 clases contables y cuentas básicas.
2. `journalEntries`: Libro diario contable.
3. `journalEntryLines`: Asientos con balance estricto Debe = Haber.
4. `compoundPlans`: Planes de inversión y acumulación compuesta.
5. `freedomProfiles`: 6 perfiles de estilo de vida para libertad financiera.
6. `economicIndicators`: Indicadores macroeconómicos oficiales de Nicaragua.
7. `tradeStatistics`: Estadísticas de importación/exportación SAC.
8. `businessOpportunities`: Radar de oportunidades evaluadas.
9. `supplierCatalogs`: Proveedores y cotizaciones comparadas.
10. `salesLeads`: Embudo CRM comercial.
11. `timeEntries`: Bitácora de productividad y horas invertidas.

---

## 5. Procedimiento de Reversión (Rollback Plan)

Si durante la ejecución de alguna fase se detectara una inconsistencia imprevista:
1. Ejecutar `git checkout main` para regresar de inmediato al commit V2.0 estable verificado.
2. La base de datos Firestore conserva sus documentos originales intactos ya que las nuevas entidades operan en colecciones separadas con prefijos independientes.
