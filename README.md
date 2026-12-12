# Club Deportivo Laguna 🏆

Aplicación MERN para consultar y registrar **equipos deportivos de las ligas de la Comarca Lagunera**
(Torreón, Gómez Palacio, Lerdo y alrededores), con filtros por disciplina, municipio, categoría y rama.

- **Proyecto #12** del catálogo – Club deportivo / ligas
- Desarrollo Web FullStack I – ITL
- **Demo en vivo:** http://129.80.242.131

> 🚧 En construcción. Planeación en [`docs/PLAN.md`](docs/PLAN.md), tareas en [`docs/TAREAS.md`](docs/TAREAS.md),
> contrato del API en [`docs/API.md`](docs/API.md) y flujo de Git en [`CONTRIBUTING.md`](CONTRIBUTING.md).

---

## Equipo – quién hizo qué

| Integrante | Rol | Responsabilidades |
|---|---|---|
| Laura | Frontend | Páginas React, React Router, formularios, `services/api.js`, estados de UI, edición (PUT) |
| Donovan | Backend | API Express, MongoDB/Mongoose, validaciones, filtros, JWT y roles, seed, colección Postman |
| Pamela Hernández | Integración / OCI | CORS, variables de entorno, auth de punta a punta, instancia OCI (SSH, Mongo, PM2, Nginx), README, demo |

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
_Pendiente (BE-13)._ Mientras tanto ver [`docs/API.md`](docs/API.md).

## Despliegue en OCI

La app corre en una instancia de Oracle Cloud con **Rocky Linux 9** (IP pública `129.80.242.131`).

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
   - `CORS_ORIGIN=http://129.80.242.131`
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

### Comprobar que todo funciona
```bash
pm2 status                                   # club-api en "online"
systemctl is-active mongod nginx             # active / active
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

**Plan B si el puerto 80 falla el día de la demo** (túnel SSH):
```bash
ssh -i <tu-llave> -L 8080:127.0.0.1:80 rocky@129.80.242.131
# y abrir http://localhost:8080 en el navegador
```

## Usuarios de prueba
Se entregan un usuario y un admin. **Las contraseñas se entregan por Moodle**, no en este repositorio.
