# SubaruDev

Portafolio de Javier Morales Subaru, desarrollador full-stack: [subarudev.com](https://www.subarudev.com/).

Sitio estático hecho con Astro y TypeScript, en español e inglés. No usa base de datos ni servidor.

## Uso local

Requiere Node 22.12 o superior.

```bash
npm install
npm run dev      # http://localhost:4321
npm run check    # verificación de tipos
npm run build    # genera el sitio en dist/
npm test         # revisa el sitio generado
npm run preview  # vista previa de dist/
```

`PUBLIC_SITE_URL` cambia el dominio usado al generar (por defecto, `https://subarudev.com`).

## Agregar o editar un proyecto

1. Edita `src/content/projects.ts`. El orden del archivo es el orden de la página y cada texto va en `es` y `en`.
2. Guarda las capturas como `src/assets/projects/<slug>/1.jpg`, `2.jpg`... La primera es la portada.

Los demás textos (inicio, experiencia, certificaciones y contacto) están en `src/content/site.ts`.

## Licencia

MIT.
