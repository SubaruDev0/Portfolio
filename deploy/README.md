# VPS deployment

Caddy serves two sites on one server: this portfolio (Node + PostgreSQL) and the static Pléyades Tech site.
Ubuntu 24.04, 2 vCPU and 4 GB of RAM are enough.

Do not cancel Neon, Vercel Blob or Vercel until the server has run well for some days.

## 1. Server

```bash
curl -fsSL https://get.docker.com | sh
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw enable
git clone -b feat/vps-deploy https://github.com/SubaruDev0/Portfolio.git
cd Portfolio/deploy
cp env.example .env && chmod 600 .env && nano .env
mkdir -p sites/pleyades
```

## 2. Test on temporary subdomains

Point `new.subarudev.com` and `new.pleyades.tech` (A records) to the server and use them in `.env`.
The real domains keep working where they are.

```bash
docker compose up -d --build
```

## 3. Copy the data

```bash
bash scripts/migrate-db.sh
docker compose exec app node migrate-files.mjs --dry-run
docker compose exec app node migrate-files.mjs
```

## 4. Upload the Pléyades site

On your computer, in PowerShell, inside `pleyades-tech-site` (use the final domain):

```powershell
$env:NUXT_PUBLIC_SITE_URL="https://pleyades.tech"; npm run generate
tar -C .output/public -czf site.tgz .
scp site.tgz root@SERVER_IP:Portfolio/deploy/
```

On the server:

```bash
tar -xzf site.tgz -C sites/pleyades && rm site.tgz
```

## 5. Check before switching

- Projects, certificates and images load.
- The CV opens and downloads.
- Admin: log in, upload an image, save, delete it.
- The contact form delivers an email.
- An unknown Pléyades URL shows its 404 page.

## 6. Switch the domains

Do not edit anything in the old admin panel from step 3 on, or repeat step 3.
Set the real domains in `.env`, point their `@` and `www` records to the server and run `docker compose up -d --build`.

If Cloudflare sits in front, leave the records as "DNS only" until the certificates are issued, then enable the proxy with SSL mode **Full (strict)**.

To go back, point the records to the previous host.

## 7. Backups

Install and configure [rclone](https://rclone.org/) with a destination outside the server, set `BACKUP_REMOTE` in `.env`, then add to `crontab -e`:

```cron
15 4 * * * cd /root/Portfolio/deploy && bash scripts/backup.sh >> /var/log/web-backup.log 2>&1
```

Test a restore once: `bash scripts/restore.sh backups/db-....dump backups/uploads-....tar.gz`.

## Updating

```bash
git pull && docker compose up -d --build
```

## Without access to the source database

If there is no connection string for the old database, skip step 3 and load the content recovered from the public site (`seed.sql` and `uploads.tar.gz`, kept outside git).

On your computer, in PowerShell, inside the folder that holds both files:

```powershell
scp seed.sql uploads.tar.gz root@SERVER_IP:Portfolio/deploy/
```

On the server, after `docker compose up -d --build`:

```bash
docker compose exec -T db sh -c 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < seed.sql
docker compose exec -T app tar -C /data/uploads -xzf - < uploads.tar.gz
```

Then create the admin password (use a new one):

```bash
read -rsp "New admin password: " ADMIN_PW; echo; export ADMIN_PW
echo "INSERT INTO admin_auth (id, password_hash) VALUES ('admin_secret', :'pw') ON CONFLICT (id) DO UPDATE SET password_hash = EXCLUDED.password_hash;" |
  docker compose exec -T -e ADMIN_PW db sh -c 'psql -v pw="$ADMIN_PW" -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
unset ADMIN_PW
```
