#!/bin/sh
set -eu

APP_DIR="/home/dspharm/DASAN"
BACKUP_DIR="/home/dspharm/DASAN_Backups"

cd "$APP_DIR"
mkdir -p "$BACKUP_DIR"

APP_UID="$(id -u dspharm 2>/dev/null || echo 1000)"
APP_GID="$(id -g dspharm 2>/dev/null || echo 1000)"
if [ "$APP_UID" = "0" ] || [ -z "$APP_UID" ]; then
  APP_UID=1000
  APP_GID=1000
fi

docker build \
  --build-arg "APP_UID=${APP_UID}" \
  --build-arg "APP_GID=${APP_GID}" \
  -t dasan-homepage .

# Ensure the host backup bind-mount (and any older root-owned backup files) is owned by the non-root container user
docker run --rm --user 0:0 \
  -v "${BACKUP_DIR}:/app/backups" \
  --entrypoint sh dasan-homepage \
  -c "chown -R ${APP_UID}:${APP_GID} /app/backups && chmod 700 /app/backups"

docker stop dasan-app 2>/dev/null || true
docker rm dasan-app 2>/dev/null || true

docker run -d \
  --name dasan-app \
  --restart unless-stopped \
  --env-file "${APP_DIR}/.env.local" \
  -v "${APP_DIR}:/host_dasan:ro" \
  -v "${BACKUP_DIR}:/app/backups" \
  -p 3000:3000 \
  dasan-homepage
