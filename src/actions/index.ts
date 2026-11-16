import { ActionError, defineAction, type ActionAPIContext } from 'astro:actions';
import { z } from 'astro/zod';
import type { Certificate, Project } from '@/types';
import { getCertificates, getPortfolioSettings, getProjects } from '@/lib/data-fetch';
import { endSession, hasValidSession, SessionConfigError, startSession } from '@/lib/session';
import { verifyAdminPassword } from '@/lib/admin/auth';
import { deleteBlob, uploadFile } from '@/lib/admin/blob';
import * as store from '@/lib/admin/store';

type MutationResult = { success: true } | { success: false; error: string };

function requireAdmin(context: ActionAPIContext): void {
  if (!hasValidSession(context.cookies)) {
    throw new ActionError({ code: 'UNAUTHORIZED', message: 'Admin session required.' });
  }
}

/** Runs an authorized mutation and maps failures to the `{ success, error }` shape the admin UI expects. */
async function mutate(context: ActionAPIContext, label: string, run: () => Promise<void>): Promise<MutationResult> {
  requireAdmin(context);
  try {
    await run();
    return { success: true };
  } catch (error) {
    console.error(`${label} error:`, error);
    return { success: false, error: String(error) };
  }
}

const category = z.enum(['frontend', 'backend', 'fullstack', 'research', 'other']);
const i18nMap = z.object({ en: z.string(), pt: z.string(), ja: z.string() }).partial();

const projectInput = z.object({
  id: z.string().min(1),
  title: z.string(),
  titleI18n: i18nMap.optional(),
  description: z.string(),
  descriptionI18n: i18nMap.optional(),
  category,
  secondaryCategory: category.nullable().optional(),
  technologies: z.array(z.string()),
  githubUrl: z.string().optional(),
  liveUrl: z.string().optional(),
  imageUrl: z.string().optional(),
  gallery: z.array(z.string()).optional(),
  featured: z.boolean().optional(),
  isStarred: z.boolean().optional(),
  isRealWorld: z.boolean().optional(),
  sortOrder: z.number().optional(),
  createdAt: z.string(),
});

const certificateInput = z.object({
  id: z.string().min(1),
  title: z.string(),
  titleI18n: i18nMap.optional(),
  description: z.string().optional(),
  descriptionI18n: i18nMap.optional(),
  date: z.string(),
  academy: z.string(),
  academyI18n: i18nMap.optional(),
  imageUrl: z.string().optional(),
  sortOrder: z.number().optional(),
});

const idInput = z.object({ id: z.string().min(1) });
const orderableType = z.enum(['projects', 'certificates']);

export const server = {
  // AUTHENTICATION

  login: defineAction({
    input: z.object({ password: z.string().min(1).max(200) }),
    handler: async ({ password }, context) => {
      if (!(await verifyAdminPassword(password))) return { success: false };
      try {
        startSession(context.cookies);
      } catch (error) {
        if (error instanceof SessionConfigError) {
          throw new ActionError({ code: 'INTERNAL_SERVER_ERROR', message: error.message });
        }
        throw error;
      }
      return { success: true };
    },
  }),

  logout: defineAction({
    handler: async (_input, context) => {
      endSession(context.cookies);
      return { success: true };
    },
  }),

  session: defineAction({
    handler: async (_input, context) => ({ authenticated: hasValidSession(context.cookies) }),
  }),

  // ADMIN DATA (replaces `router.refresh()`: the island re-reads after each mutation)

  getAdminData: defineAction({
    handler: async (_input, context) => {
      requireAdmin(context);
      const [projects, certificates, settings] = await Promise.all([
        getProjects(),
        getCertificates(),
        getPortfolioSettings(),
      ]);
      return { projects, certificates, settings };
    },
  }),

  // FILES (images and the CV PDF)

  uploadFile: defineAction({
    accept: 'form',
    input: z.object({ file: z.instanceof(File) }),
    handler: async ({ file }, context) => {
      requireAdmin(context);
      try {
        return await uploadFile(file);
      } catch (error) {
        console.error('Upload error:', error);
        return { success: false as const, error: String(error) };
      }
    },
  }),

  deleteImage: defineAction({
    input: z.object({ url: z.string() }),
    handler: ({ url }, context) => mutate(context, 'Delete image', () => deleteBlob(url)),
  }),

  // PROJECTS

  addProject: defineAction({
    input: projectInput,
    handler: (project, context) => mutate(context, 'Add project', () => store.addProject(project as Project)),
  }),

  updateProject: defineAction({
    input: projectInput,
    handler: (project, context) => mutate(context, 'Update project', () => store.updateProject(project as Project)),
  }),

  deleteProject: defineAction({
    input: idInput,
    handler: ({ id }, context) => mutate(context, 'Delete project', () => store.deleteProject(id)),
  }),

  // CERTIFICATES

  addCertificate: defineAction({
    input: certificateInput,
    handler: (certificate, context) =>
      mutate(context, 'Add certificate', () => store.addCertificate(certificate as Certificate)),
  }),

  updateCertificate: defineAction({
    input: certificateInput,
    handler: (certificate, context) =>
      mutate(context, 'Update certificate', () => store.updateCertificate(certificate as Certificate)),
  }),

  deleteCertificate: defineAction({
    input: idInput,
    handler: ({ id }, context) => mutate(context, 'Delete certificate', () => store.deleteCertificate(id)),
  }),

  // SETTINGS AND ORDER

  updateSettings: defineAction({
    input: z.object({ settings: z.record(z.string(), z.string()) }),
    handler: ({ settings }, context) => mutate(context, 'Update settings', () => store.updateSettings(settings)),
  }),

  saveOrder: defineAction({
    input: z.object({ type: orderableType, orderedIds: z.array(z.string()) }),
    handler: ({ type, orderedIds }, context) => mutate(context, 'Save order', () => store.saveOrder(type, orderedIds)),
  }),

  reorder: defineAction({
    input: z.object({ type: orderableType, id: z.string().min(1), direction: z.enum(['up', 'down']) }),
    handler: async ({ type, id, direction }, context): Promise<MutationResult> => {
      requireAdmin(context);
      try {
        const found = await store.reorder(type, id, direction);
        return found ? { success: true } : { success: false, error: 'Item no encontrado' };
      } catch (error) {
        console.error('Reorder error:', error);
        return { success: false, error: String(error) };
      }
    },
  }),

  // Creates the tables if they do not exist (admin "Inicializar DB" button).
  runMigration: defineAction({
    handler: async (_input, context) => {
      requireAdmin(context);
      const { initDatabase } = await import('@/lib/init-db');
      await initDatabase();
      return { success: true };
    },
  }),
};
