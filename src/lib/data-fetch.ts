import { getSqlOrNull } from './db';
import type { Project, Certificate } from '@/types';

export async function getProjects(): Promise<Project[]> {
  const sql = getSqlOrNull();
  if (!sql) {
    console.log('DATABASE_URL not configured, returning empty projects array');
    return [];
  }
  
  try {
    const result = await sql`
      SELECT 
        id, 
        title, 
        title_i18n as "titleI18n",
        description, 
        description_i18n as "descriptionI18n",
        category, 
        secondary_category as "secondaryCategory",
        technologies, 
        github_url as "githubUrl", 
        live_url as "liveUrl", 
        image_url as "imageUrl", 
        gallery, 
        featured, 
        is_starred as "isStarred", 
        is_real_world as "isRealWorld", 
        sort_order as "sortOrder",
        created_at as "createdAt"
      FROM projects 
      ORDER BY sort_order ASC, created_at DESC
    `;
    return result as unknown as Project[];
  } catch (error: any) {
    if (error.message?.includes('relation "projects" does not exist')) {
      console.log('Table "projects" does not exist yet. Returning empty array.');
      return [];
    }
    
    // Si falta la columna sort_order o secondary_category, intentamos fallback
    if (error.message?.includes('column') && error.message?.includes('does not exist')) {
      console.log('Columna faltante, usando fallback...');
      try {
        const fallbackResult = await sql`
          SELECT 
            id, title, description, category, technologies, 
            github_url as "githubUrl", live_url as "liveUrl", 
            image_url as "imageUrl", gallery, featured, 
            is_starred as "isStarred", is_real_world as "isRealWorld", 
            sort_order as "sortOrder",
            created_at as "createdAt"
          FROM projects 
          ORDER BY sort_order ASC, created_at DESC
        `;
        return fallbackResult as unknown as Project[];
      } catch {
        const basicFallback = await sql`
          SELECT 
            id, title, description, category, technologies, 
            github_url as "githubUrl", live_url as "liveUrl", 
            image_url as "imageUrl", gallery, featured, 
            is_starred as "isStarred", is_real_world as "isRealWorld", 
            created_at as "createdAt"
          FROM projects 
          ORDER BY created_at DESC
        `;
        return basicFallback as unknown as Project[];
      }
    }
    
    throw error;
  }
}

export async function getCertificates(): Promise<Certificate[]> {
  const sql = getSqlOrNull();
  if (!sql) {
    console.log('DATABASE_URL not configured, returning empty certificates array');
    return [];
  }
  
  try {
    const result = await sql`
      SELECT 
        id, 
        title, 
        title_i18n as "titleI18n",
        description, 
        description_i18n as "descriptionI18n",
        date, 
        academy, 
        academy_i18n as "academyI18n",
        image_url as "imageUrl",
        sort_order as "sortOrder"
      FROM certificates 
      ORDER BY sort_order ASC, date DESC
    `;
    return result as unknown as Certificate[];
  } catch (error: any) {
    if (error.message?.includes('column') && error.message?.includes('does not exist')) {
      const fallbackResult = await sql`
        SELECT id, title, description, date, academy, image_url as "imageUrl"
        FROM certificates 
        ORDER BY date DESC
      `;
      return fallbackResult as unknown as Certificate[];
    }
    throw error;
  }
}

export async function getPortfolioSettings(): Promise<Record<string, string>> {
  const sql = getSqlOrNull();
  if (!sql) {
    console.log('DATABASE_URL not configured, returning empty settings');
    return {};
  }
  
  try {
    const result = await sql`SELECT key, value FROM portfolio_settings`;
    const settings: Record<string, string> = {};
    (result as any[]).forEach(row => {
      settings[row.key] = row.value;
    });
    return settings;
  } catch (error: any) {
    if (error.message?.includes('relation "portfolio_settings" does not exist')) {
      return {};
    }
    throw error;
  }
}
