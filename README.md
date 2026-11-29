# FinEmpire 360 — Sistema Integral de Inteligencia Financiera y Empresarial

FinEmpire 360 es una aplicación web profesional de arquitectura pura **React + Firebase**, diseñada como centro de mando financiero para la administración consolidada de la economía personal, negocios ilimitados, evaluación de proyectos, simulaciones dinámicas y proyección patrimonial a largo plazo.

---

## 🚀 Stack Tecnológico

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide React, Recharts, Decimal.js, XLSX.
- **Base de Datos & Cloud**: Google Firebase (Firestore, Auth, Analytics). Proyecto: `cashflow-e57bf`.
- **Motor Financiero**: Funciones puras con precisión decimal exacta (`Decimal.js`) para VPN, TIR, Payback, amortizaciones francesas/alemanas, bola de nieve/avalancha y métricas SaaS.
- **Configuración Regional**: Nicaragua (NIO C$ / USD $, Tipo de cambio referencial C$36.6243 con historial editable, America/Managua).

---

## 📋 Módulos Operativos Implementados (22 Módulos)

1. **Dashboard Financiero Consolidado**: 24 KPIs ejecutivos, filtros por período y empresa, gráficos interactivos de flujo de caja, distribución de gastos por dona y metas.
2. **Finanzas Personales**: Ingresos laborales independientes (Salario Alcaldía C$9,600, Universidad C$8,000) y presupuestos por categorías (esenciales, discrecionales, fijas y variables).
3. **Cuentas Financieras**: Bóvedas de efectivo, cuentas bancarias, billeteras digitales y transferencias internas sin impacto en PyG.
4. **Mis Empresas (Ilimitadas)**: Pos-Code (SaaS), Microferretería y Servicios tecnológicos, con botón visible **"Nuevo negocio"**.
5. **Catálogo de Productos y Servicios**: Desglose de costos de compra, flete, aranceles, empaque, margen bruto vs recargo markup y punto de equilibrio.
6. **Inventario en Tiempo Real**: Existencias, rotación, stock mínimo/máximo y valorización de inventario.
7. **Libro de Ingresos y Egresos**: Registro cronológico auditado con soporte bimoneda.
8. **Módulo de Deudas**: Amortización francesa/alemana, simulación de estrategias **Bola de Nieve** vs **Avalancha** y alerta de amortización negativa.
9. **Activos y Patrimonio**: Bienes inmuebles, vehículos, depreciación lineal y regla anti-duplicación empresarial.
10. **Simulador Interactivo de Productos**: Sliders en tiempo real para modificar costo, precio, ventas diarias y observar el impacto instantáneo sin recargar.
11. **Simulador de Negocios**: Evaluación pre-inversión de ideas, cálculo de Inversión Inicial, Capital de Trabajo, Flujo de Efectivo, **VPN**, **TIR** y **Payback**.
12. **Simulador Especializado SaaS (Pos-Code)**: MRR, ARR, ARPU, CAC, LTV, Churn y proyección de escala en 7 Tiers (10 a 10,000 clientes).
13. **Simulador Inverso de Metas**: "¿Qué necesito para alcanzar mi meta?" con distribución ponderada entre múltiples empresas (Pos-Code 40%, Microferretería 35%, Servicios 25%).
14. **Escenarios Financieros**: Pesimista, Conservador, Realista, Optimista, Acelerado y Crisis económica sin alterar datos reales.
15. **Motor de Proyecciones**: Proyección patrimonial a 30 años ajustada por inflación y retorno sobre reinversión productiva.
16. **Metas Financieras**: Hitos cuantitativos de C$100k a US$1,000,000 con seguimiento porcentual.
17. **Comparador de Negocios**: Matriz multicriterio con ponderaciones personalizables.
18. **Inteligencia Comercial**: Relevamiento de mercado por departamentos de Nicaragua y precios comparativos de competencia.
19. **Sistema de Distribución del Excedente**: Regla de asignación (30% Reinversión, 10% Emergencia, 60% Metas) protegida contra déficits de caja.
20. **Asistente Financiero Inteligente**: Motor de reglas con explicabilidad (problema, datos, causa probable, acción sugerida e impacto estimado).
21. **Reportes y Exportación**: Estado de Resultados, Balance General y Flujo de Caja exportables a Excel XLSX, JSON y CSV.
22. **Configuración Regional**: Actualización auditada del tipo de cambio con historial inmutable.

---

## 🛠️ Instrucciones de Instalación y Ejecución

### Desarrollo Local

```powershell
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo Vite
npm run dev
```

La aplicación abrirá instantáneamente en `http://localhost:5173`.

### Compilación para Producción

```powershell
npm run build
```

Genera la carpeta `dist/` lista para ser desplegada en cualquier plataforma estática (Netlify, Render Static Site, Vercel, Firebase Hosting, GitHub Pages).

---

## ☁️ Despliegue en Netlify / Render Static Site

1. Conectar tu repositorio GitHub: `https://github.com/cris2008cris/cashflow`
2. Configuración de Build:
   - **Build Command**: `npm run build`
   - **Publish Directory / Static Publish Path**: `dist`
3. ¡Listo! El archivo `public/_redirects` y `netlify.toml` ya están configurados para enrutar todas las peticiones a `/index.html`.
