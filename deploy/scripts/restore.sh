#!/usr/bin/env bash
# Restores a backup: ./scripts/restore.sh backups/db-....dump backups/uploads-....tar.gz
set -euo pipefail

[ $# -eq 2 ] || { echo "Usage: $0 <db.dump> <uploads.tar.gz>" >&2; exit 1; }
dump="$(realpath "$1")"
files="$(realpath "$2")"
cd "$(dirname "$0")/.."

read -rp "This REPLACES the database of this server. Type 'yes' to continue: " answer
[ "$answer" = "yes" ] || exit 1

docker compose exec -T db \
  sh -c 'pg_restore --clean --if-exists --no-owner --single-transaction -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < "$dump"
docker compose exec -T app tar -C /data/uploads -xzf - < "$files"
echo "Restored."
