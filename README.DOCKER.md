# Docker: construir y ejecutar la app

Este documento explica cómo usar Docker para construir y ejecutar el proyecto sin instalar Node en tu sistema.

## Imagen de producción

```bash
# construye la imagen (el build de Astro se ejecuta dentro del contenedor)
docker build -t subarudev-portfolio:prod \
  --build-arg PUBLIC_SITE_URL=https://subarudev.com .

# ejecuta la imagen; los secretos se leen del entorno en tiempo de ejecución
docker run --rm -p 3000:3000 --env-file .env subarudev-portfolio:prod
```

- La imagen usa Node 22 y arranca el servidor standalone de `@astrojs/node` (`node ./dist/server/entry.mjs`) en el puerto `3000` (`HOST` y `PORT` son configurables).
- `PUBLIC_SITE_URL` (y opcionalmente `ALLOWED_HOSTS`) se fijan en el **build**: determinan qué hosts acepta el servidor. Si sirves el sitio desde otro dominio, reconstruye la imagen con ese valor.
- Variables de ejecución: `DATABASE_URL`, `BLOB_READ_WRITE_TOKEN`, `ADMIN_SESSION_SECRET`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD` (ver `env.example`).

### Detrás de un proxy inverso (Nginx, Caddy, Traefik)

El proxy debe reenviar la cabecera `Host` original y `X-Forwarded-Proto`. Sin ellas el servidor trata la petición como `localhost` y rechazará los formularios del panel admin (protección CSRF).

Las páginas por idioma responden con `Cache-Control: public, max-age=0, s-maxage=60, stale-while-revalidate=300`, así que el proxy/CDN puede cachearlas brevemente.

## Desarrollo (hot reload) con docker-compose

```bash
cp env.example .env   # y completa DATABASE_URL, etc.
docker compose up     # http://localhost:4321

# parar y remover
docker compose down
```

El servicio `web` ejecuta `astro dev`; el servicio `db` es un Postgres local opcional inicializado con `sql/init.sql`.

## Base de datos

- Para usar Neon (u otro Postgres remoto), define `DATABASE_URL` en `.env`.
- En una base de datos nueva, define `ADMIN_BOOTSTRAP_PASSWORD` y usa el botón "Inicializar DB" del panel `/admin` para crear las tablas y la credencial inicial. No hay contraseña por defecto en el código.

## Seguridad y buenas prácticas

- Nunca subas tu `.env` con credenciales a Git. Usa `env.example` como plantilla.
- `ADMIN_SESSION_SECRET` es obligatorio en producción: sin él, el login del panel queda deshabilitado.
- En producción, configura las variables de entorno en la plataforma o en el orquestador en lugar de escribirlas en archivos versionados.
