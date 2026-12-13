# Contrato del API – Club Deportivo Laguna

Este archivo es el **acuerdo entre frontend y backend**. Ambos lados trabajan contra él.
Si hay que cambiar algo, se avisa en el grupo y se actualiza aquí en el mismo PR.

- Base URL local: `http://localhost:4000/api`
- Base URL producción: `http://<IP-OCI>/api` (Nginx hace proxy a Node)
- Todas las respuestas son JSON.

---

## 1. Formatos comunes

**Error** (cualquier 4xx/5xx):
```json
{ "error": { "message": "Texto claro para el usuario", "details": { "nombre": "El nombre es obligatorio" } } }
```
`details` solo aparece en errores de validación (400).

| Código | Cuándo |
|---|---|
| 400 | Validación fallida o id con formato inválido |
| 401 | Falta token o es inválido/expirado |
| 403 | Token válido pero sin permiso (no admin) |
| 404 | Recurso o ruta inexistente |
| 409 | Email ya registrado |
| 500 | Error interno |

---

## 2. Modelo `Equipo`

| Campo | Tipo | Reglas |
|---|---|---|
| `_id` | ObjectId | Generado por Mongo |
| `nombre` | string | **Obligatorio**, 3–80 caracteres |
| `disciplina` | enum | **Obligatorio**: `futbol`, `futbol_rapido`, `basquetbol`, `voleibol`, `beisbol`, `softbol` |
| `municipio` | enum | **Obligatorio**: `torreon`, `gomez_palacio`, `lerdo`, `matamoros`, `san_pedro`, `francisco_i_madero`, `viesca` |
| `categoria` | enum | **Obligatorio**: `infantil`, `juvenil`, `libre`, `veteranos` |
| `rama` | enum | **Obligatorio**: `varonil`, `femenil`, `mixto` |
| `sede` | string | **Obligatorio**, 3–100 (ej. "Unidad Deportiva Torreón") |
| `entrenador` | string | Opcional, máx. 80 |
| `telefono` | string | Opcional, 10 dígitos |
| `integrantes` | number | Opcional, entero 5–40 |
| `fundadoEn` | number | Opcional, año entre 1950 y el actual |
| `descripcion` | string | Opcional, máx. 500 |
| `buscaJugadores` | boolean | Opcional, default `false` (indica si el equipo busca jugadores) |
| `creadoPor` | ObjectId → Usuario | Lo pone el backend desde el token |
| `createdAt`, `updatedAt` | Date | `timestamps: true` |

Etiquetas legibles para la UI (ej. `gomez_palacio` → "Gómez Palacio") vienen de `GET /api/catalogos`.

## Modelo `Usuario`

| Campo | Tipo | Reglas |
|---|---|---|
| `nombre` | string | Obligatorio, 2–60 |
| `email` | string | Obligatorio, único, minúsculas, formato email |
| `password` | string | Obligatorio, mín. 6; se guarda **hasheado con bcrypt**; nunca se devuelve |
| `rol` | enum | `usuario` (default) o `admin`. El registro público **siempre** crea `usuario`. |

---

## 3. Endpoints

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| GET | `/api/health` | — | `{ "status": "ok", "db": "connected" }` |
| GET | `/api/catalogos` | — | Enums con etiquetas para los selects |
| POST | `/api/auth/registro` | — | Crea usuario y devuelve sesión |
| POST | `/api/auth/login` | — | Devuelve sesión |
| GET | `/api/auth/me` | Usuario | Usuario del token |
| GET | `/api/equipos` | — | Lista con filtros |
| GET | `/api/equipos/:id` | — | Detalle |
| POST | `/api/equipos` | Usuario | Crear |
| PUT | `/api/equipos/:id` | Usuario (creador) o admin | Actualizar |
| DELETE | `/api/equipos/:id` | **Solo admin** | Eliminar |

Rutas protegidas: header `Authorization: Bearer <token>`.

