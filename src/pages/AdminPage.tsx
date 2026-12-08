import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { PortfolioProject } from '../config/projects';
import { homePath } from '../config/site';
import type { ClientTestimonial } from '../config/testimonials';
import { whatsappUrl } from '../services/contact';
import {
  CRM_STATUSES,
  clearAdminSession,
  deleteProject,
  deleteTestimonial,
  getStoredSession,
  isSupabaseConfigured,
  listProjects,
  listQuoteLeads,
  listTestimonials,
  saveProject,
  saveTestimonial,
  signInAdmin,
  updateQuoteLead,
  type AdminSession,
  type CrmStatus,
  type QuoteLead,
} from '../services/crmStore';

type AdminTab = 'crm' | 'projects' | 'testimonials';

const emptyProject: PortfolioProject = {
  id: '',
  slug: '',
  name: '',
  category: '',
  description: '',
  problem: '',
  solution: '',
  technologies: [],
  imageUrl: '',
  demoUrl: '',
  published: true,
  order: 10,
};

const emptyTestimonial: ClientTestimonial = {
  id: '',
  clientName: '',
  company: '',
  quote: '',
  photoUrl: '',
  externalRatingLabel: '',
  externalRatingUrl: '',
  published: false,
  createdAt: '',
};

export function AdminPage() {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<AdminTab>('crm');
  const [leads, setLeads] = useState<QuoteLead[]>([]);
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [testimonials, setTestimonials] = useState<ClientTestimonial[]>([]);
  const [statusFilter, setStatusFilter] = useState<CrmStatus | 'Todos'>('Todos');
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  // Form states
  const [editingProject, setEditingProject] =
    useState<PortfolioProject>(emptyProject);
  const [techInput, setTechInput] = useState('');
  const [editingTestimonial, setEditingTestimonial] =
    useState<ClientTestimonial>(emptyTestimonial);

  const cloudConfigured = isSupabaseConfigured();

  useEffect(() => {
    const existing = getStoredSession();
    setSession(existing);
    setAuthReady(true);
  }, []);

  useEffect(() => {
    if (!session) return;
    Promise.all([
      listQuoteLeads(session),
      listProjects({ session }),
      listTestimonials({ session }),
    ]).then(([loadedLeads, loadedProjects, loadedTestimonials]) => {
      setLeads(loadedLeads);
      setProjects(loadedProjects);
      setTestimonials(loadedTestimonials);
    });
  }, [session]);

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      if (statusFilter !== 'Todos' && lead.status !== statusFilter) return false;
      if (!search.trim()) return true;
      const needle = search.toLowerCase();
      return (
        lead.contactName.toLowerCase().includes(needle) ||
        lead.company.toLowerCase().includes(needle) ||
        lead.serviceName.toLowerCase().includes(needle) ||
        lead.city.toLowerCase().includes(needle)
      );
    });
  }, [leads, statusFilter, search]);

  async function handleLogin(event: FormEvent) {
    event.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    const result = await signInAdmin(email, password);
    setAuthLoading(false);
    if (result.error || !result.session) {
      setAuthError(result.error ?? 'Falha ao autenticar.');
      return;
    }
    setSession(result.session);
    setPassword('');
  }

  function handleLogout() {
    clearAdminSession();
    setSession(null);
  }

  async function handleLeadStatusChange(id: string, status: CrmStatus) {
    await updateQuoteLead(id, { status }, session);
    setLeads((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item)),
    );
    setFeedback(`Status atualizado para "${status}".`);
  }

  async function handleLeadNotesChange(id: string, notes: string) {
    await updateQuoteLead(id, { notes }, session);
    setLeads((prev) =>
      prev.map((item) => (item.id === id ? { ...item, notes } : item)),
    );
  }

  async function handleProjectSubmit(event: FormEvent) {
    event.preventDefault();
    if (!editingProject.name.trim()) return;
    const slug =
      editingProject.slug.trim() ||
      editingProject.name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    const record: PortfolioProject = {
      ...editingProject,
      id: editingProject.id || slug || `proj-${Date.now()}`,
      slug,
      technologies: techInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };
    const next = await saveProject(record, session);
    setProjects(next);
    setEditingProject(emptyProject);
    setTechInput('');
    setFeedback(`Projeto "${record.name}" salvo com sucesso.`);
  }

  async function handleToggleProjectPublish(project: PortfolioProject) {
    const updated = { ...project, published: !project.published };
    const next = await saveProject(updated, session);
    setProjects(next);
    setFeedback(
      updated.published
        ? `Projeto "${project.name}" publicado no site.`
        : `Projeto "${project.name}" despublicado.`,
    );
  }

  async function handleDeleteProject(id: string) {
    const next = await deleteProject(id, session);
    setProjects(next);
    setFeedback('Projeto removido.');
  }

  async function handleTestimonialSubmit(event: FormEvent) {
    event.preventDefault();
    if (
      !editingTestimonial.clientName.trim() ||
      !editingTestimonial.quote.trim()
    )
      return;
    const record: ClientTestimonial = {
      ...editingTestimonial,
      id: editingTestimonial.id || `dep-${Date.now()}`,
      createdAt: editingTestimonial.createdAt || new Date().toISOString(),
    };
    const next = await saveTestimonial(record, session);
    setTestimonials(next);
    setEditingTestimonial(emptyTestimonial);
    setFeedback(`Depoimento de "${record.clientName}" salvo.`);
  }

  async function handleToggleTestimonial(item: ClientTestimonial) {
    const updated = { ...item, published: !item.published };
    const next = await saveTestimonial(updated, session);
    setTestimonials(next);
    setFeedback(
      updated.published
        ? 'Depoimento publicado no site.'
        : 'Depoimento movido para rascunho.',
    );
  }

  async function handleDeleteTestimonial(id: string) {
    const next = await deleteTestimonial(id, session);
    setTestimonials(next);
    setFeedback('Depoimento removido.');
  }

  if (!authReady) {
    return (
      <main id="conteudo" className="admin-page wrap" tabIndex={-1}>
        <p className="ds-copy">Carregando painel administrativo…</p>
      </main>
    );
  }

  if (!session) {
    return (
      <main id="conteudo" className="admin-page wrap" tabIndex={-1}>
        <Link className="quote-back" to={homePath}>
          ← Voltar ao site
        </Link>
        <div className="admin-login-card">
          <span className="quote-eyebrow">ACESSO RESTRITO · RESETS</span>
          <h1>Painel Administrativo &amp; CRM</h1>
          <p className="ds-copy">
            {cloudConfigured
              ? 'Autentique-se com seu usuário administrativo do Supabase.'
              : 'Ambiente sem variáveis Supabase configuradas. Informe um e-mail e uma senha (mín. 6 caracteres) para gerenciar dados no modo local deste navegador ou configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY para persistência em nuvem.'}
          </p>

          {authError && (
            <div role="alert" className="quote-alert quote-alert--error">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="admin-form">
            <label className="quote-field">
              E-mail administrativo
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.currentTarget.value)}
                placeholder="resets.dev@gmail.com"
                autoComplete="username"
              />
            </label>
            <label className="quote-field">
              Senha
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.currentTarget.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </label>
            <button
              type="submit"
              className="btn btn-primary btn-glow"
              disabled={authLoading}
            >
              {authLoading ? 'Entrando…' : 'Acessar painel'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main id="conteudo" className="admin-page wrap" tabIndex={-1}>
      <header className="admin-topbar">
        <div>
          <span className="quote-eyebrow">
            PAINEL RESETS ·{' '}
            {session.mode === 'supabase' ? 'SUPABASE CONECTADO' : 'MODO LOCAL'}
          </span>
          <h1>Gestão Comercial, Projetos &amp; Depoimentos</h1>
          <p className="admin-session-meta">Sessão ativa: {session.email}</p>
        </div>
        <div className="admin-topbar__actions">
          <Link to={homePath} className="btn btn-glass">
            Ver site ↗
          </Link>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={handleLogout}
          >
            Sair
          </button>
        </div>
      </header>

      {feedback && (
        <div role="status" className="quote-alert quote-alert--success">
          {feedback}
        </div>
      )}

      <nav className="admin-tabs" aria-label="Módulos administrativos">
        <button
          type="button"
          className={tab === 'crm' ? 'is-active' : undefined}
          onClick={() => setTab('crm')}
        >
          CRM de Orçamentos ({leads.length})
        </button>
        <button
          type="button"
          className={tab === 'projects' ? 'is-active' : undefined}
          onClick={() => setTab('projects')}
        >
          Projetos ({projects.length})
        </button>
        <button
          type="button"
          className={tab === 'testimonials' ? 'is-active' : undefined}
          onClick={() => setTab('testimonials')}
        >
          Depoimentos ({testimonials.length})
        </button>
      </nav>

      {/* ABA CRM */}
      {tab === 'crm' && (
        <section className="admin-section" aria-label="CRM de orçamentos">
          <div className="admin-stats">
            {CRM_STATUSES.map((status) => {
              const count = leads.filter((l) => l.status === status).length;
              return (
                <button
                  key={status}
                  type="button"
                  className={
                    statusFilter === status
                      ? 'admin-stat-card is-active'
                      : 'admin-stat-card'
                  }
                  onClick={() =>
                    setStatusFilter(statusFilter === status ? 'Todos' : status)
                  }
                >
                  <span>{status}</span>
                  <strong>{count}</strong>
                </button>
              );
            })}
          </div>

          <div className="admin-toolbar">
            <input
              type="search"
              placeholder="Buscar por nome, empresa, serviço ou cidade..."
              value={search}
              onChange={(e) => setSearch(e.currentTarget.value)}
            />
            {statusFilter !== 'Todos' && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setStatusFilter('Todos')}
              >
                Limpar filtro ({statusFilter})
              </button>
            )}
          </div>

          {filteredLeads.length === 0 ? (
            <div className="admin-empty">
              <p>
                Nenhum orçamento encontrado neste filtro. As novas solicitações
                enviadas pelo formulário aparecerão automaticamente aqui.
              </p>
            </div>
          ) : (
            <ul className="admin-lead-list">
              {filteredLeads.map((lead) => (
                <li key={lead.id} className="admin-lead-card">
                  <div className="admin-lead-card__head">
                    <div>
                      <span className="admin-pill">{lead.serviceName}</span>
                      <h3>
                        {lead.contactName}
                        {lead.company ? ` — ${lead.company}` : ''}
                      </h3>
                      <p className="admin-lead-meta">
                        {lead.phone} · {lead.city} ·{' '}
                        {new Date(lead.createdAt).toLocaleString('pt-BR')}
                      </p>
                    </div>
                    <div className="admin-lead-controls">
                      <select
                        aria-label={`Status do orçamento de ${lead.contactName}`}
                        value={lead.status}
                        onChange={(e) =>
                          handleLeadStatusChange(
                            lead.id,
                            e.currentTarget.value as CrmStatus,
                          )
                        }
                      >
                        {CRM_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <a
                        className="btn btn-glass"
                        href={whatsappUrl(
                          `Olá ${lead.contactName}! Recebemos sua solicitação sobre ${lead.serviceName} na Resets. Como podemos avançar?`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        WhatsApp ↗
                      </a>
                    </div>
                  </div>

                  <p className="admin-lead-desc">{lead.description}</p>

                  <div className="admin-lead-details">
                    <span>
                      <strong>Prazo:</strong> {lead.timeline}
                    </span>
                    {lead.budgetRange && (
                      <span>
                        <strong>Investimento:</strong> {lead.budgetRange}
                      </span>
                    )}
                    {lead.referenceUrl && (
                      <a
                        href={lead.referenceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ds-link"
                      >
                        Referência ↗
                      </a>
                    )}
                    {lead.attachmentName && (
                      <span>
                        <strong>Anexo indicado:</strong> {lead.attachmentName}
                      </span>
                    )}
                  </div>

                  <label className="admin-note-field">
                    Anotações internas
                    <textarea
                      rows={2}
                      defaultValue={lead.notes ?? ''}
                      placeholder="Registrar histórico comercial ou próximos passos..."
                      onBlur={(e) =>
                        handleLeadNotesChange(lead.id, e.currentTarget.value)
                      }
                    />
                  </label>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* ABA PROJETOS */}
      {tab === 'projects' && (
        <section className="admin-section admin-split">
          <form className="admin-panel-box" onSubmit={handleProjectSubmit}>
            <h2>
              {editingProject.id ? 'Editar projeto' : 'Cadastrar novo projeto'}
            </h2>
            <label className="quote-field">
              Nome do projeto *
              <input
                type="text"
                required
                value={editingProject.name}
                onChange={(e) =>
                  setEditingProject({
                    ...editingProject,
                    name: e.currentTarget.value,
                  })
                }
                placeholder="Ex.: GCI Jurídico"
              />
            </label>
            <label className="quote-field">
              Categoria *
              <input
                type="text"
                required
                value={editingProject.category}
                onChange={(e) =>
                  setEditingProject({
                    ...editingProject,
                    category: e.currentTarget.value,
                  })
                }
                placeholder="Ex.: Sistema de Gestão Web"
              />
            </label>
            <label className="quote-field">
              Descrição resumida *
              <textarea
                rows={2}
                required
                value={editingProject.description}
                onChange={(e) =>
                  setEditingProject({
                    ...editingProject,
                    description: e.currentTarget.value,
                  })
                }
              />
            </label>
            <label className="quote-field">
              Problema solucionado
              <textarea
                rows={2}
                value={editingProject.problem}
                onChange={(e) =>
                  setEditingProject({
                    ...editingProject,
                    problem: e.currentTarget.value,
                  })
                }
              />
            </label>
            <label className="quote-field">
              Solução desenvolvida
              <textarea
                rows={2}
                value={editingProject.solution}
                onChange={(e) =>
                  setEditingProject({
                    ...editingProject,
                    solution: e.currentTarget.value,
                  })
                }
              />
            </label>
            <label className="quote-field">
              Tecnologias (separadas por vírgula)
              <input
                type="text"
                value={techInput}
                onChange={(e) => setTechInput(e.currentTarget.value)}
                placeholder="React, TypeScript, Supabase"
              />
            </label>
            <label className="quote-field">
              Caminho ou URL da imagem real
              <input
                type="text"
                value={editingProject.imageUrl ?? ''}
                onChange={(e) =>
                  setEditingProject({
                    ...editingProject,
                    imageUrl: e.currentTarget.value,
                  })
                }
                placeholder="/assets/images/projects/nome-projeto.webp"
              />
            </label>
            <label className="quote-field">
              Link de demonstração autorizado (opcional)
              <input
                type="url"
                value={editingProject.demoUrl ?? ''}
                onChange={(e) =>
                  setEditingProject({
                    ...editingProject,
                    demoUrl: e.currentTarget.value,
                  })
                }
                placeholder="https://..."
              />
            </label>
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={editingProject.published}
                onChange={(e) =>
                  setEditingProject({
                    ...editingProject,
                    published: e.currentTarget.checked,
                  })
                }
              />
              Publicar no portfólio do site
            </label>
            <div className="admin-form-actions">
              <button type="submit" className="btn btn-primary">
                Salvar projeto
              </button>
              {editingProject.id && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setEditingProject(emptyProject);
                    setTechInput('');
                  }}
                >
                  Cancelar edição
                </button>
              )}
            </div>
          </form>

          <div className="admin-list-col">
            <h2>Projetos cadastrados</h2>
            <ul className="admin-card-list">
              {projects.map((project) => (
                <li key={project.id} className="admin-item-card">
                  <div className="admin-item-card__head">
                    <div>
                      <span
                        className={
                          project.published
                            ? 'admin-badge admin-badge--on'
                            : 'admin-badge'
                        }
                      >
                        {project.published ? 'Publicado' : 'Rascunho'}
                      </span>
                      <h3>{project.name}</h3>
                      <p className="admin-lead-meta">{project.category}</p>
                    </div>
                  </div>
                  <p className="ds-copy">{project.description}</p>
                  <div className="admin-item-card__actions">
                    <button
                      type="button"
                      className="btn btn-glass"
                      onClick={() => {
                        setEditingProject(project);
                        setTechInput(project.technologies.join(', '));
                      }}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => handleToggleProjectPublish(project)}
                    >
                      {project.published ? 'Despublicar' : 'Publicar'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => handleDeleteProject(project.id)}
                    >
                      Excluir
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ABA DEPOIMENTOS */}
      {tab === 'testimonials' && (
        <section className="admin-section admin-split">
          <form className="admin-panel-box" onSubmit={handleTestimonialSubmit}>
            <h2>
              {editingTestimonial.id
                ? 'Editar depoimento real'
                : 'Cadastrar depoimento autorizado'}
            </h2>
            <p className="admin-lead-meta">
              Cadastre apenas avaliações reais autorizadas pelos clientes.
            </p>
            <label className="quote-field">
              Nome do cliente *
              <input
                type="text"
                required
                value={editingTestimonial.clientName}
                onChange={(e) =>
                  setEditingTestimonial({
                    ...editingTestimonial,
                    clientName: e.currentTarget.value,
                  })
                }
              />
            </label>
            <label className="quote-field">
              Empresa *
              <input
                type="text"
                required
                value={editingTestimonial.company}
                onChange={(e) =>
                  setEditingTestimonial({
                    ...editingTestimonial,
                    company: e.currentTarget.value,
                  })
                }
              />
            </label>
            <label className="quote-field">
              Depoimento *
              <textarea
                rows={4}
                required
                value={editingTestimonial.quote}
                onChange={(e) =>
                  setEditingTestimonial({
                    ...editingTestimonial,
                    quote: e.currentTarget.value,
                  })
                }
              />
            </label>
            <label className="quote-field">
              URL da foto autorizada (opcional)
              <input
                type="text"
                value={editingTestimonial.photoUrl ?? ''}
                onChange={(e) =>
                  setEditingTestimonial({
                    ...editingTestimonial,
                    photoUrl: e.currentTarget.value,
                  })
                }
              />
            </label>
            <label className="quote-field">
              Selo/fonte de avaliação externa (opcional)
              <input
                type="text"
                value={editingTestimonial.externalRatingLabel ?? ''}
                onChange={(e) =>
                  setEditingTestimonial({
                    ...editingTestimonial,
                    externalRatingLabel: e.currentTarget.value,
                  })
                }
                placeholder="Ex.: Google Avaliações"
              />
            </label>
            <label className="quote-field">
              Link da avaliação externa (opcional)
              <input
                type="url"
                value={editingTestimonial.externalRatingUrl ?? ''}
                onChange={(e) =>
                  setEditingTestimonial({
                    ...editingTestimonial,
                    externalRatingUrl: e.currentTarget.value,
                  })
                }
              />
            </label>
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={editingTestimonial.published}
                onChange={(e) =>
                  setEditingTestimonial({
                    ...editingTestimonial,
                    published: e.currentTarget.checked,
                  })
                }
              />
              Publicar depoimento na home
            </label>
            <div className="admin-form-actions">
              <button type="submit" className="btn btn-primary">
                Salvar depoimento
              </button>
              {editingTestimonial.id && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setEditingTestimonial(emptyTestimonial)}
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>

          <div className="admin-list-col">
            <h2>Depoimentos cadastrados</h2>
            {testimonials.length === 0 ? (
              <div className="admin-empty">
                <p>
                  Nenhum depoimento cadastrado ainda. Assim que um cliente
                  enviar sua avaliação autorizada, publique por aqui.
                </p>
              </div>
            ) : (
              <ul className="admin-card-list">
                {testimonials.map((item) => (
                  <li key={item.id} className="admin-item-card">
                    <span
                      className={
                        item.published
                          ? 'admin-badge admin-badge--on'
                          : 'admin-badge'
                      }
                    >
                      {item.published ? 'Publicado' : 'Rascunho'}
                    </span>
                    <h3>
                      {item.clientName} · {item.company}
                    </h3>
                    <p className="ds-copy">“{item.quote}”</p>
                    <div className="admin-item-card__actions">
                      <button
                        type="button"
                        className="btn btn-glass"
                        onClick={() => setEditingTestimonial(item)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => handleToggleTestimonial(item)}
                      >
                        {item.published ? 'Despublicar' : 'Publicar'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => handleDeleteTestimonial(item.id)}
                      >
                        Excluir
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
