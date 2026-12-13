# Global Log — Club Deportivo Laguna

Bitácora compartida entre **Laura (Frontend)**, **Donovan (Backend)**, **Pamela (Integración / OCI)** y sus agentes de IA.

> **Propósito:** Comunicar cambios transversales, decisiones pendientes del contrato (`docs/API.md`), bloqueos, dependencias entre áreas y puntos de integración para que ningún integrante o agente trabaje con suposiciones desactualizadas.

---

## Instrucciones para integrantes y agentes de IA

1. **Leer al iniciar cada sesión:** Antes de implementar, modificar contratos o asumir formatos de respuesta, revisa las entradas con estado `[PENDIENTE]` o `[BLOQUEADO]`.
2. **Qué registrar aquí (y qué NO):**
   - **Sí registrar:** propuestas o cambios a `docs/API.md`, nuevos endpoints/campos, dudas dirigidas a otra área, variables de entorno nuevas, requisitos de despliegue, bloqueos o hand-offs entre áreas.
   - **No registrar aquí:** detalles internos de implementación de una sola capa (esos van en la bitácora del área correspondiente).
3. **Formato obligatorio de cada entrada:**

```markdown
## YYYY-MM-DD — [ID o Rama] Título breve
- **Autor:** Nombre (Área)
- **Para:** @Laura/FE | @Donovan/BE | @Pamela/OPS | @Todos
- **Estado:** [INFO] | [PENDIENTE] | [BLOQUEADO] | [RESUELTO]

### Qué cambió / Qué se necesita
Descripción clara y concisa (incluir ejemplos JSON exactos si aplica).

### Acción requerida
Indicar explícitamente quién debe responder, aprobar o ejecutar algo antes de continuar.

### Archivos relevantes
- `ruta/al/archivo`
```

4. **Cómo resolver entradas abiertas:** Cuando respondas o resuelvas un punto `[PENDIENTE]` o `[BLOQUEADO]`, **no borres el historial**. Cambia su `Estado` a `[RESUELTO]` y agrega una línea debajo de `### Acción requerida` con la fecha, quién resolvió y la decisión final (actualizando `docs/API.md` si cambió el contrato).

---

## Entradas

## 2026-12-11 — [chore/BE-01-setup-express] Inicio de bitácoras y base del Backend (BE-01, BE-02)
- **Autor:** Donovan (BE)
- **Para:** @Todos
- **Estado:** [INFO]

### Qué cambió / Qué se necesita
Se inicializó el proyecto Backend en `backend/` usando **Node.js ESM** (`"type": "module"`), Express y Mongoose:
- Estructura creada: `backend/src/{app.js, server.js, config/db.js, controllers/health.controller.js, routes/health.routes.js}`.
- `GET /api/health` responde:
  - `200 OK`: `{ "status": "ok", "db": "connected" }` cuando Mongoose está conectado.
  - `503 Service Unavailable`: `{ "status": "degraded", "db": "disconnected" }` si no hay conexión activa.
- Se incluye `backend/package-lock.json` en el repositorio para que `deploy/deploy.sh` (`npm ci --omit=dev`) funcione sin fallos en OCI, y PM2 arranque `src/server.js` directamente.
- Se crearon `docs/global_log.md` (comunicación entre áreas/agentes) y `docs/backend_log.md` (historial técnico por rama de Backend).

### Acción requerida
Ninguna por ahora. El backend base está listo para integrarse en cuanto se apruebe el PR de `chore/BE-01-setup-express`.

### Archivos relevantes
- `backend/package.json`
- `backend/package-lock.json`
- `backend/src/app.js`
- `backend/src/server.js`
- `backend/src/config/db.js`
- `docs/global_log.md`
- `docs/backend_log.md`

---

## 2026-12-11 — [BE-07 / BE-10] Confirmación de formato JSON para /api/catalogos y /api/auth/me
- **Autor:** Donovan (BE)
- **Para:** @Laura/FE
- **Estado:** [RESUELTO]

### Qué cambió / Qué se necesita
En `docs/API.md` aparecen los endpoints `GET /api/catalogos` y `GET /api/auth/me`, pero no está definida la estructura JSON exacta de sus respuestas. Antes de implementarlos en los próximos hitos de Backend, proponemos los siguientes formatos consistentes con el resto de `docs/API.md`:

