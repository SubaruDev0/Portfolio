import type { Locale } from '@/types';
import type { ProjectType, Text } from './projects';

export const CONTACT = {
  // Reversed base64 of the mailto: and wa.me links, so bots cannot read them. The page decodes them on click.
  email: '==QbvNmLslWYtdGQ2VGZuATdyFmY1NnOvRHbpFWb',
  whatsapp: '==AN0ATM3kDN1kjN18SZt5SY39yL6MHc0RHa',
  linkedin: 'https://www.linkedin.com/in/subarudev0/',
  github: 'https://github.com/SubaruDev0',
};

/** Localized URL segment of the project pages. */
export const SECTION: Text = { es: 'proyectos', en: 'projects' };

export const projectUrl = (lang: Locale, slug: string) => `/${lang}/${SECTION[lang]}/${slug}`;

const es = {
  title: 'Javier Morales Subaru | Desarrollador full-stack',
  description: 'Portafolio de Javier Morales Subaru, desarrollador full-stack en Chile: proyectos, experiencia y contacto.',
  skip: 'Saltar al contenido',
  nav: { projects: 'Proyectos', experience: 'Experiencia', contact: 'Contacto' },
  otherLanguage: { short: 'EN', label: 'View in English' },
  theme: 'Cambiar entre tema claro y oscuro',
  hero: {
    role: 'Desarrollador full-stack',
    text: 'Desarrollo plataformas web completas, desde la base de datos hasta la interfaz: gestión de flotas, reservas, pagos y API.',
    cta: 'Ver proyectos',
    contact: 'Escribirme',
  },
  projects: {
    title: 'Proyectos',
    all: 'Todos',
    byType: 'Filtrar por tipo',
    byTech: 'Filtrar por tecnología',
    one: 'proyecto',
    many: 'proyectos',
    empty: 'Ningún proyecto combina esos filtros.',
    clear: 'Quitar filtros',
  },
  types: { fullstack: 'Full-stack', backend: 'Backend', research: 'Investigación', other: 'Web y otros' } as Record<ProjectType, string>,
  experience: { title: 'Experiencia', education: 'Formación', certificates: 'Certificaciones' },
  contact: {
    sendEmail: 'Enviar correo',
    openChat: 'Abrir chat',
    title: '¿Buscas sumar talento a tu equipo?',
    text: 'Conversemos sobre cómo puedo integrarme y contribuir en los próximos desafíos.',
    email: 'Correo',
  },
  project: {
    back: 'Todos los proyectos',
    context: 'Contexto',
    type: 'Tipo',
    stack: 'Tecnologías',
    features: 'Qué incluye',
    role: 'Qué hice',
    outcome: 'Resultado',
    live: 'Visitar el sitio',
    code: 'Ver el código',
    next: 'Siguiente proyecto',
    image: 'Captura de',
  },
  notFound: { title: 'Página no encontrada', text: 'La dirección no existe o cambió.', back: 'Volver al inicio' },
};

const en: typeof es = {
  title: 'Javier Morales Subaru | Full-stack developer',
  description: 'Portfolio of Javier Morales Subaru, a full-stack developer in Chile: projects, experience and contact.',
  skip: 'Skip to content',
  nav: { projects: 'Projects', experience: 'Experience', contact: 'Contact' },
  otherLanguage: { short: 'ES', label: 'Ver en español' },
  theme: 'Switch between light and dark theme',
  hero: {
    role: 'Full-stack developer',
    text: 'I build complete web platforms, from the database to the interface: fleet management, bookings, payments and APIs.',
    cta: 'See projects',
    contact: 'Get in touch',
  },
  projects: {
    title: 'Projects',
    all: 'All',
    byType: 'Filter by type',
    byTech: 'Filter by technology',
    one: 'project',
    many: 'projects',
    empty: 'No project matches those filters.',
    clear: 'Clear filters',
  },
  types: { fullstack: 'Full-stack', backend: 'Backend', research: 'Research', other: 'Web and other' },
  experience: { title: 'Experience', education: 'Education', certificates: 'Certifications' },
  contact: {
    sendEmail: 'Send email',
    openChat: 'Open chat',
    title: 'Looking to add talent to your team?',
    text: 'Let’s talk about how I can join and contribute to what comes next.',
    email: 'Email',
  },
  project: {
    back: 'All projects',
    context: 'Context',
    type: 'Type',
    stack: 'Technologies',
    features: 'What it includes',
    role: 'What I did',
    outcome: 'Outcome',
    live: 'Visit the site',
    code: 'View the code',
    next: 'Next project',
    image: 'Screenshot of',
  },
  notFound: { title: 'Page not found', text: 'This address does not exist or has changed.', back: 'Back to home' },
};

export const ui: Record<Locale, typeof es> = { es, en };

export const jobs: { company: string; period: Text; role: Text; text: Text }[] = [
  {
    company: 'OWL Chile S.A.',
    period: { es: 'Feb. 2026 – hoy', en: 'Feb 2026 – present' },
    role: { es: 'Desarrollador full-stack', en: 'Software engineer, full-stack' },
    text: {
      es: 'Plataformas de logística y gestión de flotas con Laravel y Vue.js para empresas de energía y minería.',
      en: 'Logistics and fleet management platforms with Laravel and Vue.js for energy and mining companies.',
    },
  },
  {
    company: 'Hello World SpA',
    period: { es: 'Sept. 2025 – feb. 2026', en: 'Sep 2025 – Feb 2026' },
    role: { es: 'Desarrollador full-stack', en: 'Full-stack developer' },
    text: {
      es: 'Plataformas con Django para los sectores acuícola y forestal; paneles y optimización con Redis y Celery.',
      en: 'Django platforms for the aquaculture and forestry sectors; dashboards and optimization with Redis and Celery.',
    },
  },
  {
    company: 'Universidad San Sebastián',
    period: { es: 'Ene. 2025 – ene. 2026', en: 'Jan 2025 – Jan 2026' },
    role: { es: 'Asistente de investigación en bioinformática', en: 'Bioinformatics research assistant' },
    text: {
      es: 'Algoritmos para búsquedas masivas en redes biológicas y una plataforma para el Ministerio de Obras Públicas.',
      en: 'Algorithms for large-scale searches in biological networks, and a platform for the Ministry of Public Works.',
    },
  },
  {
    company: 'Freelance',
    period: { es: 'Ene. 2024 – ene. 2026', en: 'Jan 2024 – Jan 2026' },
    role: { es: 'Desarrollador full-stack', en: 'Full-stack developer' },
    text: {
      es: 'Soluciones completas para empresas: SaaS, comercio electrónico y sistemas de gestión.',
      en: 'End-to-end solutions for businesses: SaaS, e-commerce and management systems.',
    },
  },
];

export const education = {
  title: { es: 'Ingeniería Civil Informática', en: 'Computer engineering degree' } as Text,
  text: {
    es: 'Universidad San Sebastián, Concepción. 2023 – 2027 (egreso proyectado).',
    en: 'Universidad San Sebastián, Concepción, Chile. 2023 – 2027 (expected).',
  } as Text,
};

export const certificates: { title: Text; issuer: string }[] = [
  { title: { es: 'Cisco DevNet Associate', en: 'Cisco DevNet Associate' }, issuer: 'Cisco Networking Academy' },
  { title: { es: 'Git y GitHub', en: 'Git and GitHub' }, issuer: 'TodoCode' },
  { title: { es: 'HTML y CSS', en: 'HTML and CSS' }, issuer: 'Sololearn' },
  { title: { es: 'Gestión de proyectos tecnológicos', en: 'Technology project management' }, issuer: 'Corfo / Santander X' },
];
