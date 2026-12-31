import type { Locale } from '@/types';

/** One hand-written string per language. There is no automatic translation. */
export type Text = Record<Locale, string>;

export type ProjectType = 'fullstack' | 'backend' | 'research' | 'other';

export interface SiteProject {
  slug: string;
  name: string;
  type: ProjectType;
  /** What it is, in one line. */
  tagline: Text;
  /** Who the work was for or with. */
  context?: Text;
  intro: Text;
  features?: Record<Locale, string[]>;
  /** What Javier did, only when it is documented. */
  role?: Text;
  outcome?: Text;
  stack: string[];
  live?: string;
  code?: string;
  /** Shown under the images, for example when data was hidden. */
  imageNote?: Text;
}

const OWL: Text = { es: 'OWL Chile S.A.', en: 'OWL Chile S.A.' };
const HELLO_WORLD: Text = { es: 'Hello World SpA', en: 'Hello World SpA' };
const FREELANCE: Text = { es: 'Trabajo independiente', en: 'Freelance work' };

/** The order here is the order on the page. */
export const projects: SiteProject[] = [
  {
    slug: 'enap',
    name: 'ENAP',
    type: 'fullstack',
    tagline: { es: 'Gestión de flota con GPS en tiempo real', en: 'Fleet management with real-time GPS' },
    context: OWL,
    intro: {
      es: 'Sistema de gestión de flotas que reúne el seguimiento de los vehículos, las alertas y las autorizaciones de viaje en una sola plataforma.',
      en: 'A fleet management system that brings vehicle tracking, alerts and trip authorizations together in one platform.',
    },
    features: {
      es: [
        'Paneles, alertas, geocercas y monitoreo de fatiga',
        'Autorizaciones de viaje y reportes',
        'Integraciones con API externas: hoja de ruta, eventos de fatiga y viajes por SOAP',
        'Inicio de sesión con verificación en dos pasos',
      ],
      en: [
        'Dashboards, alerts, geofences and fatigue monitoring',
        'Trip authorizations and reports',
        'External API integrations: route sheets, fatigue events and trips over SOAP',
        'Two-step verification at sign-in',
      ],
    },
    stack: ['Laravel', 'Vue.js', 'PostgreSQL', 'Redis', 'Leaflet'],
  },
  {
    slug: 'codelco',
    name: 'Codelco',
    type: 'fullstack',
    tagline: { es: 'Gestión de flotas y seguridad vial', en: 'Fleet management and road safety' },
    context: OWL,
    intro: {
      es: 'Plataforma web para gestionar las flotas de la operación de Codelco y analizar la conducción a partir de los datos de GPS.',
      en: 'A web platform to manage the fleets in Codelco’s operation and analyze driving from GPS data.',
    },
    features: {
      es: [
        'Monitoreo GPS en tiempo real y alertas',
        'Análisis de excesos de velocidad e infracciones de conductores y vehículos',
        'Rutas, reportes e indicadores',
      ],
      en: [
        'Real-time GPS monitoring and alerts',
        'Analysis of speeding and of driver and vehicle violations',
        'Routes, reports and indicators',
      ],
    },
    role: {
      es: 'Desarrollé y mantuve módulos de análisis e indicadores.',
      en: 'I developed and maintained the analysis and indicator modules.',
    },
    stack: ['Laravel', 'Vue.js', 'PostgreSQL', 'Docker'],
  },
  {
    slug: 'caserones',
    name: 'Caserones',
    type: 'fullstack',
    tagline: { es: 'Flotas y alertas para una operación minera', en: 'Fleets and alerts for a mining operation' },
    context: OWL,
    intro: {
      es: 'Plataforma de gestión de flotas con GPS para la operación minera de Caserones: planificación, monitoreo y reportería de rutas industriales.',
      en: 'A GPS fleet management platform for the Caserones mining operation: planning, monitoring and reporting on industrial routes.',
    },
    features: {
      es: ['Gestión de rutas y alertas', 'Mapas con Leaflet y consultas SQL optimizadas', 'Exportación a Excel y despliegue con Docker'],
      en: ['Route and alert management', 'Leaflet maps and optimized SQL queries', 'Excel export and deployment with Docker'],
    },
    role: {
      es: 'Participé en el desarrollo y la optimización de los módulos de planificación, monitoreo y reportería.',
      en: 'I took part in developing and optimizing the planning, monitoring and reporting modules.',
    },
    stack: ['Laravel', 'Vue.js', 'PostgreSQL', 'Docker'],
  },
  {
    slug: 'buscauss',
    name: 'BuscaUSS',
    type: 'fullstack',
    tagline: { es: 'Búsqueda de egresados en cargos de liderazgo', en: 'Finding alumni in leadership roles' },
    context: { es: 'Universidad San Sebastián', en: 'Universidad San Sebastián' },
    intro: {
      es: 'Plataforma desarrollada como proveedor oficial de la Universidad San Sebastián para ubicar en LinkedIn a sus egresados en cargos de liderazgo.',
      en: 'A platform built as an official supplier of Universidad San Sebastián to locate, on LinkedIn, its alumni in leadership roles.',
    },
    features: {
      es: [
        'Cruce con la base institucional y guardado sin duplicados',
        'Exportación a Excel',
        'Roles de usuario, plantilla de correo de contacto y modo demo',
        'Manual de uso público',
      ],
      en: [
        'Matching against the university’s records, saved without duplicates',
        'Excel export',
        'User roles, a contact email template and a demo mode',
        'Public user manual',
      ],
    },
    stack: ['Nuxt', 'Vue.js', 'TypeScript', 'PostgreSQL'],
    live: 'https://buscauss.cloud/manual',
    imageNote: { es: 'Los datos de las personas están difuminados.', en: 'Personal data is blurred.' },
  },
  {
    slug: 'nimbo-studio',
    name: 'Nimbo Studio',
    type: 'fullstack',
    tagline: { es: 'Reservas y gestión para estudios de tatuaje', en: 'Booking and management for tattoo studios' },
    context: FREELANCE,
    intro: {
      es: 'Plataforma SaaS para estudios de tatuaje, piercing y arte corporal. El cliente reserva en línea y el estudio administra su agenda, sus servicios y su portafolio.',
      en: 'A SaaS platform for tattoo, piercing and body art studios. Clients book online while the studio runs its schedule, services and portfolio.',
    },
    features: {
      es: [
        'Reserva en cuatro pasos: artista, servicio, fecha y confirmación',
        'Calendario que bloquea horarios ocupados y días no laborables',
        'Precios por rango de fechas y cupones con vigencia y límite de usos',
        'Validación de abonos con comprobante y correos automáticos',
        'Marca y tema configurables por cliente',
      ],
      en: [
        'Four-step booking: artist, service, date and confirmation',
        'A calendar that blocks taken slots and non-working days',
        'Date-range pricing and coupons with expiry and usage limits',
        'Deposit validation with proof of payment and automatic emails',
        'Branding and theme configurable per client',
      ],
    },
    stack: ['Python', 'Django', 'PostgreSQL', 'Tailwind CSS', 'Brevo', 'Cloudinary'],
    live: 'https://nimbostudio.cl/',
  },
  {
    slug: 'animales-perdidos',
    name: 'AnimalesPerdidos.cl',
    type: 'fullstack',
    tagline: { es: 'Mascotas perdidas en los incendios de 2026', en: 'Pets lost in the 2026 wildfires' },
    context: { es: 'Proyecto solidario', en: 'Volunteer project' },
    intro: {
      es: 'Plataforma creada durante los incendios forestales de 2026 en Biobío y Ñuble para conectar a quienes perdieron a su mascota con quienes la encontraron.',
      en: 'A platform created during the 2026 wildfires in Biobío and Ñuble, Chile, to connect people who lost a pet with those who found it.',
    },
    features: {
      es: [
        'Mapa de reportes con marcadores y agrupación',
        'Reporte de mascotas con fotos y ubicación',
        'Filtros por especie, raza, color, tamaño, lugar y fecha',
        'Panel de moderación para aprobar o rechazar reportes',
      ],
      en: [
        'Map of reports with markers and clustering',
        'Pet reports with photos and location',
        'Filters by species, breed, color, size, place and date',
        'Moderation panel to approve or reject reports',
      ],
    },
    role: { es: 'Lideré el desarrollo técnico.', en: 'I led the technical development.' },
    outcome: {
      es: 'Más de 100 mascotas reencontradas y cobertura en medios nacionales de televisión y prensa.',
      en: 'More than 100 pets reunited with their families, and coverage in national television and press.',
    },
    stack: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Supabase', 'Leaflet'],
    live: 'https://animalesperdidos.cl/',
  },
  {
    slug: 'pleyades-tech',
    name: 'Pléyades Tech',
    type: 'other',
    tagline: { es: 'El sitio de mi empresa de software', en: 'The website of my software company' },
    context: { es: 'Empresa propia', en: 'My own company' },
    intro: {
      es: 'Sitio de Pléyades Tech, mi empresa de desarrollo de software a medida. Cada gesto de scroll avanza una escena, con animaciones hechas sin librerías.',
      en: 'The website of Pléyades Tech, my custom software company. Each scroll gesture moves one scene forward, with animations built without libraries.',
    },
    features: {
      es: [
        'Sitio estático, sin servidor ni base de datos',
        'Animaciones con la API nativa del navegador, solo con transform y opacity',
        'Modo rendimiento y soporte para movimiento reducido',
        'Español e inglés sin recargar la página',
      ],
      en: [
        'Static site, with no server or database',
        'Animations on the browser’s native API, using only transform and opacity',
        'Performance mode and reduced-motion support',
        'Spanish and English without reloading the page',
      ],
    },
    stack: ['Nuxt', 'Vue.js', 'TypeScript', 'Web Animations', 'Cloudflare Pages'],
    live: 'https://pleyades.tech/',
  },
  {
    slug: 'flotago',
    name: 'FlotaGo',
    type: 'fullstack',
    tagline: { es: 'Producto base de gestión de flotas', en: 'Core fleet management product' },
    context: OWL,
    intro: {
      es: 'Producto base de gestión de flotas, replicado hacia las plataformas de clientes.',
      en: 'The core fleet management product, replicated into client platforms.',
    },
    features: {
      es: ['GPS, ADAS, monitoreo de fatiga, geocercas y peajes', 'Chatbot e integración con Apolo para conectar dispositivos'],
      en: ['GPS, ADAS, fatigue monitoring, geofences and tolls', 'Chatbot and Apolo integration to connect devices'],
    },
    role: {
      es: 'Participé en su desarrollo y en la replicación hacia las plataformas de clientes.',
      en: 'I took part in its development and in replicating it into client platforms.',
    },
    stack: ['Laravel', 'Vue.js', 'PostgreSQL', 'Redis', 'Docker'],
  },
  {
    slug: 'copec-gti',
    name: 'Copec GTI',
    type: 'fullstack',
    tagline: { es: 'Transporte de combustibles y lubricantes', en: 'Fuel and lubricant transport' },
    context: OWL,
    intro: {
      es: 'Plataforma extensa para gestionar el transporte de combustibles y lubricantes.',
      en: 'A large platform to manage the transport of fuels and lubricants.',
    },
    features: {
      es: [
        'Monitoreo y alarmas por exceso de velocidad, detenciones y geocercas',
        'Acreditación de conductores y vehículos, listas de verificación y libro de recargos',
        'Reportes y manejo de grandes volúmenes de eventos GPS',
      ],
      en: [
        'Monitoring and alarms for speeding, stops and geofences',
        'Driver and vehicle accreditation, checklists and surcharge book',
        'Reports and handling of large volumes of GPS events',
      ],
    },
    stack: ['Laravel', 'PHP', 'PostgreSQL'],
  },
  {
    slug: 'pymemad',
    name: 'PymeMad',
    type: 'fullstack',
    tagline: { es: 'Gestión gremial y pagos del sector maderero', en: 'Guild management and payments for the timber sector' },
    context: HELLO_WORLD,
    intro: {
      es: 'Plataforma para la gestión de asociaciones gremiales del sector maderero.',
      en: 'A management platform for guild associations in the timber sector.',
    },
    role: {
      es: 'Integré Transbank Webpay Plus, desarrollé el panel de socios, los comprobantes en PDF con aviso por correo y el aislamiento de datos por región.',
      en: 'I integrated Transbank Webpay Plus and built the member dashboard, PDF receipts with email notices, and per-region data isolation.',
    },
    stack: ['Django', 'Celery', 'Redis', 'PostgreSQL', 'Docker'],
    live: 'https://w3.pymemad.cl/es/',
  },
  {
    slug: 'hector-arias-academy',
    name: 'Hector Arias Academy',
    type: 'fullstack',
    tagline: { es: 'Tienda en línea para una academia', en: 'Online store for an academy' },
    intro: {
      es: 'Plataforma de comercio electrónico para una academia educativa.',
      en: 'An e-commerce platform for an educational academy.',
    },
    role: {
      es: 'Desarrollé la analítica de ventas con exportación a Excel, PDF y CSV, la gestión de pedidos con facturas y correos automáticos, y la creación de órdenes desde el panel.',
      en: 'I built the sales analytics with Excel, PDF and CSV export, order management with invoices and automatic emails, and order creation from the admin panel.',
    },
    stack: ['Django', 'Celery', 'Redis', 'PostgreSQL', 'Bootstrap', 'Docker'],
  },
  {
    slug: 'monitoreo-ssr',
    name: 'Monitoreo SSR',
    type: 'backend',
    tagline: { es: 'API para servicios sanitarios rurales', en: 'API for rural water services' },
    context: { es: 'Universidad San Sebastián, para el MOP', en: 'Universidad San Sebastián, for Chile’s Ministry of Public Works' },
    intro: {
      es: 'API REST para monitorear los Servicios Sanitarios Rurales de la Región del Biobío, desarrollada para el Ministerio de Obras Públicas.',
      en: 'A REST API to monitor rural water services in the Biobío Region, built for Chile’s Ministry of Public Works.',
    },
    features: {
      es: ['Autenticación JWT', 'Monitoreo de infraestructura y alertas automáticas', 'Gestión documental y comunicación con los operadores'],
      en: ['JWT authentication', 'Infrastructure monitoring and automatic alerts', 'Document management and communication with operators'],
    },
    stack: ['Python', 'Django', 'PostgreSQL', 'Docker', 'IoT'],
    live: 'https://ssr-api-432g.onrender.com/',
    code: 'https://github.com/SubaruDev0/Monitoreo-Ssr-Biobio',
  },
  {
    slug: 'unihorario',
    name: 'UniHorario',
    type: 'fullstack',
    tagline: { es: 'Optimizador de horarios académicos', en: 'Academic schedule optimizer' },
    intro: {
      es: 'Herramienta web y de escritorio que genera combinaciones de horario según las preferencias de cada estudiante.',
      en: 'A web and desktop tool that generates schedule combinations from each student’s preferences.',
    },
    features: {
      es: ['Lectura de los datos copiados del portal', 'Asociación automática de cátedras y laboratorios', 'Filtros por ventanas, horarios y sábados'],
      en: ['Reads data pasted from the university portal', 'Automatic pairing of lectures and labs', 'Filters by gaps, hours and Saturdays'],
    },
    stack: ['Python', 'Streamlit', 'PostgreSQL'],
    live: 'https://uni-horario-uss.streamlit.app/',
  },
  {
    slug: 'mi-promedio-uss',
    name: 'MiPromedioUSS',
    type: 'fullstack',
    tagline: { es: 'Ramos, notas y promedios', en: 'Courses, grades and averages' },
    intro: {
      es: 'Aplicación web para que estudiantes gestionen sus ramos, calculen promedios y guarden su historial por año y semestre.',
      en: 'A web app for students to manage courses, calculate averages and keep their history by year and semester.',
    },
    stack: ['Python', 'Django', 'JavaScript'],
    code: 'https://github.com/SubaruDev0/MiPromedioUSS',
  },
  {
    slug: 'traductor-moodle',
    name: 'Traductor para Moodle',
    type: 'backend',
    tagline: { es: 'Traducción automática de cursos', en: 'Automatic course translation' },
    intro: {
      es: 'Script que localiza y traduce cursos, actividades y cuestionarios de una plataforma Moodle en producción usando la API de Claude.',
      en: 'A script that finds and translates courses, activities and quizzes on a production Moodle platform using the Claude API.',
    },
    stack: ['Python', 'PostgreSQL', 'Claude API', 'Moodle'],
    code: 'https://github.com/SubaruDev0/Traductor-Moodle-Claude',
  },
  {
    slug: 'ruta-logistica',
    name: 'Optimizador de rutas',
    type: 'backend',
    tagline: { es: 'Planificación de rutas de reparto', en: 'Delivery route planning' },
    intro: {
      es: 'Script que convierte direcciones en coordenadas, calcula una ruta eficiente y exporta el resultado a Excel.',
      en: 'A script that turns addresses into coordinates, calculates an efficient route and exports the result to Excel.',
    },
    stack: ['Python', 'Pandas', 'OpenStreetMap'],
    code: 'https://github.com/SubaruDev0/Encontrar-ruta-Optima-Google-Maps',
  },
  {
    slug: 'kavosh',
    name: 'Kavosh',
    type: 'research',
    tagline: { es: 'Documentación de un algoritmo de grafos', en: 'Documenting a graph algorithm' },
    intro: {
      es: 'Ingeniería inversa de más de 1.500 líneas de C++ para documentar el algoritmo Kavosh: enumeración de subgrafos, isomorfismo y cálculo estadístico.',
      en: 'Reverse engineering of more than 1,500 lines of C++ to document the Kavosh algorithm: subgraph enumeration, isomorphism and statistics.',
    },
    stack: ['C++', 'nauty', 'Makefile'],
    code: 'https://github.com/SubaruDev0/Kavosh',
  },
  {
    slug: 'raspberry-network-metrics',
    name: 'Raspberry Network Metrics',
    type: 'research',
    tagline: { es: 'TCP y UDP, medidos y comparados', en: 'TCP and UDP, measured and compared' },
    intro: {
      es: 'Sistema que captura latencia, throughput y jitter entre dos dispositivos en red para comparar TCP y UDP.',
      en: 'A system that captures latency, throughput and jitter between two networked devices to compare TCP and UDP.',
    },
    stack: ['Python', 'Pandas', 'Linux', 'Raspberry Pi'],
    code: 'https://github.com/SubaruDev0/raspberry-network-metrics',
  },
  {
    slug: 'sistema-de-ventas',
    name: 'Sistema de ventas',
    type: 'fullstack',
    tagline: { es: 'Punto de venta de escritorio', en: 'Desktop point of sale' },
    intro: {
      es: 'Aplicación de escritorio para gestionar productos, clientes y ventas, con arquitectura MVC.',
      en: 'A desktop application to manage products, customers and sales, with an MVC architecture.',
    },
    stack: ['Java', 'MySQL'],
    code: 'https://github.com/SubaruDev0/sistema_de_ventas_java_y_mysql',
  },
  {
    slug: 'mongoose-feast',
    name: 'Mongoose Feast',
    type: 'other',
    tagline: { es: 'Juego 2D para Android', en: '2D game for Android' },
    intro: {
      es: 'Controlas a una mangosta que come escarabajos y atrapa luciérnagas para ganar tiempo mientras esquiva a un sapo venenoso.',
      en: 'You control a mongoose that eats beetles and catches fireflies to gain time while dodging a poisonous toad.',
    },
    stack: ['Godot'],
    live: 'https://subarudev.itch.io/mongoose-feast',
    code: 'https://github.com/SubaruDev0/MoogooseFeast_Game_Godot',
  },
  {
    slug: 'portfolio',
    name: 'SubaruDev',
    type: 'other',
    tagline: { es: 'Este portafolio', en: 'This portfolio' },
    intro: {
      es: 'El sitio que estás viendo: páginas estáticas, casi sin JavaScript, con los textos escritos a mano en español e inglés.',
      en: 'The site you are looking at: static pages with almost no JavaScript and copy written by hand in Spanish and English.',
    },
    stack: ['Astro', 'TypeScript', 'CSS'],
    code: 'https://github.com/SubaruDev0/Portfolio',
  },
];

/** Technologies shared by at least two projects, most used first. */
export const sharedTech = [...projects.flatMap((project) => project.stack).reduce((count, tech) => count.set(tech, (count.get(tech) ?? 0) + 1), new Map<string, number>())]
  .filter(([, count]) => count > 1)
  .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  .map(([tech]) => tech);

const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/projects/*/*.jpg', { eager: true });

/** Images of a project in order: `src/assets/projects/<slug>/1.jpg`, `2.jpg`... */
export function projectImages(slug: string): ImageMetadata[] {
  return Object.keys(files)
    .filter((path) => path.startsWith(`/src/assets/projects/${slug}/`))
    .sort()
    .map((path) => files[path]!.default);
}
