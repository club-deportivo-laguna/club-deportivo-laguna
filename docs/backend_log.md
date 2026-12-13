# Backend Log — Club Deportivo Laguna

Bitácora técnica exclusiva de **Backend (`BE-01`–`BE-14`)** para **Donovan** y su agente.

> **Propósito:** Registrar con precisión qué se construyó, modificó y probó en cada rama del backend, facilitando la revisión de código, las pruebas locales de Donovan y la continuidad entre sesiones.

---

## Instrucciones de registro (obligatorio por rama)

1. **Cuándo registrar:** Antes de pedir autorización para commit/push en cada rama de backend (`chore/BE-*`, `feat/BE-*`, `fix/BE-*`, `docs/BE-*`).
2. **Relación con `docs/global_log.md`:**
   - Todo cambio de backend va detallado aquí.
   - Si algo afecta a Frontend o Integración/OCI (contratos JSON, variables de entorno, nuevas rutas o bloqueos), además se debe agregar una entrada en `docs/global_log.md`.
3. **Formato obligatorio por rama:**

```markdown
## YYYY-MM-DD — `<nombre-de-rama>` (`BE-XX`, ...)
- **Estado:** En desarrollo | Listo para revisión | Mergeado
- **Resumen:** Qué se implementó y decisiones técnicas tomadas.
- **Archivos agregados / modificados / eliminados:** Lista con rutas relativas.
- **Endpoints / Modelos afectados:** Rutas, métodos, códigos HTTP o esquemas.
- **Pruebas ejecutadas:** Comandos corridos y resultados exactos observados.
- **Notas / Siguientes pasos:** Pendientes, dependencias o puntos a verificar por Donovan.
```

---

## Historial de ramas

