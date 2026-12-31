#!/usr/bin/env bash
# Daily backup of the database and the uploaded files. Keeps 14 days.
set -euo pipefail
cd "$(dirname "$0")/.."

umask 077
mkdir -p backups
stamp="$(date +%Y%m%d-%H%M%S)"

# Written to a temporary name first, so a failed run never looks like a good backup.
docker compose exec -T db \
  sh -c 'pg_dump --format=custom -U "$POSTGRES_USER" -d "$POSTGRES_DB"' > "backups/db-$stamp.dump.part"
mv "backups/db-$stamp.dump.part" "backups/db-$stamp.dump"

docker compose exec -T app tar -C /data/uploads -czf - . > "backups/uploads-$stamp.tar.gz.part"
mv "backups/uploads-$stamp.tar.gz.part" "backups/uploads-$stamp.tar.gz"

find backups -type f \( -name 'db-*' -o -name 'uploads-*' \) -mtime +14 -delete

remote="$(sed -n 's/^BACKUP_REMOTE=//p' .env | tr -d '\r')"
if [ -n "$remote" ]; then
  rclone copy backups "$remote"
else
  echo "Warning: BACKUP_REMOTE is empty, this backup exists only on this server." >&2
fi
