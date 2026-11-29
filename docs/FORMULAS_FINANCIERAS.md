# FinEmpire 360 — Documentación de Fórmulas Financieras y Arquitectura

## 1. Fórmulas Financieras Oficiales

### A. Rentabilidad Unitaria y Comercial
1. **Costo Total Unitario**:
   $$\text{Costo Total} = \text{Precio Compra} + \text{Transporte} + \text{Aranceles/Importación} + \text{Empaque} + \text{Comisiones} + \text{Otros Costos Directos}$$
2. **Ganancia Bruta Unitaria**:
   $$\text{Ganancia Bruta} = \text{Precio de Venta Neto} - \text{Costo Total Unitario}$$
3. **Margen Bruto (% sobre Venta)**:
   $$\text{Margen Bruto} = \left(\frac{\text{Ganancia Bruta}}{\text{Precio de Venta Neto}}\right) \times 100$$
4. **Recargo sobre Costo (% Markup)**:
   $$\text{Recargo (Markup)} = \left(\frac{\text{Ganancia Bruta}}{\text{Costo Total Unitario}}\right) \times 100$$
   *Nota*: Margen Bruto nunca puede superar el 100% (salvo costo negativo ficticio). El Recargo puede superar el 100%, 500% o más.
5. **Margen de Contribución Unitario**:
   $$\text{MCU} = \text{Precio de Venta Neto} - \text{Costo Variable Unitario}$$
6. **Punto de Equilibrio (en Unidades)**:
   $$\text{PE}_{\text{unidades}} = \frac{\text{Costos Fijos Totales}}{\text{MCU}}$$
7. **Punto de Equilibrio (en Facturación Monetaria)**:
   $$\text{PE}_{\text{dinero}} = \text{PE}_{\text{unidades}} \times \text{Precio de Venta Neto}$$

---

### B. Evaluación de Proyectos de Inversión (Simulador de Negocios)
1. **Inversión Inicial Total ($I_0$)**:
   $$I_0 = \text{Equipos} + \text{Inventario Inicial} + \text{Depósito Garantía} + \text{Licencias} + \text{Capital de Trabajo Inicial}$$
2. **Flujo de Caja Libre Mensual**:
   $$\text{FCL} = \text{Ingresos Cobrados} - \text{Costos Variables} - \text{Costos Fijos Operativos} - \text{Impuestos Reales}$$
3. **Valor Presente Neto (VPN / NPV)**:
   $$\text{VPN} = -I_0 + \sum_{t=1}^{N} \frac{\text{FCL}_t}{(1 + r)^t}$$
   Donde $r$ es la tasa de descuento periódica (costo de oportunidad o inflación + prima de riesgo).
4. **Tasa Interna de Retorno (TIR / IRR)**:
   Tasa $r$ que satisface:
   $$\text{VPN}(r) = -I_0 + \sum_{t=1}^{N} \frac{\text{FCL}_t}{(1 + r)^t} = 0$$
   Calculada mediante el método numérico de Newton-Raphson con soporte de convergencia.
5. **Período de Recuperación (Payback)**:
   Momento $T$ donde $\sum_{t=1}^{T} \text{FCL}_t \ge I_0$. Si $\sum_{t=1}^{N} \text{FCL}_t < I_0$, se reporta "No recuperable en el período analizado".
6. **Meses de Supervivencia (Runway)**:
   $$\text{Runway} = \begin{cases} 
   \frac{\text{Caja Disponible}}{\text{Burn Rate Mensual}}, & \text{si Flujo Neto} < 0 \\
   \infty \text{ (Operación autosostenible)}, & \text{si Flujo Neto} \ge 0 
   \end{cases}$$

---

### C. Métricas de Negocios SaaS (Pos-Code)
1. **MRR (Monthly Recurring Revenue)**:
   $$\text{MRR} = \sum (\text{Clientes Activos en Plan}_i \times \text{Precio Plan}_i)$$
2. **ARR (Annual Recurring Revenue)**:
   $$\text{ARR} = \text{MRR} \times 12$$
3. **ARPU (Average Revenue Per User)**:
   $$\text{ARPU} = \frac{\text{MRR}}{\text{Clientes Activos Totales}}$$
4. **Tasa de Cancelación (Churn Rate %)**:
   $$\text{Churn Rate} = \left(\frac{\text{Clientes Cancelados en el Mes}}{\text{Clientes Activos al Inicio del Mes}}\right) \times 100$$
5. **CAC (Customer Acquisition Cost)**:
   $$\text{CAC} = \frac{\text{Gastos de Marketing} + \text{Comisiones de Ventas}}{\text{Nuevos Clientes Adquiridos}}$$
6. **LTV (Lifetime Value)**:
   $$\text{LTV} = \frac{\text{ARPU} \times \text{Margen Bruto \%}}{\text{Churn Rate Decimal}}$$
7. **Ratio LTV / CAC**:
   Benchmark saludable $> 3.0\times$.

---

### D. Amortización de Deudas y Estrategias
1. **Cuota Fija (Sistema Francés)**:
   $$C = P \cdot \frac{i \cdot (1 + i)^n}{(1 + i)^n - 1}$$
   - Interés mes $t$: $I_t = \text{Saldo}_{t-1} \times i$
   - Capital amortizado mes $t$: $A_t = C - I_t$
   - Nuevo saldo: $\text{Saldo}_t = \text{Saldo}_{t-1} - A_t$
   - **Validación crítica**: Si $C \le I_t$, alerta de amortización negativa.
2. **Estrategia Bola de Nieve**:
   Prioriza el pago adicional a la deuda con menor saldo pendiente para liberar flujo psicológico y financiero rápidamente.
3. **Estrategia Avalancha**:
   Prioriza el pago adicional a la deuda con mayor tasa de interés nominal anual, minimizando matemáticamente el pago total de intereses.

---

### E. Patrimonio Neto y Consolidación
1. **Patrimonio Neto Personal**:
   $$\text{Patrimonio Neto} = \text{Activos Totales} - \text{Pasivos Totales}$$
2. **Regla de Consolidación Empresarial**:
   Evita la doble contabilización. Si una empresa es 100% propiedad del usuario, en el consolidado se integran los activos y pasivos netos de la empresa, sin sumar adicionalmente la "inversión de capital" como si fuera un activo externo independiente.
3. **Transferencias Internas**:
   Movimiento de Cuenta A a Cuenta B no altera Ingresos ni Egresos, solo los saldos de balance de cada cuenta.
