# FinEmpire 360 V3.0 — Compendio de Fórmulas Matemáticas y Financieras (FINANCIAL_FORMULAS)

Este documento establece las especificaciones matemáticas canónicas implementadas en el motor financiero de FinEmpire 360 V3.0, garantizando el uso estricto de `Decimal.js` sin pérdida de precisión.

---

## 1. Motor de Interés Compuesto y Anualidades

### 1.1 Interés Compuesto Tradicional con Aportaciones

Para un capital inicial $VP$, tasa nominal anual $r$, capitalización $n$ veces al año y plazo $t$ años:

$$VF_{\text{capital}} = VP \times \left(1 + \frac{r}{n}\right)^{n \cdot t}$$

Cuando se proporciona una **Tasa Efectiva Anual ($TEA$)**, la tasa efectiva por período $i_p$ para una frecuencia de $n$ períodos anuales se deriva mediante equivalencia financiera exacta:

$$i_p = (1 + TEA)^{1/n} - 1$$

### 1.2 Anualidades con Aportaciones Periódicas ($A$)

#### Anualidad Vencida / Ordinaria (Aporte al final de cada período):
$$VF_{\text{aportes}} = A \times \frac{(1 + i)^m - 1}{i}$$
Donde $m = n \times t$ es el número total de períodos.

*Caso Especial: Tasa cero ($i = 0$):*
$$\lim_{i \to 0} A \times \frac{(1 + i)^m - 1}{i} = A \times m$$

#### Anualidad Anticipada (Aporte al inicio de cada período):
$$VF_{\text{anticipada}} = VF_{\text{aportes}} \times (1 + i) = A \times \frac{(1 + i)^m - 1}{i} \times (1 + i)$$

### 1.3 Ajuste por Inflación y Poder Adquisitivo Real

$$\text{Valor Real} = \frac{\text{Valor Nominal}}{(1 + f)^t}$$
Donde $f$ es la tasa de inflación anual promedio acumulada.

---

## 2. Casos de Prueba Obligatorios de Interés Compuesto (Sección 3)

### Caso de Prueba 1:
- **Capital inicial**: C$10,000
- **Tasa Efectiva Anual (TEA)**: 10% ($0.10$)
- **Plazo**: 2 años
- **Aportaciones**: C$0
- **Cálculo**:
  $$VF = 10,000 \times (1 + 0.10)^2 = 10,000 \times 1.21 = \mathbf{C\$12,100.00}$$
- **Resultado Esperado**: **C$12,100.00** exactos.

### Caso de Prueba 2:
- **Capital inicial**: C$0
- **Aporte mensual al final de cada mes ($A$)**: C$1,000
- **Tasa periódica mensual ($i$)**: 1% ($0.01$)
- **Plazo**: 12 meses ($m = 12$)
- **Cálculo**:
  $$VF = 1,000 \times \frac{(1.01)^{12} - 1}{0.01} = 1,000 \times \frac{1.12682503 - 1}{0.01} = \mathbf{C\$12,682.50}$$
- **Resultado Esperado**: **C$12,682.50** aproximado al centavo.

### Caso de Prueba 3 (Tasa Cero):
- **Capital inicial**: C$5,000
- **Aporte mensual ($A$)**: C$1,000
- **Tasa de interés ($i$)**: 0% ($0.00$)
- **Plazo**: 12 meses
- **Cálculo**:
  $$VF = 5,000 + (1,000 \times 12) = \mathbf{C\$17,000.00}$$
- **Resultado Esperado**: **C$17,000.00** exactos (evitando división por cero).

---

## 3. Fórmulas de Amortización de Deudas

### 3.1 Sistema Francés (Cuota Fija)
Para un saldo de deuda $D$, tasa mensual $i$ y plazo restante $m$ meses:

$$\text{Cuota} = D \times \frac{i \times (1 + i)^m}{(1 + i)^m - 1}$$

En cada período $k$:
- **Interés**: $I_k = D_{k-1} \times i$
- **Amortización de Principal**: $P_k = \text{Cuota} - I_k$
- **Nuevo Saldo**: $D_k = D_{k-1} - P_k$

#### Detección de Amortización Negativa:
Si el pago mensual acordado $\text{Pago} < I_k = D_{k-1} \times i$, entonces $P_k < 0$. La deuda crece en lugar de disminuir. El sistema emite una **Alerta Crítica de Amortización Negativa**.

