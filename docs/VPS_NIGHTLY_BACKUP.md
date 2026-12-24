# Automated Nightly SQLite Backup on Hostinger VPS

Run these safe, non-destructive commands once on your Hostinger VPS (`72.60.233.213`) to create an automated nightly backup of DigiSpark's SQLite database (`/var/www/techlessons/data/ict-foundations.db`) with 14-day retention:

```bash
mkdir -p /var/backups/techlessons

cat << 'EOF' > /usr/local/bin/backup-techlessons.sh
#!/usr/bin/env bash
set -euo pipefail
BACKUP_DIR="/var/backups/techlessons"
DB_PATH="/var/www/techlessons/data/ict-foundations.db"
STAMP="$(date +%Y-%m-%d_%H%M)"
mkdir -p "$BACKUP_DIR"

if [ -f "$DB_PATH" ]; then
  if command -v sqlite3 >/dev/null 2>&1; then
    sqlite3 "$DB_PATH" ".backup '${BACKUP_DIR}/digispark-${STAMP}.db'"
  else
    cp "$DB_PATH" "${BACKUP_DIR}/digispark-${STAMP}.db"
  fi
  gzip -f "${BACKUP_DIR}/digispark-${STAMP}.db"
  # Retain last 14 days of nightly backups
  find "$BACKUP_DIR" -name "digispark-*.db.gz" -mtime +14 -delete
fi
EOF

chmod +x /usr/local/bin/backup-techlessons.sh

# Test one backup right now
/usr/local/bin/backup-techlessons.sh && ls -lh /var/backups/techlessons

# Schedule daily at 02:30 AM UTC
(crontab -l 2>/dev/null | grep -v backup-techlessons.sh; echo "30 2 * * * /usr/local/bin/backup-techlessons.sh >> /var/log/techlessons-backup.log 2>&1") | crontab -
crontab -l
```
