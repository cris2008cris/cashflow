# FinEmpire 360 V3.0 — Revisión y Directrices de Seguridad (SECURITY_REVIEW)

## 1. Modelo de Amenazas y Directrices de Protección

FinEmpire 360 procesa información patrimonial y empresarial de alto valor estratégico. El modelo de seguridad garantiza:
1. **Confidencialidad**: Ningún usuario no autenticado o tercero puede leer registros contables, saldos ni información de empresas.
2. **Integridad**: Cada movimiento financiero debe estar respaldado por reglas de balance y auditoría.
3. **Disponibilidad**: Continuidad operativa mediante resiliencia offline sin comprometer la seguridad.

---

## 2. Seguridad en Firebase Firestore

### 2.1 Reglas de Seguridad de Firestore (`firestore.rules`)
Las colecciones deben contar con validación estricta a nivel de servidor en Firebase:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Función auxiliar de autenticación
    function isAuthenticated() {
      return request.auth != null;
    }
    
    // Función de pertenencia de datos
    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }

    // Aislamiento por usuario en todas las colecciones principales
    match /businesses/{bizId} {
      allow read, write: if isAuthenticated() && (resource == null || resource.data.userId == request.auth.uid);
    }
    
    match /accounts/{accId} {
      allow read, write: if isAuthenticated() && (resource == null || resource.data.userId == request.auth.uid);
    }
    
    match /transactions/{txId} {
      allow read, write: if isAuthenticated() && (resource == null || resource.data.userId == request.auth.uid);
    }

    match /accountingAccounts/{accId} {
      allow read, write: if isAuthenticated() && (resource == null || resource.data.userId == request.auth.uid);
    }

    match /journalEntries/{entryId} {
      allow read, write: if isAuthenticated() && (resource == null || resource.data.userId == request.auth.uid);
    }

    match /journalEntryLines/{lineId} {
      allow read, write: if isAuthenticated() && (resource == null || resource.data.userId == request.auth.uid);
    }

    match /debts/{debtId} {
      allow read, write: if isAuthenticated() && (resource == null || resource.data.userId == request.auth.uid);
    }

    match /assets/{assetId} {
      allow read, write: if isAuthenticated() && (resource == null || resource.data.userId == request.auth.uid);
    }

    match /economicIndicators/{indId} {
      allow read: if true; // Datos públicos macroeconómicos de Nicaragua
      allow write: if isAuthenticated();
    }
  }
}
```

---

## 3. Manejo de Secretos y Llaves de API

- **Client SDK vs Claves Secretas**:
  - `apiKey`, `authDomain`, `projectId` en `src/firebase/config.ts` son identificadores del cliente web para comunicarse con los servicios de Google Firebase.
  - **No existen ni deben incorporarse credenciales maestras (Service Account Keys) en el frontend**. Las credenciales administrativas o tokens de scraping quedan reservadas exclusivamente para procesos de backend o Cloud Functions.

---

## 4. Higiene de Almacenamiento Local (Local Cache Security)

- El almacenamiento en `localStorage` o caché del navegador debe tratarse como un acelerador de lectura volátil.
- Al cerrar sesión o en dispositivos compartidos, el sistema debe proveer una opción de purga completa del caché local (`localStorage.clear()`) para evitar fugas de información en terminales compartidas.

---

## 5. Prevención de Inyecciones y Ejecución de Código No Autorizado

- Las fuentes de datos externas (observatorio económico, scraping de precios o cotizaciones de proveedores) son tratadas como texto no confiable.
- Se sanitizan estrictamente todos los campos antes de renderizarlos en la interfaz para prevenir ataques XSS (Cross-Site Scripting).
- No se utiliza `eval()`, `dangerouslySetInnerHTML` ni ejecución de scripts dinámicos procedentes de entradas de usuario o fuentes web.