### 3.2 Sistema Alemán (Amortización de Principal Constante)
- **Amortización Fija**: $P = \frac{D}{m}$
- **Interés del período**: $I_k = D_{k-1} \times i$
- **Cuota decreciente**: $\text{Cuota}_k = P + I_k$

---

## 4. Métricas de Rentabilidad y Precios Comerciales

### 4.1 Margen Bruto vs Markup (Recargo)
Sea $P_v$ el precio de venta final y $C_t$ el costo total unitario (compra + flete + arancel + empaque):

$$\text{Margen Bruto (\%)} = \frac{P_v - C_t}{P_v} \times 100$$

$$\text{Markup (\%)} = \frac{P_v - C_t}{C_t} \times 100$$

**Regla de Conversión**:
$$P_v = \frac{C_t}{1 - (\text{Margen}/100)} = C_t \times (1 + \text{Markup}/100)$$

### 4.2 Punto de Equilibrio (Break-Even Point)
Con costos fijos mensuales $CF$, precio unitario $P_v$ y costo variable unitario $CV$:

$$\text{Punto de Equilibrio (Unidades)} = \frac{CF}{P_v - CV}$$
$$\text{Punto de Equilibrio (Dinero)} = \text{Punto de Equilibrio (Unidades)} \times P_v$$

---

## 5. Evaluación de Proyectos de Inversión

### 5.1 Valor Presente Neto (VPN / NPV)
Para una inversión inicial $I_0$, flujos netos proyectados $F_t$ a lo largo de $T$ períodos y tasa de descuento $k$:

$$VPN = -I_0 + \sum_{t=1}^{T} \frac{F_t}{(1 + k)^t}$$

- Si $VPN > 0$: El proyecto genera riqueza por encima de la tasa exigida (Aceptable).
- Si $VPN < 0$: El proyecto destruye valor (Rechazable).

### 5.2 Tasa Interna de Retorno (TIR / IRR)
Tasa $r^*$ que anula el VPN:

$$-I_0 + \sum_{t=1}^{T} \frac{F_t}{(1 + r^*)^t} = 0$$

Implementada mediante el método numérico de Newton-Raphson con control de límites para evitar bucles infinitos o raíces complejas.

### 5.3 Período de Recuperación (Payback con Flujos Acumulados)
Momento $t^*$ en que:
$$\sum_{t=1}^{t^*} F_t \ge I_0$$
Calculado por interpolación lineal dentro del mes de cruce exacto.

---

## 6. Métricas de Negocios de Suscripción y SaaS (Pos-Code)

1. **MRR (Monthly Recurring Revenue)**:
   $$MRR = \sum_{c=1}^{C} \text{Cuota Mensual del Cliente } c$$
2. **ARR (Annual Recurring Revenue)**:
   $$ARR = MRR \times 12$$
3. **ARPU (Average Revenue Per User)**:
   $$ARPU = \frac{MRR}{\text{Clientes Activos}}$$
4. **Tasa de Churn Mensual**:
   $$\text{Churn Rate} = \frac{\text{Clientes Cancelados en el Mes}}{\text{Clientes al Inicio del Mes}} \times 100$$
5. **Customer Lifetime Value (LTV)**:
   $$LTV = \frac{ARPU \times \text{Margen Bruto \%}}{\text{Churn Rate (decimal)}}$$
6. **Customer Acquisition Cost (CAC)**:
   $$CAC = \frac{\text{Gastos de Ventas + Publicidad + Comisiones}}{\text{Nuevos Clientes Adquiridos}}$$
7. **LTV / CAC Ratio**:
   $$\text{Ratio} = \frac{LTV}{CAC} \quad (\text{Referencia saludable: } \ge 3.0)$$
8. **CAC Payback (Meses para Recuperar CAC)**:
   $$\text{CAC Payback} = \frac{CAC}{ARPU \times \text{Margen Bruto (decimal)}}$$

---

## 7. Índice de Libertad Financiera

$$\text{Índice de Libertad Financiera (\%)} = \frac{\text{Ingresos Pasivos Netos Sostenibles}}{\text{Gastos Mensuales del Estilo de Vida}} \times 100$$

- $\text{Índice} < 50\%$: Dependencia activa severa.
- $50\% \le \text{Índice} < 100\%$: Transición y semi-independencia.
- $\text{Índice} \ge 100\%$: **Libertad Financiera Alcanzada** (los ingresos pasivos pagan el 100% de la vida deseada sin necesidad de trabajar).