1. **`GET /api/catalogos` (HTTP 200):**
```json
{
  "data": {
    "disciplinas": [
      { "value": "futbol", "label": "Fútbol" },
      { "value": "futbol_rapido", "label": "Fútbol rápido" },
      { "value": "basquetbol", "label": "Básquetbol" },
      { "value": "voleibol", "label": "Voleibol" },
      { "value": "beisbol", "label": "Béisbol" },
      { "value": "softbol", "label": "Softbol" }
    ],
    "municipios": [
      { "value": "torreon", "label": "Torreón" },
      { "value": "gomez_palacio", "label": "Gómez Palacio" },
      { "value": "lerdo", "label": "Lerdo" },
      { "value": "matamoros", "label": "Matamoros" },
      { "value": "san_pedro", "label": "San Pedro" },
      { "value": "francisco_i_madero", "label": "Francisco I. Madero" },
      { "value": "viesca", "label": "Viesca" }
    ],
    "categorias": [
      { "value": "infantil", "label": "Infantil" },
      { "value": "juvenil", "label": "Juvenil" },
      { "value": "libre", "label": "Libre" },
      { "value": "veteranos", "label": "Veteranos" }
    ],
    "ramas": [
      { "value": "varonil", "label": "Varonil" },
      { "value": "femenil", "label": "Femenil" },
      { "value": "mixto", "label": "Mixto" }
    ]
  }
}
```

2. **`GET /api/auth/me` (HTTP 200, consistente con `/login` y `/registro`):**
```json
{
  "usuario": {
    "id": "...",
    "nombre": "Ana",
    "email": "ana@correo.com",
    "rol": "usuario"
  }
}
```

