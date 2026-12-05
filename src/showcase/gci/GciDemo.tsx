import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  LayoutDashboard,
  Plus,
  Scale,
  Search,
  Users,
} from 'lucide-react';
import { Board } from './Board';
import {
  initialCases,
  initialClients,
  matches,
  type Client,
  type Stage,
} from './data';
import { StatTile, StatTileRow } from './StatTile';
import './gci.css';

const nav = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'clientes', label: 'Clientes', icon: Users },
  { id: 'processos', label: 'Processos', icon: BriefcaseBusiness },
  { id: 'fluxo', label: 'Fluxo', icon: CalendarDays },
] as const;
type Screen = (typeof nav)[number]['id'];

function SearchField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="gci-search">
      <Search size={17} aria-hidden="true" />
      <span className="gci-sr">{label}</span>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={label}
      />
    </label>
  );
}

function StatusBadge({ stage }: { stage: Stage }) {
  return (
    <span className="gci-status" data-stage={stage}>
      {stage}
    </span>
  );
}

export default function GciDemo() {
  const workspace = useRef<HTMLDivElement>(null);
  const [screen, setScreen] = useState<Screen>('dashboard');
  const [clients, setClients] = useState(initialClients);
  const [cases, setCases] = useState(initialCases);
  const [query, setQuery] = useState('');
  const [clientId, setClientId] = useState<string>();
  const [caseId, setCaseId] = useState<string>();
  useEffect(() => {
    if (workspace.current) workspace.current.scrollTop = 0;
  }, [screen, caseId]);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState('');
  const [returnScreen, setReturnScreen] = useState<Screen>('processos');
  const activeCase = cases.find((item) => item.id === caseId);
  const activeClient = clients.find((item) => item.id === clientId);
  const nameOf = (id: string) =>
    clients.find((client) => client.id === id)?.name ?? 'Cliente demonstrativo';
  const visibleCases = cases.filter((item) =>
    matches(query, item.id, item.title, item.area, nameOf(item.client)),
  );
  const visibleClients = clients.filter((item) =>
    matches(query, item.id, item.name, item.email, item.city),
  );

  function go(next: Screen) {
    setScreen(next);
    setQuery('');
    setAdding(false);
    setClientId(undefined);
    setCaseId(undefined);
    setNotice('');
  }

  function details(id: string) {
    setReturnScreen(screen);
    setScreen('processos');
    setCaseId(id);
    setNotice('');
  }

  function move(id: string, stage: Stage) {
    const current = cases.find((item) => item.id === id);
    if (!current || current.stage === stage) return;
    setCases((items) =>
      items.map((item) => (item.id === id ? { ...item, stage } : item)),
    );
    setNotice(current.title + ' movido para ' + stage + '.');
  }

  function addClient(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') ?? '').trim();
    if (!name) return;
    const client: Client = {
      id: 'C-' + String(clients.length + 1).padStart(3, '0'),
      name,
      email: String(data.get('email') ?? '').trim(),
      city: String(data.get('city') ?? '').trim(),
    };
    setClients((items) => [...items, client]);
    setQuery('');
    setAdding(false);
    setClientId(client.id);
    setNotice('Cliente demonstrativo cadastrado.');
  }

  return (
    <div className="gci-app">
      <div className="gci-header">
        <div className="gci-wordmark">
          <span>
            <Scale size={21} aria-hidden="true" />
          </span>
          <div>
            <strong>
              GCI<span>juridico</span>
            </strong>
            <small>Gestão jurídica</small>
          </div>
        </div>
        <nav aria-label="Navegação do GCI">
          {nav.map(({ id, label, icon: Icon }) => (
            <button
              type="button"
              key={id}
              aria-current={screen === id ? 'page' : undefined}
              onClick={() => go(id)}
            >
              <Icon size={17} aria-hidden="true" />
              {label}
            </button>
          ))}
        </nav>
      </div>
      <div className="gci-workspace" ref={workspace}>
        <p className="gci-mode">
          Ambiente demonstrativo · use apenas dados fictícios
        </p>
        <p className={notice ? 'gci-notice' : 'gci-sr'} role="status">
          {notice}
        </p>

        {screen === 'dashboard' && (
          <>
            <h2 className="gci-dashboard-title">Visão geral do escritório</h2>
            <StatTileRow>
              {[
                ['Clientes cadastrados', clients.length, 'Base demonstrativa'],
                [
                  'Processos ativos',
                  cases.filter((item) => item.stage !== 'Concluído').length,
                  'Triagem e andamento',
                ],
                [
                  'Concluídos',
                  cases.filter((item) => item.stage === 'Concluído').length,
                  'No fluxo de trabalho',
                ],
                ['Total de processos', cases.length, 'Todas as etapas'],
              ].map(([label, value, detail]) => (
                <StatTile
                  key={label}
                  label={label}
                  value={value}
                  sublabel={detail}
                />
              ))}
            </StatTileRow>
            <div className="gci-panel gci-panel--list">
              <h3>Processos recentes</h3>
              {cases.map((item) => (
                <div className="gci-recent" key={item.id}>
                  <div>
                    <button
                      className="gci-text"
                      onClick={() => details(item.id)}
                    >
                      {item.title} <ArrowUpRight size={14} aria-hidden="true" />
                    </button>
                    <small>{nameOf(item.client)}</small>
                  </div>
                  <StatusBadge stage={item.stage} />
                </div>
              ))}
            </div>
          </>
        )}

        {screen === 'clientes' && (
          <>
            <div className="gci-page-title">
              <h2>Clientes</h2>
              <button
                className="gci-primary"
                type="button"
                onClick={() => {
                  setAdding(!adding);
                  setClientId(undefined);
                  setNotice('');
                }}
              >
                <Plus size={16} aria-hidden="true" />{' '}
                {adding ? 'Cancelar cadastro' : 'Novo cliente'}
              </button>
            </div>
            <div className="gci-split">
              <div className="gci-panel gci-panel--list">
                <SearchField
                  label="Pesquisar clientes"
                  value={query}
                  onChange={setQuery}
                />
                {visibleClients.map((client) => (
                  <button
                    type="button"
                    className="gci-row"
                    key={client.id}
                    aria-pressed={clientId === client.id}
                    onClick={() => {
                      setClientId(client.id);
                      setAdding(false);
                    }}
                  >
                    <span>
                      {client.name}
                      <small>{client.city || client.id}</small>
                    </span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </button>
                ))}
                {visibleClients.length === 0 && (
                  <p className="gci-empty">Nenhum cliente encontrado.</p>
                )}
              </div>
              {adding ? (
                <form className="gci-panel gci-form" onSubmit={addClient}>
                  <h3>Cadastro demonstrativo</h3>
                  <label>
                    Nome{' '}
                    <input
                      name="name"
                      required
                      pattern=".*\S.*"
                      maxLength={90}
                    />
                  </label>
                  <label>
                    E-mail de exemplo{' '}
                    <input
                      name="email"
                      type="email"
                      maxLength={100}
                      placeholder="exemplo@example.invalid"
                    />
                  </label>
                  <label>
                    Cidade <input name="city" maxLength={70} />
                  </label>
                  <button className="gci-primary" type="submit">
                    Salvar cliente
                  </button>
                </form>
              ) : activeClient ? (
                <div className="gci-panel gci-detail" data-selected>
                  <h3>{activeClient.name}</h3>
                  <dl>
                    <dt>Código</dt>
                    <dd>{activeClient.id}</dd>
                    <dt>E-mail</dt>
                    <dd>{activeClient.email || 'Não informado'}</dd>
                    <dt>Cidade</dt>
                    <dd>{activeClient.city || 'Não informada'}</dd>
                  </dl>
                </div>
              ) : (
                <div className="gci-panel gci-detail">
                  <h3>Ficha do cliente</h3>
                  <p>Selecione um cliente para ver os detalhes.</p>
                </div>
              )}
            </div>
          </>
        )}

        {screen === 'processos' && (
          <>
            <h2>Processos</h2>
            {activeCase ? (
              <article className="gci-panel gci-detail">
                <button
                  className="gci-text"
                  type="button"
                  onClick={() => go(returnScreen)}
                >
                  <ArrowLeft size={16} aria-hidden="true" /> Voltar
                </button>
                <h3>{activeCase.title}</h3>
                <dl>
                  <dt>Nº / Protocolo</dt>
                  <dd>{activeCase.id}</dd>
                  <dt>Cliente</dt>
                  <dd>{nameOf(activeCase.client)}</dd>
                  <dt>Área</dt>
                  <dd>{activeCase.area}</dd>
                  <dt>Status</dt>
                  <dd>
                    <StatusBadge stage={activeCase.stage} />
                  </dd>
                </dl>
                <h4>Resumo</h4>
                <p>{activeCase.summary}</p>
              </article>
            ) : (
              <div className="gci-panel gci-panel--list">
                <SearchField
                  label="Buscar por processo, protocolo ou cliente"
                  value={query}
                  onChange={setQuery}
                />
                {visibleCases.map((item) => (
                  <div className="gci-recent" key={item.id}>
                    <div>
                      <button
                        className="gci-text"
                        type="button"
                        onClick={() => details(item.id)}
                      >
                        {item.title}
                      </button>
                      <small>
                        {item.id} · {nameOf(item.client)}
                      </small>
                    </div>
                    <StatusBadge stage={item.stage} />
                  </div>
                ))}
                {visibleCases.length === 0 && (
                  <p className="gci-empty">Nenhum processo encontrado.</p>
                )}
              </div>
            )}
          </>
        )}

        {screen === 'fluxo' && (
          <>
            <h2>Fluxo de trabalho</h2>
            <p className="gci-help">
              Arraste pelo puxador ou use o seletor de etapa no cartão.
            </p>
            <Board cases={cases} move={move} details={details} />
          </>
        )}
      </div>
    </div>
  );
}
