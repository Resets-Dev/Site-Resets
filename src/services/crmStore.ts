import { defaultProjects, type PortfolioProject } from '../config/projects';
import {
  defaultTestimonials,
  type ClientTestimonial,
} from '../config/testimonials';

export const CRM_STATUSES = [
  'Novo contato',
  'Em atendimento',
  'Em negociação',
  'Proposta enviada',
  'Contrato fechado',
  'Oportunidade perdida',
] as const;

export type CrmStatus = (typeof CRM_STATUSES)[number];

export interface QuoteLead {
  id: string;
  createdAt: string;
  serviceKey: string;
  serviceName: string;
  answers: Array<{ question: string; answer: string }>;
  contactName: string;
  company: string;
  phone: string;
  city: string;
  description: string;
  timeline: string;
  budgetRange?: string;
  referenceUrl?: string;
  attachmentName?: string;
  status: CrmStatus;
  notes?: string;
}

export interface AdminSession {
  mode: 'supabase' | 'local';
  email: string;
  accessToken?: string;
}

const STORAGE_KEYS = {
  quotes: 'resets_crm_quotes_v1',
  projects: 'resets_cms_projects_v1',
  testimonials: 'resets_cms_testimonials_v1',
  session: 'resets_admin_session_v1',
};

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL?.trim() || '').replace(
  /\/+$/,
  '',
);
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function supabaseHeaders(accessToken?: string): HeadersInit {
  return {
    apikey: supabaseAnonKey,
    Authorization: `Bearer ${accessToken || supabaseAnonKey}`,
    'Content-Type': 'application/json',
  };
}

export function getStoredSession(): AdminSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEYS.session);
    return raw ? (JSON.parse(raw) as AdminSession) : null;
  } catch {
    return null;
  }
}

export function clearAdminSession(): void {
  if (typeof window === 'undefined') return;
  window.sessionStorage.removeItem(STORAGE_KEYS.session);
}

export async function signInAdmin(
  email: string,
  password: string,
): Promise<{ session?: AdminSession; error?: string }> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !password.trim()) {
    return { error: 'Informe e-mail e senha para acessar o painel.' };
  }

  if (isSupabaseConfigured()) {
    try {
      const response = await fetch(
        `${supabaseUrl}/auth/v1/token?grant_type=password`,
        {
          method: 'POST',
          headers: {
            apikey: supabaseAnonKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email: normalizedEmail, password }),
        },
      );
      const data = (await response.json()) as {
        access_token?: string;
        user?: { email?: string };
        error_description?: string;
        msg?: string;
      };
      if (!response.ok || !data.access_token) {
        return {
          error:
            data.error_description ||
            data.msg ||
            'Credenciais inválidas no Supabase.',
        };
      }
      const session: AdminSession = {
        mode: 'supabase',
        email: data.user?.email || normalizedEmail,
        accessToken: data.access_token,
      };
      window.sessionStorage.setItem(
        STORAGE_KEYS.session,
        JSON.stringify(session),
      );
      return { session };
    } catch {
      return {
        error: 'Não foi possível conectar ao serviço de autenticação.',
      };
    }
  }

  // Modo local (quando Supabase ainda não está configurado no ambiente)
  if (password.trim().length < 6) {
    return {
      error:
        'No modo local, use uma senha com pelo menos 6 caracteres para iniciar a sessão.',
    };
  }
  const session: AdminSession = {
    mode: 'local',
    email: normalizedEmail,
  };
  window.sessionStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
  return { session };
}