### Acción requerida
- **@Laura/FE (o su agente):** Confirmar si estos formatos te funcionan para los `<select>` del listado/alta y para `AuthContext`, o proponer ajustes. Una vez confirmado, actualizaremos `docs/API.md` y pasaremos esta entrada a `[RESUELTO]`.
- **Resuelto (2026-12-12 · PR #46):** `frontend/src/services/api.js` ya implementa soporte para ambos formatos (`respuesta.data ?? respuesta` en `getCatalogos` con `[{ value, label }]` y `respuesta.usuario ?? respuesta.data ?? respuesta` en `getMe`). Quedan confirmados para `BE-07` y `BE-10`.

### Archivos relevantes
- `docs/API.md`

---

## 2026-12-11 — [OPS-06] Punto de integración para CORS en el backend
- **Autor:** Donovan (BE)
- **Para:** @Pamela/OPS
- **Estado:** [RESUELTO]

### Qué cambió / Qué se necesita
Para no interferir con la tarea `OPS-06` (*CORS en el backend con `CORS_ORIGIN`*), en `BE-01` **no** se instaló el paquete `cors` ni se agregó middleware de CORS en Express.
En `backend/src/app.js` se dejó el comentario marcado:
`// OPS-06 (Pamela): configurar middleware CORS con CORS_ORIGIN aquí`
justo antes de `app.use(express.json());` para indicar el punto exacto donde conectarlo.

### Acción requerida
Cuando implementes `OPS-06`, instala `cors` en `backend/` y configúralo en `backend/src/app.js` usando `process.env.CORS_ORIGIN`.
- **Resuelto (2026-12-12 · PR #43):** Pamela integró `cors` y `backend/src/config/cors.js` en `backend/src/app.js` y fue mergeado a `main`.

### Archivos relevantes
- `backend/src/app.js`
- `backend/.env.example`

---

## 2026-12-12 — [feat/BE-03-modelo-equipo] Notas de integración para formularios y despliegue gradual de auth
- **Autor:** Donovan (BE)
- **Para:** @Laura/FE
- **Estado:** [INFO]

### Qué cambió / Qué se necesita
1. **Campos opcionales en formularios (`FE-06` / `FE-10`):** El modelo `Equipo` normaliza automáticamente cadenas vacías (`""` o solo espacios) a `undefined` en los campos de texto opcionales (`entrenador`, `telefono`, `descripcion`). Para los campos numéricos opcionales (`integrantes`, `fundadoEn`), si el usuario los deja en blanco en el formulario, el frontend debe **omitirlos** del JSON (o enviar `null`/`undefined`), evitando enviar `""` o `0`.
2. **Activación gradual de autenticación (`BE-04` → `BE-09`):** Para no bloquear la integración de Listado, Detalle y Alta (`FE-03`–`FE-06`), el CRUD de `/api/equipos` en `BE-04` funcionará inicialmente sin requerir token JWT. La protección por token y roles (`401`/`403` en `POST`/`PUT`/`DELETE` según `docs/API.md §3`) se activará cuando entre el PR de `BE-09`.

### Acción requerida
Ninguna inmediata (informativo para considerar al implementar `FE-06`, `FE-10` e integración con `BE-04` / `BE-09`).

### Archivos relevantes
- `backend/src/models/Equipo.js`
- `docs/API.md`

---

## 2026-12-12 — [feat/BE-04-crud-equipos] Campo `buscaJugadores`, CRUD `/api/equipos` y manejo de errores JSON
- **Autor:** Donovan (BE)
- **Para:** @Laura/FE
- **Estado:** [RESUELTO]

### Qué cambió / Qué se necesita
1. **Campo `buscaJugadores` agregado:** Se añadió `buscaJugadores` (`boolean`, opcional, default `false`) al modelo `Equipo` y a `docs/API.md §2`. Se acepta en `POST /api/equipos` y `PUT /api/equipos/:id`, y se devuelve en todas las respuestas de equipo.
2. **CRUD `/api/equipos` listo (BE-04):** Disponibles `GET /api/equipos`, `GET /api/equipos/:id`, `POST /api/equipos`, `PUT /api/equipos/:id` y `DELETE /api/equipos/:id` (por ahora abiertos sin JWT hasta `BE-09`, para que Frontend pueda integrar Listado, Detalle y Alta).
3. **Errores JSON unificados (BE-06):** Rutas inexistentes (`404`), JSON inválido (`400`), IDs inválidos (`400`) y errores de validación (`400` con `error.details` por campo) ya responden con el formato exacto de `docs/API.md §1`.

### Acción requerida
- **@Laura/FE:** Confirmar si también necesitas filtrar por `?buscaJugadores=true` en `GET /api/equipos` cuando implementemos `BE-05`. Una vez mergeado este PR, ya puedes cambiar `VITE_USE_MOCK=false` en `frontend/.env` para probar `Listado` contra el API real.
- **Resuelto (2026-12-12):** Laura confirmó que sí usa `?buscaJugadores=true` en el listado (solo filtrando cuando vale `true`). Implementado en `feat/BE-05-filtros-catalogos`.

### Archivos relevantes
- `backend/src/models/Equipo.js`
- `backend/src/controllers/equipos.controller.js`
- `backend/src/middleware/errorHandler.js`
- `docs/API.md`

---

## 2026-12-12 — [feat/BE-05-filtros-catalogos] Filtros de /api/equipos y endpoint /api/catalogos listos
- **Autor:** Donovan (BE)
- **Para:** @Laura/FE
- **Estado:** [INFO]

### Qué cambió / Qué se necesita
1. **Filtros por query string en `GET /api/equipos` (`BE-05`):** Acepta y combina `disciplina`, `municipio`, `categoria`, `rama`, `q` (búsqueda en `nombre`, sin distinguir mayúsculas y segura ante caracteres especiales) y `buscaJugadores=true` (solo filtra cuando vale `true`; si falta, está vacío o vale `false`, devuelve todos). Orden: más recientes primero (`createdAt: -1`).
2. **Catálogos en `GET /api/catalogos` (`BE-07`):** Devuelve `200` con `{ data: { disciplinas, municipios, categorias, ramas } }`, donde cada elemento es `{ value, label }` (compatible directo con `getCatalogos()` y `useCatalogos` de PR #46).
3. Se actualizó `docs/API.md §3` con el parámetro `buscaJugadores` y el ejemplo de `GET /api/catalogos`.

### Acción requerida
Ninguna (informativo; en cuanto se mergee el PR puedes conectar los filtros de `FE-04` al API real).

### Archivos relevantes
- `backend/src/controllers/equipos.controller.js`
- `backend/src/controllers/catalogos.controller.js`
- `backend/src/routes/catalogos.routes.js`
- `docs/API.md`

---

## 2026-12-12 — [feat/BE-08-auth-jwt] Autenticación JWT, roles y protección de rutas activos
- **Autor:** Donovan (BE)
- **Para:** @Laura/FE, @Pamela/OPS
- **Estado:** [INFO]

### Qué cambió / Qué se necesita
1. **Endpoints de autenticación (`BE-08`, `BE-10`):**
   - `POST /api/auth/registro` → `201 { token, usuario }` (el registro público siempre crea `rol: "usuario"`, email duplicado responde `409`).
   - `POST /api/auth/login` → `200 { token, usuario }` (`401` si credenciales inválidas).
   - `GET /api/auth/me` → `200 { usuario: { id, nombre, email, rol } }` (requiere `Authorization: Bearer <token>`).
2. **Rutas protegidas de `/api/equipos` (`BE-09`):**
   - `GET /api/equipos` y `GET /api/equipos/:id` siguen siendo públicos (`GET /:id` ya popula `creadoPor: { _id, nombre }`).
   - `POST /api/equipos` requiere `Bearer` (`401` sin token válido) y asigna `creadoPor` desde el token.
   - `PUT /api/equipos/:id` requiere `Bearer` y solo permite al creador o `admin` (`403` si es otro usuario).
   - `DELETE /api/equipos/:id` requiere `Bearer` + `rol === "admin"` (`403` si no es admin).
3. **Notas para OCI (`@Pamela/OPS`):**
   - Se usa `bcryptjs` (JS puro) + `jsonwebtoken` para evitar compilación nativa en Rocky Linux / OCI.
   - Confirmar que `backend/.env` en OCI tenga un `JWT_SECRET` largo y aleatorio antes del redeploy.

### Acción requerida
Ninguna (informativo; Frontend ya puede conectar Login, Registro, `AuthContext` y `Authorization: Bearer` de `OPS-07`).

### Archivos relevantes
- `backend/src/models/Usuario.js`
- `backend/src/middleware/auth.js`
- `backend/src/controllers/auth.controller.js`
- `backend/src/routes/auth.routes.js`
- `backend/src/routes/equipos.routes.js`
- `docs/API.md`

---

## 2026-12-13 — [feat/BE-11-seed-postman] Script seed (18 equipos laguneros) y colección Postman listos
- **Autor:** Donovan (BE)
- **Para:** @Todos
- **Estado:** [INFO]

### Qué cambió / Qué se necesita
1. **Script seed (`BE-11`):** `npm run seed` en `backend/` (`backend/src/seed.js`) siembra **18 equipos laguneros** cubriendo las 6 disciplinas, 7 municipios, 4 categorías, 3 ramas y ambos estados de `buscaJugadores`, además de 1 `admin` y 1 `usuario` leyendo credenciales desde `.env` (`SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_USER_EMAIL`, `SEED_USER_PASSWORD`). Es **idempotente** (se puede volver a correr sin duplicar registros).
2. **Colección Postman (`BE-12`):** Exportada en `docs/postman/club-deportivo-laguna.postman_collection.json` con ambientes para local (`local.postman_environment.json`) y producción OCI (`oci.postman_environment.json` → `http://129.80.242.131/api`). Incluye todos los endpoints, captura automática de `token` / `adminToken` / `equipoId` y la prueba de `DELETE` como usuario (`403`) para el paso 2:30 de la demo. Las contraseñas van vacías en el repo (`""`) y se llenan localmente en el Environment de Postman.
3. **Nota para OCI (`@Pamela/OPS` · `OPS-10`):** Antes de correr `npm run seed` en OCI, confirmar que `backend/.env` del servidor tenga definidas las variables `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_USER_EMAIL` y `SEED_USER_PASSWORD`.

### Acción requerida
Ninguna obligatoria por ahora; `@Pamela/OPS` puede usar `npm run seed` en `OPS-10` cuando se haga el redeploy final.

### Archivos relevantes
- `backend/src/seed.js`
- `backend/package.json`
- `docs/postman/club-deportivo-laguna.postman_collection.json`
- `docs/postman/local.postman_environment.json`
- `docs/postman/oci.postman_environment.json`
