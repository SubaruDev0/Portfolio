# 🚀 SubaruDev Portfolio | High-Performance Engineering

Bienvenido al repositorio de mi portafolio profesional. Este proyecto es una plataforma full-stack diseñada para exhibir mi trayectoria como **Ingeniero Civil Informático**, integrando una arquitectura moderna, gestión dinámica de contenidos y una experiencia de usuario inmersiva.
VISITALO: [SubaruDev.com](https://www.subarudev.com/)

![Astro](https://img.shields.io/badge/Astro-7-black?style=for-the-badge&logo=astro)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/Neon_DB-PostgreSQL-336791?style=for-the-badge&logo=postgresql&logoColor=white)

---

## 🛠️ Stack Tecnológico

- **Frontend:** Astro 7 (renderizado en servidor), Tailwind CSS, TypeScript sin framework en las páginas públicas (animaciones con CSS).
- **Backend:** Astro Actions y endpoints sobre el adaptador Node (`@astrojs/node`, modo standalone).
- **Admin:** isla de React cargada solo en `/admin`.
- **Base de Datos:** Neon PostgreSQL (Serverless SQL).
- **CMS Propietario:** Panel de administración personalizado con autenticación y gestión de imágenes.
- **Diseño:** Enfoque en accesibilidad y estética "Metamorphosis" (temas adaptativos).

## ✨ Características Principales

- **Gestión Dinámica:** CRUD completo de proyectos y certificados sin necesidad de redeploy.
- **Filtrado Inteligente:** Sistema de filtrado por categorías y tecnologías con transiciones de vista nativas (View Transitions API).
- **Certificaciones Expandibles:** Visualización detallada de logros académicos con soporte para Markdown.
- **Optimización:** HTML renderizado en servidor y ~5 kB (gzip) de JavaScript en las páginas públicas.

---

## 🏗️ Estructura del Proyecto

\`\`\`text
src/
├── pages/           # Rutas: /, /[lang], /admin, /api/send-email, /sitemap.xml
├── layouts/         # Layout base (SEO, fuentes, modo de color)
├── components/      # Componentes .astro de las páginas públicas
├── scripts/         # TypeScript del navegador (filtros, modales, carrusel)
├── styles/          # Tailwind + estilos globales
├── actions/         # Astro Actions del panel admin (requieren sesión)
├── admin/           # Isla de React del panel admin
├── i18n/            # Diccionarios y helpers (es, en, pt, ja)
├── lib/             # Base de datos, sesión, markdown, lógica del admin
├── types/           # Definiciones de TypeScript
└── utils/           # Helpers
\`\`\`

## ⚙️ Configuración Local

Si deseas clonar y probar el proyecto localmente:

1. **Clonar repositorio:**
   \`\`\`bash
   git clone https://github.com/SubaruDev0/Portfolio.git
   \`\`\`

2. **Instalar dependencias:**
   \`\`\`bash
   npm install
   \`\`\`

3. **Variables de Entorno:** Copia \`env.example\` a \`.env\` y completa al menos tu conexión de Neon:
   \`\`\`env
   DATABASE_URL=postgres://usuario:password@host/dbname?sslmode=require
   \`\`\`

4. **Ejecutar en modo dev** (requiere Node 22):
   \`\`\`bash
   npm run dev      # http://localhost:4321
   \`\`\`

5. **Otros scripts:**
   \`\`\`bash
   npm run check    # verificación de tipos (astro check)
   npm run build    # build de producción en dist/
   npm run start    # servidor Node standalone (lee .env si existe)
   npm run preview  # vista previa del build
   \`\`\`

Para producción define además \`ADMIN_SESSION_SECRET\` (firma la cookie de sesión del panel admin). Ver \`README.DOCKER.md\` para el despliegue con Docker.

---

## 🛡️ Licencia

Este proyecto está bajo la licencia MIT. Siéntete libre de usar el código para aprender o como base para tu propio portafolio.

---

### 📬 Contacto
**Javier Sebastián Morales Subaru**  
🔗 [LinkedIn](https://www.linkedin.com/in/subarudev0/)  
🌐 [Portfolio en Vivo](https://www.subarudev.com/)
