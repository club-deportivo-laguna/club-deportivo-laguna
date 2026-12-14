# Club Deportivo Laguna 🏆

Aplicación MERN para consultar y registrar **equipos deportivos de las ligas de la Comarca Lagunera**
(Torreón, Gómez Palacio, Lerdo y alrededores), con filtros por disciplina, municipio, categoría y rama.

- **Proyecto #12** del catálogo – Club deportivo / ligas
- Desarrollo Web FullStack I – ITL
- **Demo en vivo:** http://deporlaguna.23130587.fs1.jcarlos19.com (o por IP: http://129.80.242.131)

Planeación en [`docs/PLAN.md`](docs/PLAN.md), tareas en [`docs/TAREAS.md`](docs/TAREAS.md),
contrato del API en [`docs/API.md`](docs/API.md), flujo de Git en [`CONTRIBUTING.md`](CONTRIBUTING.md)
y guion de la demo en [`docs/DEMO.md`](docs/DEMO.md).

## Qué hace

- **Cualquier visitante** consulta el listado de equipos y lo filtra por disciplina, municipio, categoría, rama,
  nombre y si el equipo busca jugadores; puede abrir el detalle de cada equipo.
- **Un usuario registrado** inicia sesión (JWT) y da de alta equipos con un formulario validado
  en el navegador y en el servidor; puede editar los equipos que creó.
- **El administrador** además puede eliminar equipos. Un usuario normal no ve el botón y,
  si llama al API directamente, recibe `403`.

---

## Equipo – quién hizo qué

