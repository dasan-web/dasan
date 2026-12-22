#!/usr/bin/env bash
set -euo pipefail

# Linux host daily full backup runner (DB + entire /home/dspharm/DASAN folder -> /home/dspharm/DASAN_Backups)
# Example crontab entry (daily at 03:00):
#   0 3 * * * /home/dspharm/DASAN/scripts/linux_cron_backup.sh >> /home/dspharm/DASAN_Backups/cron_runner.log 2>&1

APP_DIR="/home/dspharm/DASAN"
BACKUP_DIR="/home/dspharm/DASAN_Backups"
mkdir -p "${BACKUP_DIR}"
chmod 700 "${BACKUP_DIR}"

cd "${APP_DIR}"
BACKUP_SOURCE_DIR="${APP_DIR}" BACKUP_DIR="${BACKUP_DIR}" AUTO_BACKUP_RETENTION_DAYS="7" node "${APP_DIR}/db/backup.js"
