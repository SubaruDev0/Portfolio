#!/usr/bin/env bash
# Copies the source database (Neon) into the PostgreSQL container. The source is only read.
set -euo pipefail
cd "$(dirname "$0")/.."

read -rsp "Source connection string (not shown): " SOURCE_URL
echo
export SOURCE_URL

read -rp "This REPLACES the tables of the database on this server. Type 'yes' to continue: " answer
[ "$answer" = "yes" ] || exit 1

umask 077
mkdir -p backups
dump="backups/source-$(date +%Y%m%d-%H%M%S).dump"

docker compose up -d --wait db
docker compose exec -T -e SOURCE_URL db \
  sh -c 'pg_dump "$SOURCE_URL" --format=custom --schema=public --no-owner --no-privileges' > "$dump"
docker compose exec -T db \
  sh -c 'pg_restore --clean --if-exists --no-owner --no-privileges --single-transaction -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < "$dump"
docker compose exec -T db \
  sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT (SELECT count(*) FROM projects) AS projects, (SELECT count(*) FROM certificates) AS certificates"'

echo "Done. Compare those counts with the current site. Dump kept in deploy/$dump"
