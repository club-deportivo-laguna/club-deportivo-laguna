#!/usr/bin/env bash
# Redeploy de Club Deportivo Laguna en la instancia OCI.
# Uso (en el servidor, como rocky):   bash ~/club-deportivo-laguna/deploy/deploy.sh
#
# Requisitos (una sola vez, ver README > Despliegue en OCI):
#   - Repo clonado en ~/club-deportivo-laguna
#   - backend/.env de producción creado a mano en el servidor (nunca en Git)
#   - Nginx con deploy/nginx/club-deportivo.conf en /etc/nginx/conf.d/
set -euo pipefail

APP_DIR="${APP_DIR:-$HOME/club-deportivo-laguna}"
WEB_DIR="/var/www/club-deportivo"
BRANCH="${BRANCH:-main}"
API_NAME="club-api"
API_PORT="${API_PORT:-4000}"

paso() { printf '\n== %s\n' "$1"; }

paso "1/5 Código: traer lo último de $BRANCH"
cd "$APP_DIR"
git fetch origin
git checkout "$BRANCH"
git pull --ff-only origin "$BRANCH"
git log --oneline -1

paso "2/5 Backend: dependencias"
cd "$APP_DIR/backend"
if [ ! -f .env ]; then
  echo "ERROR: falta backend/.env en el servidor (cópialo de .env.example y llénalo)." >&2
  exit 1
fi
npm ci --omit=dev

paso "3/5 Backend: (re)iniciar con PM2"
if pm2 describe "$API_NAME" >/dev/null 2>&1; then
  pm2 reload "$API_NAME" --update-env
else
  pm2 start src/server.js --name "$API_NAME"
fi
pm2 save

paso "4/5 Frontend: build y publicar en $WEB_DIR"
if [ -f "$APP_DIR/frontend/package.json" ]; then
  cd "$APP_DIR/frontend"
  npm ci
  VITE_API_URL=/api npm run build
  sudo mkdir -p "$WEB_DIR"
  sudo rsync -a --delete dist/ "$WEB_DIR/"
  sudo restorecon -R "$WEB_DIR"
else
  echo "AVISO: frontend/ aún no tiene package.json; se omite el build y se conserva lo que ya hay en $WEB_DIR."
fi
sudo nginx -t
sudo systemctl reload nginx

paso "5/5 Verificación"
for i in 1 2 3 4 5; do
  if curl -fs "http://127.0.0.1:${API_PORT}/api/health"; then
    echo
    echo "API OK"
    break
  fi
  [ "$i" -eq 5 ] && { echo "ERROR: la API no responde en /api/health. Revisa: pm2 logs $API_NAME" >&2; exit 1; }
  sleep 2
done
curl -fsS -o /dev/null -w "Frontend por Nginx: HTTP %{http_code}\n" http://127.0.0.1/
pm2 status
echo
echo "Deploy terminado."
