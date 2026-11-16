import { actions } from 'astro:actions';
import type { Certificate, Project } from '@/types';

/**
 * Client-side facade over the Astro actions, keeping the call signatures the
 * admin panel used with the former server actions. Every call (except login,
 * logout and the session check) requires the admin session cookie; without it
 * the server answers 401 and the result is `{ success: false, error }`.
 */

type Result = { success: boolean; error?: string };
type ActionResponse<T> = { data?: T; error?: { message: string } };

function unwrap<T extends { success: boolean }>(response: ActionResponse<T>): T | { success: false; error: string } {
  if (response.error || !response.data) {
    return { success: false, error: response.error?.message ?? 'Unknown error' };
  }
  return response.data;
}

// AUTHENTICATION

export async function verifyAdminAction(password: string): Promise<Result> {
  return unwrap(await actions.login({ password }));
}

export async function logoutAction(): Promise<Result> {
  return unwrap(await actions.logout());
}

export interface AdminData {
  projects: Project[];
  certificates: Certificate[];
  settings: Record<string, string>;
}

export async function fetchAdminData(): Promise<AdminData | null> {
  const { data, error } = await actions.getAdminData();
  return error || !data ? null : data;
}

// FILES

export async function uploadFileAction(formData: FormData): Promise<Result & { url?: string }> {
  return unwrap(await actions.uploadFile(formData));
}

export async function deleteImageAction(url: string): Promise<Result> {
  return unwrap(await actions.deleteImage({ url }));
}

// PROJECTS

export async function addProjectAction(project: Project): Promise<Result> {
  return unwrap(await actions.addProject(project));
}

export async function updateProjectAction(project: Project): Promise<Result> {
  return unwrap(await actions.updateProject(project));
}

export async function deleteProjectAction(id: string): Promise<Result> {
  return unwrap(await actions.deleteProject({ id }));
}

// CERTIFICATES

export async function addCertificateAction(certificate: Certificate): Promise<Result> {
  return unwrap(await actions.addCertificate(certificate));
}

export async function updateCertificateAction(certificate: Certificate): Promise<Result> {
  return unwrap(await actions.updateCertificate(certificate));
}

export async function deleteCertificateAction(id: string): Promise<Result> {
  return unwrap(await actions.deleteCertificate({ id }));
}

// SETTINGS AND ORDER

export async function updateSettingsAction(settings: Record<string, string>): Promise<Result> {
  return unwrap(await actions.updateSettings({ settings }));
}

export async function saveOrderAction(type: 'projects' | 'certificates', orderedIds: string[]): Promise<Result> {
  return unwrap(await actions.saveOrder({ type, orderedIds }));
}

export async function reorderAction(
  type: 'projects' | 'certificates',
  id: string,
  direction: 'up' | 'down',
): Promise<Result> {
  return unwrap(await actions.reorder({ type, id, direction }));
}

export async function runMigration(): Promise<Result> {
  return unwrap(await actions.runMigration());
}
