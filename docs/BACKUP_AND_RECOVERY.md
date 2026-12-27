# PK Hair Salon — Backup & Recovery Plan

## 1. Automated Backups
- **Managed Cloud Database**: Enable daily automated snapshots + Point-in-Time Recovery (PITR) on Render/AWS RDS/Neon.
- **Independent Off-Site Backups**: Schedule `scripts/backup-db.sh` via cron (e.g., daily at 02:00 IST):
  ```cron
  0 2 * * * DATABASE_URL="postgresql://..." BACKUP_DIR="/var/backups/pk-salon" /bin/bash /app/scripts/backup-db.sh >> /var/log/pk-backup.log 2>&1
  ```
- **Retention**: 14 days local/hot storage + encrypted upload to S3/GCS bucket with 90-day lifecycle policy.

## 2. Recovery Procedure (RTO < 30 mins, RPO < 24h or < 5 mins with PITR)
1. Provision a clean PostgreSQL instance or target restore database.
2. Restore from compressed dump:
   ```bash
   gunzip -c backups/pk_hair_salon_YYYYMMDDTHHMMSSZ.sql.gz | psql "$TARGET_DATABASE_URL"
   ```
3. Verify schema integrity and row counts:
   ```bash
   npx prisma migrate status
   ```
4. Point `DATABASE_URL` to the restored database and restart the API service.
5. Verify `/health` returns `{"status":"healthy","database":"connected"}`.
