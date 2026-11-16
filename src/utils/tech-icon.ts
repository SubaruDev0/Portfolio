import type { Dictionary } from '@/i18n/dictionaries';

/**
 * Tech badge resolution shared by the public Astro component and the admin
 * React component: display name, icon slug and icon URL for a technology.
 * A technology is stored as `Name` or `Name:simpleIconsSlug`.
 */
/** Common technology names mapped to Simple Icons slugs. */
const techMap: Record<string, string> = {
  'React': 'react',
  'Next.js': 'nextdotjs',
  'Nextjs': 'nextdotjs',
  'Tailwind': 'tailwindcss',
  'TailwindCSS': 'tailwindcss',
  'Node.js': 'nodedotjs',
  'Nodejs': 'nodedotjs',
  'Typescript': 'typescript',
  'Javascript': 'javascript',
  'Python': 'python',
  'Django': 'django',
  'PostgreSQL': 'postgresql',
  'Postgres': 'postgresql',
  'C': 'c',
  'Bioinformatics': 'bioconda',
  'Docker': 'docker',
  'GitHub': 'github',
  'Vercel': 'vercel',
  'Recharts': 'recharts',
  'D3.js': 'd3dotjs',
  'HPC': 'nvidianvlink',
  'GDB': 'gnubash',
  'Valgrind': 'linux',
  'Biopython': 'python',
  'C++': 'cplusplus',
  'C#': 'csharp',
  'Java': 'oracle',
  'Spring': 'spring',
  'MySQL': 'mysql',
  'MongoDB': 'mongodb',
  'Redis': 'redis',
  'AWS': 'amazonaws',
  'Google Cloud': 'googlecloud',
  'Azure': 'microsoftazure',
  'Figma': 'figma',
  'Adobe UI': 'adobe',
  'Udemy': 'udemy',
  'Coursera': 'coursera',
  'LinkedIn': 'linkedin',
  'USS': 'uss',
  'USS Concepción': 'uss',
  'Universidad San Sebastián': 'uss',
  'Videojuego': 'gamepad',
  'Videojuegos': 'gamepad',
  'Game Dev': 'unity',
  'frontend': 'react',
  'backend': 'nodedotjs',
  'fullstack': 'nextdotjs',
  'research': 'googlescholar',
  'other': 'codeforces',
  'API': 'postman',
  'REST API': 'postman',
  'GraphQL': 'graphql',
  'Microservicios': 'kubernetes',
  'Producción': 'briefcase',
  'Claude': 'anthropic',
  'Godot Engine': 'godotengine',
  'Moodle': 'moodle',
  'OpenStreetMap': 'openstreetmap',
  'Pandas': 'pandas',
  'Streamlit': 'streamlit',
  'Análisis de Virus': 'cyberdefenders',
  'Ingeniería Inversa': 'rotaryinternational',
  'Algoritmos': 'codeforces',
  'Seguridad': 'fsecure',
  'Virus': 'bitdefender',
  'Reverse Engineering': 'metasploit',
};

const SPECIAL_ICONS = {
  java: 'https://raw.githubusercontent.com/devicons/devicon/master/icons/java/java-original.svg',
  unity: 'https://raw.githubusercontent.com/devicons/devicon/master/icons/unity/unity-original.svg',
  uss: '/logos/Logo_Universidad_san_sebastian.png',
} as const;

function cleanForSlug(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // strip accents
    .replace(/[^a-z0-9]/g, '') // keep alphanumerics only
    .replace(/^nextjs$/, 'nextdotjs')
    .replace(/^nodejs$/, 'nodedotjs')
    .replace(/^d3$/, 'd3dotjs');
}

function getSlugFromName(name: string): string | null {
  const lowerName = name.toLowerCase();
  for (const [key, value] of Object.entries(techMap)) {
    if (key.toLowerCase() === lowerName) return value;
  }
  return null;
}

export type TechIconKind = 'production' | 'featured' | 'simple-icon' | 'colored' | 'local';

export interface ResolvedTech {
  displayName: string;
  /** Label to render; the master filters are localized. */
  visibleName: string;
  slug: string;
  kind: TechIconKind;
  /**
   * Icon URL for dark mode (`simple-icon` URLs end in `/white`).
   * Empty for the `production` / `featured` master filters, which use inline icons.
   */
  iconUrl: string;
}

/** Splits `Name:slug` into its display name (the last colon separates the slug). */
export function getTechDisplayName(rawName: string): string {
  if (!rawName.includes(':')) return rawName;
  return rawName.substring(0, rawName.lastIndexOf(':')).trim();
}

export function resolveTech(rawName: string, filters: Dictionary['filters']): ResolvedTech {
  let displayName = rawName;
  let customSlug = '';

  if (rawName.includes(':')) {
    const lastColonIndex = rawName.lastIndexOf(':');
    displayName = rawName.substring(0, lastColonIndex).trim();
    customSlug = rawName.substring(lastColonIndex + 1).trim();
  }

  const normalizedName = displayName.charAt(0).toUpperCase() + displayName.slice(1).toLowerCase();
  const lower = displayName.trim().toLowerCase();
  const isProduction = lower === 'producción' || lower === 'producao' || lower === 'production' || lower === '本番運用';
  const isFeatured = lower === 'destacados' || lower === 'featured' || lower === 'destaques' || lower === '注目';

  // Priority: 1) manual slug from the admin, 2) techMap special cases, 3) slug derived from the name.
  const slug = customSlug || getSlugFromName(displayName) || getSlugFromName(normalizedName) || cleanForSlug(displayName);

  let kind: TechIconKind = 'simple-icon';
  let iconUrl = `https://cdn.simpleicons.org/${slug}/white`;

  if (lower === 'java') {
    kind = 'colored';
    iconUrl = SPECIAL_ICONS.java;
  } else if (lower === 'videojuego' || lower === 'videojuegos') {
    kind = 'colored';
    iconUrl = SPECIAL_ICONS.unity;
  } else if (isProduction) {
    kind = 'production';
    iconUrl = '';
  } else if (isFeatured) {
    kind = 'featured';
    iconUrl = '';
  } else if (slug === 'uss') {
    kind = 'local';
    iconUrl = SPECIAL_ICONS.uss;
  }

  return {
    displayName,
    visibleName: isProduction ? filters.production : isFeatured ? filters.featured : displayName,
    slug,
    kind,
    iconUrl,
  };
}
