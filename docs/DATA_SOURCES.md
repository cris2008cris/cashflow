# FinEmpire 360 V3.0 — Fuentes de Información Económica y Comercial (DATA_SOURCES)

## 1. Misión del Observatorio de Inteligencia Económica

El Observatorio de Nicaragua en FinEmpire 360 V3.0 tiene como propósito suministrar indicadores económicos fácticos, oficiales y verificables para contextualizar la toma de decisiones financieras y comerciales del portafolio del titular.

---

## 2. Catálogo de Fuentes Oficiales Autorizadas

| Entidad / Fuente | Indicadores Oficiales Disponibles | Formatos de Publicación Oficial | URL / Referencia |
| :--- | :--- | :--- | :--- |
| **Banco Central de Nicaragua (BCN)** | PIB, Inflación mensual/anual, Tipo de cambio oficial, Remesas familiares, Reservas internacionales, Tasas de interés pasivas/activas, Balanza de pagos. | Informes PDF, Tablas Excel (XLSX/CSV), Estadísticas dinámicas Web. | `bcn.gob.ni` |
| **Instituto Nacional de Información de Desarrollo (INIDE)** | Índice de Precios al Consumidor (IPC), Costo de la Canasta Básica, Empleo, Censo y Demografía. | Boletines estadísticos mensuales (PDF / Excel). | `inide.gob.ni` |
| **Ministerio de Fomento, Industria y Comercio (MIFIC)** | Precios monitoreados de granos básicos, perecederos y canasta de consumo; Acuerdos comerciales internacionales. | Informes semanales de precios al consumidor. | `mific.gob.ni` |
| **Superintendencia de Bancos (SIBOIF)** | Indicadores del sistema financiero nacional, morosidad bancaria, colocación de créditos comerciales y de consumo. | Boletines mensuales de estadísticas bancarias. | `siboif.gob.ni` |
| **Dirección General de Servicios Aduaneros (DGA)** | Estadísticas de importación y exportación de mercancías bajo el Sistema Arancelario Centroamericano (SAC). | Reportes consolidados anuales y mensuales de aduanas. | `dga.gob.ni` |
| **Banco Mundial (World Bank Open Data)** | Series históricas de PIB per cápita, inflación, acceso al crédito, población activa de Nicaragua. | API REST JSON gratuita y documentada (`api.worldbank.org/v2/country/NIC`). | `worldbank.org` |
| **Fondo Monetario Internacional (FMI)** | Proyecciones macroeconómicas y balances fiscales del Artículo IV. | Base de datos WEO (World Economic Outlook). | `imf.org` |
| **UN Comtrade** | Comercio bilateral detallado de Nicaragua (principales socios: EE.UU., Centroamérica, China, México). | API REST pública y descargas CSV. | `comtradeplus.un.org` |

---

## 3. Arquitectura del Recolector y Normalización de Datos

```mermaid
flowchart TD
    S1["API Banco Mundial (JSON Oficial)"] --> N["Capa de Normalización y Validación"]
    S2["Archivos CSV/Excel BCN / INIDE"] --> N
    S3["Precios de Mercado MIFIC / Monitoreo"] --> N
    
    N --> V["Validación de Estructura e Integridad"]
    V --> D["Detector de Duplicados & Control de Versión"]
    D --> STORE["Colección Firestore: economicIndicators"]
    STORE --> UI["Observatorio Económico en Pantalla"]
```

### 3.1 Atributos Obligatorios por Observación Estadística:
- `id`: Identificador único canónico (ej. `NIC-CPI-2025-M10`).
- `indicatorCode`: Código estandarizado (ej. `INFLATION_ANNUAL`, `GDP_GROWTH`, `REMITTANCES_USD`).
- `indicatorName`: Nombre descriptivo (ej. "Inflación Interanual Nicaragua").
- `value`: Valor numérico exacto normalizado.
- `unit`: Unidad de medida (`PERCENT`, `USD_MILLIONS`, `NIO_PER_USD`, etc.).
- `period`: Período estadístico (ej. `2025-10`, `2025-Q3`, `2025`).
- `frequency`: Periodicidad (`MONTHLY`, `QUARTERLY`, `ANNUAL`).
- `source`: Nombre de la institución fuente oficial (ej. `Banco Central de Nicaragua`).
- `sourceUrl`: URL oficial de la publicación o reporte.
- `publishedAt`: Fecha oficial de publicación.
- `fetchedAt`: Fecha y hora de consulta por el sistema.
- `isEstimated`: Booleano que indica si es un dato preliminar/proyectado o definitivo.

---

## 4. Política Anti-Falsificación y Transparencia

1. **Prohibición de Datos Falsos**: Queda estrictamente prohibido simular o inventar estadísticas económicas nacionales sin citar su origen.
2. **Identificación de Desactualización**: Si un servicio externo o fuente oficial no está disponible, el sistema preserva el último dato registrado, marcándolo claramente como `DESACTUALIZADO (Última consulta: DD/MM/AAAA)`.
3. **Actualización Manual Accesible**: El usuario dispone de un botón visible para actualizar las series estadísticas o ingresar datos de nuevos boletines publicados por las instituciones.