// ============================================================
// ORÇAMENTOS / CRM
// ============================================================
export async function submitQuoteLead(
  input: Omit<QuoteLead, 'id' | 'createdAt' | 'status'>,
): Promise<{ lead: QuoteLead; syncedToCloud: boolean }> {
  const lead: QuoteLead = {
    ...input,
    id:
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `quote-${Date.now()}`,
    createdAt: new Date().toISOString(),
    status: 'Novo contato',
  };

  let syncedToCloud = false;

  if (isSupabaseConfigured()) {
    try {
      const response = await fetch(`${supabaseUrl}/rest/v1/quotes`, {
        method: 'POST',
        headers: {
          ...supabaseHeaders(),
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({
          id: lead.id,
          service_key: lead.serviceKey,
          service_name: lead.serviceName,
          answers: lead.answers,
          contact_name: lead.contactName,
          company: lead.company,
          phone: lead.phone,
          city: lead.city,
          description: lead.description,
          timeline: lead.timeline,
          budget_range: lead.budgetRange || null,
          reference_url: lead.referenceUrl || null,
          attachment_name: lead.attachmentName || null,
          status: lead.status,
        }),
      });
      syncedToCloud = response.ok;
    } catch {
      syncedToCloud = false;
    }
  }

  // Mantém cópia local para consulta imediata mesmo offline/modo local
  const current = safeReadJson<QuoteLead[]>(STORAGE_KEYS.quotes, []);
  safeWriteJson(STORAGE_KEYS.quotes, [lead, ...current]);

  return { lead, syncedToCloud };
}

export async function listQuoteLeads(
  session: AdminSession | null,
): Promise<QuoteLead[]> {
  if (isSupabaseConfigured() && session?.accessToken) {
    try {
      const response = await fetch(
        `${supabaseUrl}/rest/v1/quotes?select=*&order=created_at.desc`,
        { headers: supabaseHeaders(session.accessToken) },
      );
      if (response.ok) {
        const rows = (await response.json()) as Array<Record<string, unknown>>;
        return rows.map((row) => ({
          id: String(row.id),
          createdAt: String(row.created_at ?? new Date().toISOString()),
          serviceKey: String(row.service_key ?? ''),
          serviceName: String(row.service_name ?? ''),
          answers: Array.isArray(row.answers)
            ? (row.answers as Array<{ question: string; answer: string }>)
            : [],
          contactName: String(row.contact_name ?? ''),
          company: String(row.company ?? ''),
          phone: String(row.phone ?? ''),
          city: String(row.city ?? ''),
          description: String(row.description ?? ''),
          timeline: String(row.timeline ?? ''),
          budgetRange: row.budget_range ? String(row.budget_range) : undefined,
          referenceUrl: row.reference_url
            ? String(row.reference_url)
            : undefined,
          attachmentName: row.attachment_name
            ? String(row.attachment_name)
            : undefined,
          status: (CRM_STATUSES.includes(row.status as CrmStatus)
            ? row.status
            : 'Novo contato') as CrmStatus,
          notes: row.notes ? String(row.notes) : undefined,
        }));
      }
    } catch {
      // Fall back to local cache
    }
  }
  return safeReadJson<QuoteLead[]>(STORAGE_KEYS.quotes, []);
}

export async function updateQuoteLead(
  id: string,
  patch: Partial<Pick<QuoteLead, 'status' | 'notes'>>,
  session: AdminSession | null,
): Promise<void> {
  if (isSupabaseConfigured() && session?.accessToken) {
    await fetch(`${supabaseUrl}/rest/v1/quotes?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        ...supabaseHeaders(session.accessToken),
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(patch),
    });
  }
  const current = safeReadJson<QuoteLead[]>(STORAGE_KEYS.quotes, []);
  const next = current.map((item) =>
    item.id === id ? { ...item, ...patch } : item,
  );
  safeWriteJson(STORAGE_KEYS.quotes, next);
}

// ============================================================
// PROJETOS / PORTFÓLIO
// ============================================================
export function getLocalProjects(): PortfolioProject[] {
  const stored = safeReadJson<PortfolioProject[] | null>(
    STORAGE_KEYS.projects,
    null,
  );
  return stored && stored.length > 0 ? stored : defaultProjects;
}

export async function listProjects(
  options: { onlyPublished?: boolean; session?: AdminSession | null } = {},
): Promise<PortfolioProject[]> {
  if (isSupabaseConfigured()) {
    try {
      const filter = options.onlyPublished ? '&published=eq.true' : '';
      const response = await fetch(
        `${supabaseUrl}/rest/v1/projects?select=*${filter}&order=display_order.asc`,
        { headers: supabaseHeaders(options.session?.accessToken) },
      );
      if (response.ok) {
        const rows = (await response.json()) as Array<Record<string, unknown>>;
        if (rows.length > 0) {
          return rows.map((row) => ({
            id: String(row.id),
            slug: String(row.slug ?? row.id),
            name: String(row.name ?? ''),
            category: String(row.category ?? ''),
            description: String(row.description ?? ''),
            problem: String(row.problem ?? ''),
            solution: String(row.solution ?? ''),
            technologies: Array.isArray(row.technologies)
              ? row.technologies.map(String)
              : [],
            imageUrl: row.image_url ? String(row.image_url) : undefined,
            demoUrl: row.demo_url ? String(row.demo_url) : undefined,
            interactiveDemo:
              row.interactive_demo === 'gci' ? 'gci' : undefined,
            logoKey: row.logo_key === 'gci' ? 'gci' : undefined,
            published: Boolean(row.published),
            featured: Boolean(row.featured),
            order: Number(row.display_order ?? 99),
          }));
        }
      }
    } catch {
      // Fallback below
    }
  }

  const projects = getLocalProjects();
  return options.onlyPublished
    ? projects.filter((project) => project.published)
    : projects;
}

export async function saveProject(
  project: PortfolioProject,
  session: AdminSession | null,
): Promise<PortfolioProject[]> {
  if (isSupabaseConfigured() && session?.accessToken) {
    await fetch(`${supabaseUrl}/rest/v1/projects`, {
      method: 'POST',
      headers: {
        ...supabaseHeaders(session.accessToken),
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify({
        id: project.id,
        slug: project.slug,
        name: project.name,
        category: project.category,
        description: project.description,
        problem: project.problem,
        solution: project.solution,
        technologies: project.technologies,
        image_url: project.imageUrl || null,
        demo_url: project.demoUrl || null,
        interactive_demo: project.interactiveDemo || null,
        logo_key: project.logoKey || null,
        published: project.published,
        featured: Boolean(project.featured),
        display_order: project.order,
      }),
    });
  }

  const current = getLocalProjects();
  const exists = current.some((item) => item.id === project.id);
  const next = exists
    ? current.map((item) => (item.id === project.id ? project : item))
    : [...current, project];
  safeWriteJson(STORAGE_KEYS.projects, next);
  return next;
}

export async function deleteProject(
  id: string,
  session: AdminSession | null,
): Promise<PortfolioProject[]> {
  if (isSupabaseConfigured() && session?.accessToken) {
    await fetch(
      `${supabaseUrl}/rest/v1/projects?id=eq.${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        headers: supabaseHeaders(session.accessToken),
      },
    );
  }
  const next = getLocalProjects().filter((item) => item.id !== id);
  safeWriteJson(STORAGE_KEYS.projects, next);
  return next;
}

// ============================================================
// DEPOIMENTOS / PROVA SOCIAL
// ============================================================
export function getLocalTestimonials(): ClientTestimonial[] {
  return safeReadJson<ClientTestimonial[]>(
    STORAGE_KEYS.testimonials,
    defaultTestimonials,
  );
}

export async function listTestimonials(
  options: { onlyPublished?: boolean; session?: AdminSession | null } = {},
): Promise<ClientTestimonial[]> {
  if (isSupabaseConfigured()) {
    try {
      const filter = options.onlyPublished ? '&published=eq.true' : '';
      const response = await fetch(
        `${supabaseUrl}/rest/v1/testimonials?select=*${filter}&order=created_at.desc`,
        { headers: supabaseHeaders(options.session?.accessToken) },
      );
      if (response.ok) {
        const rows = (await response.json()) as Array<Record<string, unknown>>;
        return rows.map((row) => ({
          id: String(row.id),
          clientName: String(row.client_name ?? ''),
          company: String(row.company ?? ''),
          quote: String(row.quote ?? ''),
          photoUrl: row.photo_url ? String(row.photo_url) : undefined,
          externalRatingLabel: row.external_rating_label
            ? String(row.external_rating_label)
            : undefined,
          externalRatingUrl: row.external_rating_url
            ? String(row.external_rating_url)
            : undefined,
          published: Boolean(row.published),
          createdAt: String(row.created_at ?? new Date().toISOString()),
        }));
      }
    } catch {
      // Fallback below
    }
  }

  const list = getLocalTestimonials();
  return options.onlyPublished ? list.filter((item) => item.published) : list;
}

export async function saveTestimonial(
  item: ClientTestimonial,
  session: AdminSession | null,
): Promise<ClientTestimonial[]> {
  if (isSupabaseConfigured() && session?.accessToken) {
    await fetch(`${supabaseUrl}/rest/v1/testimonials`, {
      method: 'POST',
      headers: {
        ...supabaseHeaders(session.accessToken),
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify({
        id: item.id,
        client_name: item.clientName,
        company: item.company,
        quote: item.quote,
        photo_url: item.photoUrl || null,
        external_rating_label: item.externalRatingLabel || null,
        external_rating_url: item.externalRatingUrl || null,
        published: item.published,
      }),
    });
  }
  const current = getLocalTestimonials();
  const exists = current.some((t) => t.id === item.id);
  const next = exists
    ? current.map((t) => (t.id === item.id ? item : t))
    : [item, ...current];
  safeWriteJson(STORAGE_KEYS.testimonials, next);
  return next;
}

export async function deleteTestimonial(
  id: string,
  session: AdminSession | null,
): Promise<ClientTestimonial[]> {
  if (isSupabaseConfigured() && session?.accessToken) {
    await fetch(
      `${supabaseUrl}/rest/v1/testimonials?id=eq.${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        headers: supabaseHeaders(session.accessToken),
      },
    );
  }
  const next = getLocalTestimonials().filter((item) => item.id !== id);
  safeWriteJson(STORAGE_KEYS.testimonials, next);
  return next;
}