### `GET /api/equipos` – filtros por query string
| Parámetro | Ejemplo | Efecto |
|---|---|---|
| `disciplina` | `?disciplina=futbol` | Igualdad |
| `municipio` | `?municipio=torreon` | Igualdad |
| `categoria` | `?categoria=juvenil` | Igualdad |
| `rama` | `?rama=femenil` | Igualdad |
| `q` | `?q=santos` | Busca en `nombre` (sin distinguir mayúsculas) |
| `buscaJugadores` | `?buscaJugadores=true` | Solo equipos que buscan jugadores (solo filtra cuando vale `true`) |

Se pueden combinar: `/api/equipos?disciplina=basquetbol&municipio=gomez_palacio`.
Orden: más recientes primero.

**Respuesta 200:**
```json
{ "data": [ { "_id": "...", "nombre": "Halcones de Lerdo", "disciplina": "futbol", "municipio": "lerdo", "categoria": "juvenil", "rama": "varonil", "sede": "Unidad Deportiva Lerdo" } ], "total": 1 }
```

### `GET /api/catalogos` → 200
```json
{
  "data": {
    "disciplinas": [{ "value": "futbol", "label": "Fútbol" }, "..."],
    "municipios": [{ "value": "gomez_palacio", "label": "Gómez Palacio" }, "..."],
    "categorias": [{ "value": "juvenil", "label": "Juvenil" }, "..."],
    "ramas": [{ "value": "varonil", "label": "Varonil" }, "..."]
  }
}
```

### `GET /api/equipos/:id` → 200
```json
{ "data": { "_id": "...", "nombre": "...", "creadoPor": { "_id": "...", "nombre": "Ana" }, "...": "..." } }
```

### `POST /api/equipos` y `PUT /api/equipos/:id`
Body: campos del modelo (sin `_id`, `creadoPor`, fechas).
Respuesta: `201` (POST) / `200` (PUT) → `{ "data": { ...equipo } }`

### `DELETE /api/equipos/:id` → 200
```json
{ "message": "Equipo eliminado" }
```

### Auth – respuesta de `registro` (201) y `login` (200)
```json
{ "token": "eyJ...", "usuario": { "id": "...", "nombre": "Ana", "email": "ana@correo.com", "rol": "usuario" } }
```
Body de registro: `{ "nombre", "email", "password" }` · Body de login: `{ "email", "password" }`

### `GET /api/auth/me` → 200 (requiere `Authorization: Bearer <token>`)
```json
{ "usuario": { "id": "...", "nombre": "Ana", "email": "ana@correo.com", "rol": "usuario" } }
```

---

## 4. Variables de entorno

**backend/.env**
| Variable | Ejemplo local | Producción (OCI) |
|---|---|---|
| `PORT` | `4000` | `4000` |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/club_deportivo` | igual |
| `JWT_SECRET` | `cambia-esto` | cadena larga aleatoria |
| `JWT_EXPIRES_IN` | `8h` | `8h` |
| `CORS_ORIGIN` | `http://localhost:5173` | `http://<IP-OCI>` |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | para `npm run seed` | solo en el servidor |
| `SEED_USER_EMAIL` / `SEED_USER_PASSWORD` | para `npm run seed` | solo en el servidor |

**frontend/.env**
| Variable | Local | Producción |
|---|---|---|
| `VITE_API_URL` | `http://localhost:4000/api` | `/api` |

---

## 5. Rutas del frontend

| Ruta | Página | Acceso |
|---|---|---|
| `/` | Inicio | Público |
| `/equipos` | Listado + filtros | Público |
| `/equipos/:id` | Detalle (Eliminar solo admin, Editar creador/admin) | Público |
| `/equipos/nuevo` | Alta | Sesión iniciada |
| `/equipos/:id/editar` | Edición (extra PUT) | Creador o admin |
| `/login` | Iniciar sesión | Público |
| `/registro` | Crear cuenta | Público |
| `*` | 404 | Público |