## 2026-12-11 — `chore/BE-01-setup-express` (`BE-01`, `BE-02`)
- **Estado:** Mergeado (PR #41)
- **Resumen:**
  - Se configuró el proyecto Backend en Node.js ESM (`"type": "module"`) dentro de `backend/` con estructura modular (`src/config`, `src/controllers`, `src/routes`).
  - Se instalaron dependencias de producción (`express`, `mongoose`, `dotenv`) y de desarrollo (`supertest`), generando `backend/package-lock.json` requerido por `deploy/deploy.sh` (`npm ci --omit=dev`).
  - Se implementó la conexión a MongoDB con Mongoose usando `MONGODB_URI` (`backend/src/config/db.js`) y cierre controlado en señales `SIGINT`/`SIGTERM` (`backend/src/server.js`).
  - Se implementó `GET /api/health` devolviendo `{ status: "ok", db: "connected" }` (200) cuando MongoDB está conectado o `{ status: "degraded", db: "..." }` (503) en caso contrario.
  - No se agregó CORS para respetar el alcance de `OPS-06` (Pamela); se dejó marcador explícito en `backend/src/app.js`.
  - Se creó `backend/.env` local (ignorado por `.gitignore`, no se sube al repo) para ejecutar servidor y pruebas locales.
- **Archivos agregados / modificados / eliminados:**
  - Agregados: `docs/global_log.md`, `docs/backend_log.md`, `backend/package.json`, `backend/package-lock.json`, `backend/src/config/db.js`, `backend/src/controllers/health.controller.js`, `backend/src/routes/health.routes.js`, `backend/src/app.js`, `backend/src/server.js`, `backend/tests/health.test.js`
  - Local (gitignored): `backend/.env`
  - Eliminados: `backend/src/controllers/.gitkeep`, `backend/src/routes/.gitkeep`
- **Endpoints / Modelos afectados:**
  - `GET /api/health` (público) → `200 { status: "ok", db: "connected" }` | `503 { status: "degraded", db: "disconnected" }`
- **Pruebas ejecutadas:**
  - `npm.cmd test` (`node --test` en `backend/`): **3/3 pruebas aprobadas** (`tests/health.test.js`, `0` fallas, ~2.97s):
    - `GET /api/health` sin conexión a MongoDB → `503` `{ status: "degraded", db: "disconnected" }` ✔
    - `connectDB('')` sin URI → lanza error explícito ✔
    - `GET /api/health` conectado a MongoDB real (`club_deportivo_test`) → `200` `{ status: "ok", db: "connected" }` ✔
  - Prueba en vivo (`node src/server.js` + `GET http://127.0.0.1:4000/api/health`): `HTTP 200: {"status":"ok","db":"connected"}` ✔
- **Notas / Siguientes pasos:**
  - Siguiente hito tras revisión: `BE-03` a `BE-07` (modelo `Equipo`, CRUD `/api/equipos`, filtros, middlewares y `/api/catalogos` previa confirmación de formato con Laura).

---

## 2026-12-12 — `feat/BE-03-modelo-equipo` (`BE-03` · Issue `#16`)
- **Estado:** Mergeado (PR #42)
- **Resumen:**
  - Se creó `backend/src/config/catalogos.js` como fuente única de verdad para los catálogos (`disciplinas`, `municipios`, `categorias`, `ramas`) y sus arreglos de valores permitidos (`DISCIPLINAS`, `MUNICIPIOS`, `CATEGORIAS`, `RAMAS`), listos para reutilizar en validaciones y en `BE-07` (`/api/catalogos`).
  - Se implementó el modelo Mongoose `Equipo` (`backend/src/models/Equipo.js`) acorde a `docs/API.md §2`: campos obligatorios (`nombre`, `disciplina`, `municipio`, `categoria`, `rama`, `sede`), opcionales (`entrenador`, `telefono` de 10 dígitos, `integrantes` entero 5–40, `fundadoEn` entero 1950–año actual, `descripcion`), referencia `creadoPor` → `Usuario` (default `null`), normalización de cadenas opcionales vacías a `undefined`, `timestamps: true` e índices para ordenamiento por fecha y filtros combinados.
  - Se escribió la suite de pruebas `backend/tests/equipo.model.test.js` contra MongoDB real (`club_deportivo_test`).
  - No se modificó `backend/src/app.js` ni `backend/package.json` para evitar conflictos con `feat/OPS-06-cors` de Pamela.
- **Archivos agregados / modificados / eliminados:**
  - Agregados: `backend/src/config/catalogos.js`, `backend/src/models/Equipo.js`, `backend/tests/equipo.model.test.js`
  - Modificados: `docs/backend_log.md`, `docs/global_log.md`
  - Eliminados: `backend/src/models/.gitkeep`
- **Endpoints / Modelos afectados:**
  - Modelo `Equipo` (`equipos` en MongoDB)
- **Pruebas ejecutadas:**
  - `npm.cmd test` (`node --test` en `backend/`): **12/12 pruebas aprobadas** (2 suites: `tests/equipo.model.test.js` 9/9 + `tests/health.test.js` 3/3, `0` fallas, ~1.37s):
    - Persistencia válida con campos obligatorios (trim + timestamps + `creadoPor: null`) ✔
    - Persistencia válida con todos los campos opcionales y `creadoPor` ✔
    - Normalización de cadenas opcionales vacías/espacios a `undefined` ✔
    - Rechazo por campos obligatorios faltantes con detalle por campo ✔
    - Rechazo de valores fuera de catálogo en `disciplina`, `municipio`, `categoria`, `rama` ✔
    - Validación de longitudes mín./máx. en `nombre`, `sede`, `entrenador`, `descripcion` ✔
    - Validación estricta de `telefono` a 10 dígitos numéricos ✔
    - Validación de `integrantes` como entero entre 5 y 40 ✔
    - Validación de `fundadoEn` como entero entre 1950 y el año actual ✔
- **Notas / Siguientes pasos:**
  - Siguiente hito tras revisión: `BE-04` (`#17` CRUD `/api/equipos`) y `BE-05` (`#18` filtros por query string) o `BE-06` (`#19` middlewares).

---

## 2026-12-12 — `feat/BE-04-crud-equipos` (`BE-04` · Issue `#17`, `BE-06` · Issue `#19` + `buscaJugadores`)
- **Estado:** Mergeado (PR #47)
- **Resumen:**
  - Se agregó el campo opcional `buscaJugadores` (`Boolean`, default `false`) al modelo `Equipo` (`backend/src/models/Equipo.js`) y se documentó en `docs/API.md §2` a solicitud de Laura.
  - Se implementaron los middlewares de `BE-06`: `morgan` logger (omitido cuando `NODE_ENV === 'test'`), `notFound` (404 JSON para rutas inexistentes) y `errorHandler` centralizado (`400` con `details` en `ValidationError`, `400` en `CastError`/JSON inválido, `409` en duplicado `11000`, `4xx` personalizado y `500` genérico sin filtrar detalles).
  - Se implementó el CRUD completo de `/api/equipos` (`BE-04`): `GET /`, `GET /:id` (con `.populate('creadoPor', 'nombre')` seguro si `Usuario` ya está registrado), `POST /` (201), `PUT /:id` (200) y `DELETE /:id` (200 `{ message: "Equipo eliminado" }`), usando allowlist de campos para evitar inyección de `_id` o `creadoPor`.
  - Se preservó intacto el CORS de `OPS-06` en `backend/src/app.js` y se configuró `--test-concurrency=1` en `backend/package.json` para evitar condiciones de carrera entre suites sobre `club_deportivo_test`.
- **Archivos agregados / modificados / eliminados:**
  - Agregados: `backend/src/utils/httpError.js`, `backend/src/middleware/notFound.js`, `backend/src/middleware/errorHandler.js`, `backend/src/controllers/equipos.controller.js`, `backend/src/routes/equipos.routes.js`, `backend/tests/equipos.test.js`, `backend/tests/middlewares.test.js`
  - Modificados: `backend/package.json`, `backend/package-lock.json`, `backend/src/app.js`, `backend/src/models/Equipo.js`, `backend/tests/equipo.model.test.js`, `docs/API.md`, `docs/global_log.md`, `docs/backend_log.md`
  - Eliminados: `backend/src/middleware/.gitkeep`
- **Endpoints / Modelos afectados:**
  - Modelo `Equipo`: nuevo campo `buscaJugadores` (`boolean`, default `false`)
  - `GET /api/equipos` → `200 { data, total }` (orden `createdAt: -1`)
  - `GET /api/equipos/:id` → `200 { data }` | `400` | `404`
  - `POST /api/equipos` → `201 { data }` | `400 { error: { message, details } }`
  - `PUT /api/equipos/:id` → `200 { data }` | `400` | `404`
  - `DELETE /api/equipos/:id` → `200 { message: "Equipo eliminado" }` | `400` | `404`
  - Ruta inexistente → `404 { error: { message } }`
- **Pruebas ejecutadas:**
  - `npm.cmd test` (`node --test --test-concurrency=1` en `backend/`): **31/31 pruebas aprobadas** (5 suites: `CORS` 6/6, `Equipo` 9/9, `CRUD /api/equipos` 8/8, `Health` 3/3, `Middlewares` 5/5; `0` fallas, ~10.34s) ✔
  - Prueba en vivo (`node src/server.js`): `GET /api/health` → `200 {"status":"ok","db":"connected"}`, `GET /api/equipos` → `200 {"data":[],"total":0}`, `GET /api/no-existe` → `404` ✔
- **Notas / Siguientes pasos:**
  - Siguiente hito tras revisión: `BE-05` (`#18` filtros por query string) — y `BE-07` (`#20`) si Laura ya confirmó `/api/catalogos`.

---

## 2026-12-12 — `feat/BE-05-filtros-catalogos` (`BE-05` · Issue `#18`, `BE-07` · Issue `#20`)
- **Estado:** Mergeado (PR #48)
- **Resumen:**
  - Se implementaron los filtros combinables por query string en `GET /api/equipos` (`BE-05`): `disciplina`, `municipio`, `categoria`, `rama`, `q` (búsqueda insensible a mayúsculas sobre `nombre` con escape seguro de metacaracteres regex) y `buscaJugadores=true` (solo filtra cuando vale `true`, según lo confirmado por Laura; ignora vacíos o espacios).
  - Se implementó `GET /api/catalogos` (`BE-07`) sirviendo `CATALOGOS` desde `backend/src/config/catalogos.js` en formato `{ data: { disciplinas, municipios, categorias, ramas } }`.
  - Se actualizó `docs/API.md` (parámetro `buscaJugadores` y ejemplo de respuesta de `GET /api/catalogos`) y `docs/global_log.md` (se marcó `feat/BE-04-crud-equipos` como `[RESUELTO]` y se publicó aviso para `@Laura/FE`).
- **Archivos agregados / modificados / eliminados:**
  - Agregados: `backend/src/controllers/catalogos.controller.js`, `backend/src/routes/catalogos.routes.js`, `backend/tests/equipos.filtros.test.js`, `backend/tests/catalogos.test.js`
  - Modificados: `backend/src/controllers/equipos.controller.js`, `backend/src/app.js`, `docs/API.md`, `docs/global_log.md`, `docs/backend_log.md`
- **Endpoints / Modelos afectados:**
  - `GET /api/equipos` → acepta `?disciplina=&municipio=&categoria=&rama=&q=&buscaJugadores=true` (combinables, más recientes primero)
  - `GET /api/catalogos` → `200 { data: { disciplinas, municipios, categorias, ramas } }`
- **Pruebas ejecutadas:**
  - `npm.cmd test` (`node --test --test-concurrency=1` en `backend/`): **37/37 pruebas aprobadas** (7 suites: `Catalogos` 1/1, `CORS` 6/6, `Equipo` 9/9, `Filtros /api/equipos` 5/5, `CRUD /api/equipos` 8/8, `Health` 3/3, `Middlewares` 5/5; `0` fallas, ~21.66s) ✔
  - Prueba en vivo (`node src/server.js`): `GET /api/catalogos` → `200` JSON completo; `GET /api/equipos?disciplina=futbol&buscaJugadores=true` → `200 {"data":[],"total":0}` ✔
- **Notas / Siguientes pasos:**
  - Siguiente hito tras revisión: `BE-08` (`#21` modelo `Usuario`, `POST /api/auth/registro` y `POST /api/auth/login` con bcrypt y JWT).

---

## 2026-12-12 — `feat/BE-08-auth-jwt` (`BE-08` · Issue `#21`, `BE-09` · Issue `#22`, `BE-10` · Issue `#23`)
- **Estado:** Mergeado (PR #49)
- **Resumen:**
  - Se creó el modelo Mongoose `Usuario` (`backend/src/models/Usuario.js`) con hash de contraseña mediante `bcryptjs` (JS puro compatible con Windows y OCI), `select: false` + `toJSON` transform para nunca exponer `password`, rol forzado a `'usuario'` en registro público, y validación de email/longitud.
  - Se agregaron las utilidades JWT (`backend/src/utils/jwt.js`) leyendo `JWT_SECRET` y `JWT_EXPIRES_IN` dinámicamente.
  - Se implementaron `POST /api/auth/registro` (201, 409 en email duplicado, 400 con `details`), `POST /api/auth/login` (200, 401 credenciales inválidas) y `GET /api/auth/me` (200 `{ usuario }`) en `backend/src/controllers/auth.controller.js` y `backend/src/routes/auth.routes.js`.
  - Se implementaron los middlewares `requireAuth` (Bearer JWT → `401`) y `requireAdmin` (`403`) en `backend/src/middleware/auth.js`.
  - Se protegieron las rutas de `/api/equipos`: `POST /` requiere auth y asigna `creadoPor` desde `req.user.id`; `PUT /:id` requiere auth y verifica creador o `admin` (`403` si es otro usuario); `DELETE /:id` requiere `admin` (`403` si no es admin). `GET /api/equipos` y `GET /api/equipos/:id` siguen siendo públicos (`GET /:id` popula `creadoPor` con `{ _id, nombre }`).
  - Se actualizó `docs/API.md` (ejemplo `GET /api/auth/me`) y `docs/global_log.md` (aviso `[INFO]` para `@Laura/FE` y `@Pamela/OPS`).
- **Archivos agregados / modificados / eliminados:**
  - Agregados: `backend/src/models/Usuario.js`, `backend/src/utils/jwt.js`, `backend/src/middleware/auth.js`, `backend/src/controllers/auth.controller.js`, `backend/src/routes/auth.routes.js`, `backend/tests/auth.test.js`
  - Modificados: `backend/package.json`, `backend/package-lock.json`, `backend/src/app.js`, `backend/src/controllers/equipos.controller.js`, `backend/src/routes/equipos.routes.js`, `backend/tests/equipos.test.js`, `docs/API.md`, `docs/global_log.md`, `docs/backend_log.md`
- **Endpoints / Modelos afectados:**
  - Modelo `Usuario` (`usuarios` en MongoDB)
  - `POST /api/auth/registro` → `201 { token, usuario }` | `400` | `409`
  - `POST /api/auth/login` → `200 { token, usuario }` | `400` | `401`
  - `GET /api/auth/me` → `200 { usuario }` | `401`
  - `POST /api/equipos` → requiere `Bearer` (`401`)
  - `PUT /api/equipos/:id` → requiere `Bearer` + creador o `admin` (`401`/`403`)
  - `DELETE /api/equipos/:id` → requiere `Bearer` + `admin` (`401`/`403`)
- **Pruebas ejecutadas:**
  - `npm.cmd test` (`node --test --test-concurrency=1` en `backend/`): **42/42 pruebas aprobadas** (8 suites: `Auth` 6/6, `Catalogos` 1/1, `CORS` 6/6, `Equipo` 9/9, `Filtros` 5/5, `CRUD+RBAC` 7/7, `Health` 3/3, `Middlewares` 5/5; `0` fallas, ~30.39s) ✔
  - Prueba en vivo (`node src/server.js` contra `club_deportivo_test`): `POST /api/auth/registro` `201` → `GET /api/auth/me` `200` → `POST /api/equipos` sin token `401` → `POST /api/equipos` con token `201` → `DELETE /api/equipos/:id` como usuario `403` ✔
- **Notas / Siguientes pasos:**
  - Siguientes hitos del domingo: `BE-11` (`#24` script `npm run seed`), `BE-12` (`#25` colección Postman), `BE-13` (`#26` tabla de endpoints en `README.md`) y `BE-14` (`#27` práctica de redeploy en OCI).

---

## 2026-12-13 — `feat/BE-11-seed-postman` (`BE-11` · Issue `#24`, `BE-12` · Issue `#25`)
- **Estado:** Mergeado (PR #53)
- **Resumen:**
  - Se creó el script idempotente `backend/src/seed.js` (`npm run seed` en `backend/package.json`) que valida `MONGODB_URI`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_USER_EMAIL` y `SEED_USER_PASSWORD` (sin contraseñas hardcodeadas), crea/actualiza 1 `admin` + 1 `usuario`, y siembra **18 equipos laguneros** cubriendo las 6 disciplinas, 7 municipios, 4 categorías, 3 ramas y ambos estados de `buscaJugadores`.
  - Se exportó la colección Postman v2.1 en `docs/postman/club-deportivo-laguna.postman_collection.json` junto con los ambientes `local.postman_environment.json` (`http://localhost:4000/api`) y `oci.postman_environment.json` (`http://129.80.242.131/api`), cubriendo todos los endpoints, captura automática de `token` / `adminToken` / `equipoId` y la prueba de `DELETE` como usuario (`403`) para la demo.
  - Se agregaron pruebas automatizadas para seed (validación de `.env`, cobertura de catálogos, login real, idempotencia) y validación de colección/ambientes Postman en `backend/tests/seed.test.js`.
  - Se registró el aviso correspondiente en `docs/global_log.md` para `@Todos` y `@Pamela/OPS`.
- **Archivos agregados / modificados / eliminados:**
  - Agregados: `backend/src/seed.js`, `backend/tests/seed.test.js`, `docs/postman/club-deportivo-laguna.postman_collection.json`, `docs/postman/local.postman_environment.json`, `docs/postman/oci.postman_environment.json`
  - Modificados: `backend/package.json`, `docs/global_log.md`, `docs/backend_log.md`
  - Eliminados: `docs/postman/.gitkeep`
- **Endpoints / Modelos afectados:**
  - `npm run seed` (usa modelos `Usuario` y `Equipo` contra `MONGODB_URI`)
- **Pruebas ejecutadas:**
  - `npm.cmd test` (`node --test --test-concurrency=1` en `backend/`): **46/46 pruebas aprobadas** (10 suites: `Auth` 6/6, `Catalogos` 1/1, `CORS` 6/6, `Equipo` 9/9, `Filtros` 5/5, `CRUD+RBAC` 7/7, `Health` 3/3, `Middlewares` 5/5, `Seed BE-11` 3/3, `Postman BE-12` 1/1; `0` fallas, ~34.39s) ✔
  - Prueba CLI en vivo (`npm.cmd run seed` contra `club_deportivo_test` ejecutado 2 veces seguidas): 1ª corrida `18 creados, 0 ya existían`; 2ª corrida `0 creados, 18 ya existían` ✔
- **Notas / Siguientes pasos:**
  - Último PR de código/docs pendiente tras revisión: `BE-13` (`#26` tabla de endpoints en `README.md`), más tu práctica de redeploy `BE-14` (`#27`).

---

## 2026-12-13 — `docs/BE-13-endpoints-readme` (`BE-13` · Issue `#26`)
- **Estado:** En revisión (PR abierto)
- **Resumen:**
  - Se completó la sección `## Endpoints` en `README.md` (reemplazando `_Pendiente (BE-13)._`) con URLs base (local y OCI), nota de autenticación `Bearer`, tabla completa de los 10 endpoints (método, ruta, auth, descripción, respuestas/filtros), ejemplos rápidos con `curl` (sin contraseñas reales) y formato de errores JSON.
  - Se mantuvieron intactas todas las demás secciones de `README.md` (incluyendo las recién actualizadas por Pamela en PR #52).
- **Archivos agregados / modificados / eliminados:**
  - Modificados: `README.md`, `docs/backend_log.md`
- **Endpoints / Modelos afectados:**
  - Documentación únicamente (`README.md`)
- **Pruebas ejecutadas:**
  - Revisión de `git diff` contra `docs/API.md` y controladores reales (sin cambios de código).
- **Notas / Siguientes pasos:**
  - Solo resta la práctica de redeploy en OCI (`BE-14` · Issue `#27`) una vez que tengas tu llave SSH agregada en el servidor.
