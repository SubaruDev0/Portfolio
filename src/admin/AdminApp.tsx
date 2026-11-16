import { useCallback, useState } from 'react';
import type { Certificate, Project } from '@/types';
import AdminPanel from './AdminPanel';
import { fetchAdminData } from './api';

interface AdminAppProps {
  initialProjects: Project[];
  initialCertificates: Certificate[];
  initialSettings: Record<string, string>;
  initialAuthenticated: boolean;
}

/**
 * Root of the admin island (`client:only="react"` on /admin). Owns the data
 * the panel shows and re-reads it from the server after each mutation, which
 * is what `router.refresh()` did under Next.js.
 */
export default function AdminApp({
  initialProjects,
  initialCertificates,
  initialSettings,
  initialAuthenticated,
}: AdminAppProps) {
  const [projects, setProjects] = useState(initialProjects);
  const [certificates, setCertificates] = useState(initialCertificates);
  const [settings, setSettings] = useState(initialSettings);

  const refresh = useCallback(async () => {
    const data = await fetchAdminData();
    if (!data) return;
    setProjects(data.projects);
    setCertificates(data.certificates);
    setSettings(data.settings);
  }, []);

  return (
    <AdminPanel
      initialProjects={projects}
      initialCertificates={certificates}
      initialSettings={settings}
      initialAuthenticated={initialAuthenticated}
      onRefresh={refresh}
    />
  );
}
