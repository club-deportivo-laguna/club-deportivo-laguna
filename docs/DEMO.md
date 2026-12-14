# Guion de la demo (máx. 5 minutos)

App: **DeporLaguna** – http://deporlaguna.23130587.fs1.jcarlos19.com (respaldo: http://129.80.242.131) · Proyecto #12 – Club deportivo / ligas.
Sigue el guion de [REQUISITOS.txt §5](REQUISITOS.txt). Los tres hablan, y cualquiera debe poder
explicar cualquier parte si se lo pregunta el profesor.

## Antes de empezar (10 min antes)

- [ ] `bash ~/club-deportivo-laguna/deploy/deploy.sh` ya corrido con la versión final y el seed cargado.
- [ ] Abrir http://deporlaguna.23130587.fs1.jcarlos19.com en una ventana **privada** (sin sesión previa).
      Si el dominio no carga en esa red, usar http://129.80.242.131.
- [ ] Segunda pestaña con la terminal SSH abierta en el servidor (`ssh -i <llave> rocky@129.80.242.131`).
- [ ] Contraseñas del admin y del usuario a la mano (de Moodle, **no** en pantalla compartida).
- [ ] Plan B listo si el puerto 80 falla: `ssh -i <llave> -L 8080:127.0.0.1:80 rocky@129.80.242.131`
      y abrir http://localhost:8080.

## Guion

| # | Tiempo | Quién | Qué se hace | Qué se dice |
|---|---|---|---|---|
| 1 | 0:00–0:40 | Pamela | Abrir el dominio → Inicio | Equipo, proyecto #12 y qué problema resuelve: encontrar equipos de ligas de la Laguna por disciplina, municipio, categoría y rama, y saber cuáles buscan jugadores. Stack MERN en OCI. |
| 2 | 0:40–1:30 | Laura | Listado → filtrar (ej. Básquetbol + Gómez Palacio) → buscar por nombre → abrir un detalle | Los filtros viajan en la URL y el backend los aplica en Mongo. Estados de carga, error y vacío. |
| 3 | 1:30–2:10 | Laura | Iniciar sesión como **usuario** (o registrarse) | Login con JWT; el token se manda en `Authorization: Bearer`. Con sesión aparecen las acciones. |
| 4 | 2:10–2:50 | Donovan | Alta de un equipo con el formulario; mostrar primero un error de validación y luego guardar | Validación en el navegador **y** en el servidor (Mongoose); el error del API se muestra por campo. El equipo aparece en el listado. |
| 5 | 2:50–3:15 | Donovan | En el detalle, como usuario: sí aparece **Editar** (es su equipo) pero no **Eliminar** | Rutas protegidas: sin token el API responde 401 y sin rol admin 403. Editar solo lo puede quien creó el equipo o el admin. |
| 6 | 3:15–4:00 | Donovan | Cerrar sesión → entrar como **admin** → eliminar el equipo creado → listado actualizado | Rol `admin` en el token; confirmación antes de borrar. |
| 7 | 4:00–4:45 | Pamela | Terminal del servidor: `pm2 status`, `systemctl is-active mongod nginx named` | El dominio lo resuelve el propio servidor con BIND (zona delegada por el profesor). Nginx sirve el build de React y hace proxy de `/api` a Node (PM2); MongoDB solo escucha en `127.0.0.1`; firewall y SELinux activos. Redeploy en un solo comando con `deploy.sh`. |
| — | 4:45–5:00 | Pamela | Cierre | Extras: edición con PUT desde la UI, seed con 18 equipos laguneros y colección Postman (`docs/postman/`). Repo con PRs revisados por el equipo. |

## Preguntas probables (las responde quien esté más cerca, cualquiera puede)

| Pregunta | Respuesta corta |
|---|---|
| ¿Dónde se guarda la contraseña? | En Mongo, hasheada con bcrypt; nunca se devuelve en el API. |
| ¿Qué pasa si alguien se registra mandando `rol: admin`? | Se ignora: el registro público siempre crea `usuario`. El admin sale del seed. |
| ¿Cómo se evita que un usuario borre? | El frontend oculta el botón, y el backend lo bloquea con `requireAdmin` (403) aunque se llame al API directo. |
| ¿Cómo funciona el dominio? | El profesor delegó `23130587.fs1.jcarlos19.com` a nuestro servidor; BIND responde `deporlaguna` → 129.80.242.131, sin recursión (no es DNS abierto). |
| ¿Por qué no se ve el puerto 4000 ni el 27017? | Solo Nginx (80) está expuesto; Node y Mongo escuchan en `127.0.0.1`. |
| ¿Cómo actualizan el servidor? | `deploy.sh`: `git pull`, dependencias, `pm2 reload`, build del frontend, Nginx y verificación de salud. |
| ¿Dónde están los secretos? | En `backend/.env` solo en el servidor (permisos 600); en Git solo `.env.example`. |

## Ensayos

| Ensayo | Fecha | Duración | Qué falló / ajustes |
|---|---|---|---|
| 1 | Dom 13 dic | | |
| 2 | Dom 13 dic | | |