| Integrante | GitHub | Rol | Responsabilidades | PRs principales |
|---|---|---|---|---|
| Laura Chávez | [@its-just-lau](https://github.com/its-just-lau) | Frontend | Páginas React, React Router, formularios, `services/api.js`, estados de UI, sesión y acciones por rol, edición (PUT) | #46, #50, #51 |
| Donovan | [@Donu0](https://github.com/Donu0) | Backend | API Express, MongoDB/Mongoose, validaciones, filtros, catálogos, JWT y roles, seed, colección Postman | #41, #42, #47, #48, #49 |
| Pamela Hernández | [@pam-HH](https://github.com/pam-HH) | Integración / OCI | CORS, variables de entorno, auth de punta a punta, instancia OCI (SSH, Mongo, PM2, Nginx), `deploy.sh`, organización y protección de `main`, README, demo | #43, #44, #45 |

Todo cambio entra a `main` por pull request; la rama está protegida y exige la aprobación de otro integrante
(sin excepciones para administradores). Tareas y avance en los issues y el tablero del proyecto.

## Stack

| Capa | Tecnología |
|---|---|
| Base de datos | MongoDB local + Mongoose |
| API | Node.js + Express (ESM) |
| Frontend | React + Vite + React Router |
| Auth | bcrypt + JWT, roles `usuario` / `admin` |
| Producción | OCI (Rocky Linux) + MongoDB + PM2 + Nginx |

## Estructura

```
club-deportivo-laguna/
├── backend/
│   ├── src/ (app, server, routes, controllers, models, middleware)
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/ (components, pages, services/api.js)
│   ├── .env.example
│   └── package.json
├── deploy/ (deploy.sh y config de Nginx para OCI)
├── docs/ (plan, tareas, contrato API, colección Postman)
└── README.md
```

---

## Instalación local

### Requisitos
- Node.js 20 o superior y npm
- Git
- MongoDB escuchando en `127.0.0.1:27017`, de una de estas dos formas:
  - **MongoDB Community** instalado como servicio, o
  - **Docker** (útil si Windows bloquea `mongod.exe`, por ejemplo con Smart App Control):
    ```bash
    docker run -d --name mongo-club --restart unless-stopped \
      -p 127.0.0.1:27017:27017 -v mongo-club-data:/data/db mongo:8
    ```
- Verificar Mongo: `mongosh --eval "db.runCommand({ping: 1})"` → `ok: 1`
  (con Docker: `docker exec mongo-club mongosh --eval "db.runCommand({ping: 1})"`)

### Pasos
```bash
git clone https://github.com/club-deportivo-laguna/club-deportivo-laguna.git
cd club-deportivo-laguna

# Backend (http://localhost:4000)
cd backend
cp .env.example .env        # y llenar JWT_SECRET y las contraseñas del seed
npm install
npm run seed                # opcional: datos de ejemplo + usuario y admin de prueba
npm run dev

# Frontend (http://localhost:5173), en otra terminal
cd frontend
cp .env.example .env
npm install
npm run dev
```
Comprobar que la API vive: http://localhost:4000/api/health

## Endpoints

- **Base URL local:** `http://localhost:4000/api`
- **Base URL OCI:** `http://deporlaguna.23130587.fs1.jcarlos19.com/api` (o `http://129.80.242.131/api`)
- **Autenticación:** las rutas protegidas reciben el header `Authorization: Bearer <token>` (obtenido en `/auth/login` o `/auth/registro`).
- Contrato completo en [`docs/API.md`](docs/API.md) y colección importable en [`docs/postman/`](docs/postman/).

| Método | Ruta | Auth | Descripción | Respuesta / Notas |
|---|---|---|---|---|
| `GET` | `/api/health` | Pública | Estado de la API y conexión a MongoDB | `200` `{ status: "ok", db: "connected" }` · `503` si está desconectada |
| `GET` | `/api/catalogos` | Pública | Listas `{ value, label }` para selects y filtros | `200` `{ data: { disciplinas, municipios, categorias, ramas } }` |
| `POST` | `/api/auth/registro` | Pública | Crea cuenta (siempre `rol: "usuario"`) y abre sesión | `201` `{ token, usuario }` · `409` email duplicado · `400` validación |
| `POST` | `/api/auth/login` | Pública | Inicia sesión con email y contraseña | `200` `{ token, usuario }` · `401` credenciales inválidas |
| `GET` | `/api/auth/me` | Usuario (`Bearer`) | Devuelve el perfil del usuario del token | `200` `{ usuario: { id, nombre, email, rol } }` · `401` sin/mal token |
| `GET` | `/api/equipos` | Pública | Lista equipos (orden más recientes primero) | Query combinable: `disciplina`, `municipio`, `categoria`, `rama`, `q`, `buscaJugadores=true` → `200` `{ data, total }` |
| `GET` | `/api/equipos/:id` | Pública | Detalle de un equipo con `creadoPor` populado | `200` `{ data }` · `400` ID inválido · `404` no encontrado |
| `POST` | `/api/equipos` | Usuario (`Bearer`) | Crea equipo y asigna `creadoPor` desde el token | `201` `{ data }` · `400` con `error.details` · `401` sin token |
| `PUT` | `/api/equipos/:id` | Creador o Admin | Actualiza campos permitidos del equipo | `200` `{ data }` · `403` si no es creador ni admin · `404` |
| `DELETE` | `/api/equipos/:id` | **Solo Admin** | Elimina un equipo del catálogo | `200` `{ message: "Equipo eliminado" }` · `403` si no es admin |

### Ejemplos rápidos (`curl`)

```bash
# 1. Listar equipos filtrando por disciplina, municipio y búsqueda de jugadores
curl "http://localhost:4000/api/equipos?disciplina=futbol&municipio=torreon&buscaJugadores=true"

# 2. Iniciar sesión para obtener el JWT
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"usuario@clublaguna.mx","password":"<tu-password>"}'

# 3. Registrar un equipo autenticado
curl -X POST http://localhost:4000/api/equipos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"nombre":"Halcones de Lerdo","disciplina":"futbol","municipio":"lerdo","categoria":"juvenil","rama":"varonil","sede":"Unidad Deportiva Lerdo","buscaJugadores":true}'
```

### Formato de errores

Todas las respuestas `4xx` / `5xx` usan el formato:
```json
{ "error": { "message": "Datos de entrada inválidos", "details": { "nombre": "El nombre es obligatorio" } } }
```
(`details` solo aparece en errores de validación `400`; códigos usados: `400`, `401`, `403`, `404`, `409`, `500`).

## Despliegue en OCI

La app corre en una instancia de Oracle Cloud con **Rocky Linux 9** (IP pública `129.80.242.131`),
también accesible por el dominio `deporlaguna.23130587.fs1.jcarlos19.com` (ver [Dominio y DNS](#dominio-y-dns)).

```
Navegador ──► Nginx :80 ──┬── /        → /var/www/club-deportivo (build de React)
                          └── /api/    → Node/Express :4000 (PM2) ──► MongoDB 127.0.0.1:27017
```

| Componente | Versión | Cómo se administra |
|---|---|---|
| Node.js / npm | 22 / 10 | AppStream de Rocky (`dnf module enable nodejs:22`) |
| MongoDB | 8.0 | Repo oficial de MongoDB · `systemctl status mongod` · solo escucha en `127.0.0.1` |
| Nginx | 1.20 | `systemctl status nginx` · sitio en `/etc/nginx/conf.d/club-deportivo.conf` |
| PM2 | 7 | `pm2 status` · arranca solo al reiniciar el servidor (`pm2 startup`) |
| BIND (DNS) | 9.16 | `systemctl status named` · zona en `/var/named/23130587.fs1.jcarlos19.com.zone` |

### Conectarse por SSH
```bash
ssh -i <ruta-a-tu-llave-privada> rocky@129.80.242.131
```
Cada integrante usa su propia llave. Para dar acceso a alguien, se agrega su llave **pública**
a `~/.ssh/authorized_keys` del usuario `rocky`. Las llaves privadas nunca se comparten ni se suben al repo.

### Preparación del servidor (una sola vez, ya hecha)
1. **Red en OCI:** en la Security List de la VCN, regla de entrada TCP desde `0.0.0.0/0` a los puertos **22** y **80**.
   El puerto 27017 de MongoDB **no** se abre.
2. **Paquetes:**
   ```bash
   sudo dnf -y install git nginx firewalld policycoreutils-python-utils tar
   sudo dnf -y module enable nodejs:22 && sudo dnf -y install nodejs npm
   sudo npm install -g pm2
   ```
3. **MongoDB 8.0:** repo `/etc/yum.repos.d/mongodb-org-8.0.repo` con
   `baseurl=https://repo.mongodb.org/yum/redhat/9/mongodb-org/8.0/x86_64/` y
   `gpgkey=https://pgp.mongodb.com/server-8.0.asc`; luego
   `sudo dnf -y install mongodb-org && sudo systemctl enable --now mongod`.
4. **Firewall del servidor:**
   ```bash
   sudo systemctl enable --now firewalld
   sudo firewall-cmd --permanent --add-service=http && sudo firewall-cmd --reload
   ```
5. **SELinux** (se deja en Enforcing): permitir que Nginx pase peticiones a Node, si no responde 502.
   ```bash
   sudo setsebool -P httpd_can_network_connect 1
   ```
6. **Nginx:** copiar [`deploy/nginx/club-deportivo.conf`](deploy/nginx/club-deportivo.conf) a
   `/etc/nginx/conf.d/`, crear `/var/www/club-deportivo` y luego
   `sudo nginx -t && sudo systemctl enable --now nginx`.
7. **PM2 al arranque:** `sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u rocky --hp /home/rocky`.

### Primer deploy
1. Clonar el repo en `~/club-deportivo-laguna`.
2. Crear `backend/.env` **en el servidor** (nunca en Git) a partir de `backend/.env.example`, con:
   - `CORS_ORIGIN=http://129.80.242.131,http://deporlaguna.23130587.fs1.jcarlos19.com`
   - un `JWT_SECRET` largo y aleatorio: `openssl rand -hex 32`
3. Correr el script de deploy (ver abajo).
4. Cargar datos de ejemplo: `cd ~/club-deportivo-laguna/backend && npm run seed`.

### Redeploy (cada vez que hay cambios en `main`)
```bash
ssh -i <tu-llave> rocky@129.80.242.131
bash ~/club-deportivo-laguna/deploy/deploy.sh
```
[`deploy/deploy.sh`](deploy/deploy.sh) hace todo en un solo comando:
1. Trae lo último de `main` con `git pull`.
2. Instala las dependencias del backend y lo reinicia con PM2 (`club-api`).
3. Compila el frontend con `VITE_API_URL=/api`.
4. Publica el build en `/var/www/club-deportivo` y recarga Nginx.
5. Comprueba que `/api/health` responda.

### Dominio y DNS

El profesor delegó a este servidor la zona `23130587.fs1.jcarlos19.com` (número de control de Pamela).
El propio servidor la atiende con **BIND** y publica:

```
@            IN A   129.80.242.131
ns1          IN A   129.80.242.131
deporlaguna  IN A   129.80.242.131
```

Configuración (ya hecha):
1. `sudo dnf -y install bind bind-utils`
2. En `/etc/named.conf`: `listen-on port 53 { any; };`, `allow-query { any; };` y **`recursion no;`**
   (solo responde por su zona; no funciona como DNS abierto) + `include "/etc/named.deporlaguna.zones";`.
3. Zona en `/var/named/23130587.fs1.jcarlos19.com.zone`; validar con
   `sudo named-checkconf && sudo named-checkzone 23130587.fs1.jcarlos19.com /var/named/23130587.fs1.jcarlos19.com.zone`.
4. `sudo firewall-cmd --permanent --add-service=dns && sudo firewall-cmd --reload` y regla UDP/TCP 53 en la Security List de OCI.
5. `sudo systemctl enable --now named`.
6. Agregar el dominio a `CORS_ORIGIN` en `backend/.env` y `pm2 reload club-api --update-env`.

Para cambiar un registro: editar la zona, **subir el serial** y `sudo systemctl reload named`.
Comprobar desde cualquier PC: `nslookup deporlaguna.23130587.fs1.jcarlos19.com 8.8.8.8` → `129.80.242.131`.
Si el dominio falla, la app sigue funcionando por la IP.

### Comprobar que todo funciona
```bash
pm2 status                                   # club-api en "online"
systemctl is-active mongod nginx named       # active / active / active
curl http://127.0.0.1:4000/api/health        # la API responde
pm2 logs club-api --lines 50                 # ver errores del backend
```

### Problemas comunes
| Síntoma | Causa | Solución |
|---|---|---|
| La IP no responde desde fuera | Falta la regla del puerto 80 en OCI o en firewalld | Revisar la Security List y `sudo firewall-cmd --list-services` |
| 502 Bad Gateway en `/api` | La API no corre, o SELinux bloquea a Nginx | `pm2 status`, `pm2 logs club-api` y `getsebool httpd_can_network_connect` |
| 403 al abrir la página | El build no está en `/var/www/club-deportivo` o tiene un contexto SELinux incorrecto | Volver a correr `deploy.sh` (hace `restorecon`) |
| Al recargar `/equipos/123` sale 404 | Falta `try_files` en Nginx | Usar la config de `deploy/nginx/` |
| Errores de CORS | `CORS_ORIGIN` no coincide con la URL | Ajustar `backend/.env` y correr `pm2 reload club-api --update-env` |
| El dominio no resuelve | `named` detenido, zona inválida o puerto 53 cerrado | `systemctl status named`, `named-checkzone` y revisar UDP/TCP 53 en OCI; mientras, usar la IP |

**Plan B si el puerto 80 falla el día de la demo** (túnel SSH):
```bash
ssh -i <tu-llave> -L 8080:127.0.0.1:80 rocky@129.80.242.131
# y abrir http://localhost:8080 en el navegador
```

## Usuarios de prueba

Los crea `npm run seed` a partir de `SEED_ADMIN_EMAIL` / `SEED_USER_EMAIL` y sus contraseñas en `backend/.env`.

| Rol | Correo | Puede |
|---|---|---|
| Admin | `admin@clublaguna.mx` | Todo lo del usuario + **eliminar** equipos |
| Usuario | `usuario@clublaguna.mx` | Ver, filtrar, dar de alta y editar sus equipos |

**Las contraseñas se entregan por Moodle**, no en este repositorio. También se puede crear una cuenta
nueva desde `/registro`; el registro público siempre crea rol `usuario`.
