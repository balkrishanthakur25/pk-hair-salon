#!/usr/bin/env bash
set -euo pipefail

# Automated PostgreSQL Backup Script for PK Hair Salon
# Usage: DATABASE_URL="postgresql://..." ./scripts/backup-db.sh

BACKUP_DIR="${BACKUP_DIR:-./backups}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
BACKUP_FILE="${BACKUP_DIR}/pk_hair_salon_${TIMESTAMP}.sql.gz"

if [ -z "${DATABASE_URL:-}" ]; then
  echo "ERROR: DATABASE_URL environment variable is not set." >&2
  exit 1
fi

mkdir -p "${BACKUP_DIR}"

echo "[$(date -u)] Starting PostgreSQL backup..."
pg_dump "${DATABASE_URL}" --no-owner --no-acl | gzip > "${BACKUP_FILE}"
echo "[$(date -u)] Backup created: ${BACKUP_FILE}"

# Prune backups older than RETENTION_DAYS
find "${BACKUP_DIR}" -type f -name "pk_hair_salon_*.sql.gz" -mtime +"${RETENTION_DAYS}" -delete
echo "[$(date -u)] Retention cleanup complete (>${RETENTION_DAYS} days removed)."
