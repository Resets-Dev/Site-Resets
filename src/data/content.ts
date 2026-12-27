import { companySocialLinks, founderInstagram } from '../config/site';

export type NeuralNodeId =
  'sistemas-web' | 'apps-mobile' | 'como-trabalhamos' | 'sobre-cases';

export type PanelId = NeuralNodeId | 'contato' | null;

export type NodeCorner =
  'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

export interface NeuralNodeConfig {
  id: NeuralNodeId;
  index: string;
  label: string;
  shortTag: string;
  corner: NodeCorner;
  accentColor: string;
  /** Direction vector used to tilt the central 3D arrow toward this node on hover */
  tiltTarget: [number, number];
  /** Anchor offset on the 3D arrow edge where the neural synapse starts */
  originAnchor: [number, number, number];
  panelTitle: string;
  panelSubtitle: string;
  projectChip: string;
}

export interface SystemItem {
  id: string;
  code: string;
  category: string;
  name: string;
  tagline: string;
  problemSolved: string;
  stack: string[];
  accentColor: string;
  previewLabel: string;
  previewMeta: string;
  url?: string;
}

export interface ServiceItem {
  id: string;
  nodeId: NeuralNodeId;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  deliverables: string[];
  projectChip: string;
}

export interface FounderProfile {
  id: string;
  name: string;
  role: string;
  specialty: string;
  education: string;
  focus: string;
  photo: string;
  github: string;
  instagram: string;
}

export const siteContent = {
  brand: {
    name: 'RESETS DEV',
    shortName: 'RESETS',
    statusText: 'DISPONÍVEL PARA PROJETOS',
    location: 'MANAUS, AM · BRASIL',
    dragHint: 'ARRASTE A LOGO 3D',
    ctaLabel: 'INICIAR PROJETO',
    logoModelPath: '/models/logo.glb',
  },

  contact: {
    whatsappNumber: '5592985129159',
    whatsappDisplay: '(92) 98512-9159',
    email: 'resets.dev@gmail.com',
    defaultWhatsappMessage:
      'Olá! Gostaria de iniciar um projeto ou conhecer os sistemas sob medida da Resets Dev.',
  },

  socialLinks: [
    {
      id: 'linkedin',
      label: 'LinkedIn',
      shortLabel: 'IN',
      href: companySocialLinks.linkedin,
    },
    {
      id: 'facebook',
      label: 'Facebook',
      shortLabel: 'FB',
      href: companySocialLinks.facebook,
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      shortLabel: 'WA',
      href: 'https://wa.me/5592985129159?text=Ol%C3%A1!%20Gostaria%20de%20conversar%20sobre%20um%20projeto%20com%20a%20Resets%20Dev.',
    },
    {
      id: 'instagram',
      label: 'Instagram',
      shortLabel: 'IG',
      href: companySocialLinks.instagram,
    },
    {
      id: 'github',
      label: 'GitHub',
      shortLabel: 'GH',
      href: companySocialLinks.github,
    },
  ],

  /**
   * 4 nós interativos distribuídos ao redor da seta 3D como sinapses neurais.
   * Edite os rótulos, cores e textos aqui para atualizar imediatamente na cena.
   */
  neuralNodes: [
    {
      id: 'sistemas-web',
      index: '01',
      label: 'SISTEMAS & WEB',
      shortTag: 'Sistemas e sites personalizados',
      corner: 'top-left',
      accentColor: '#EAC44F',
      tiltTarget: [-0.26, -0.34],
      originAnchor: [-0.84, 0.84, 0.08],
      panelTitle: 'Sistemas & Web',
      panelSubtitle:
        'Desenvolvemos sistemas e sites personalizados para organizar sua operação, facilitar processos e fortalecer sua presença digital.',
      projectChip: 'Sistema Web Sob Medida',
    },
    {
      id: 'apps-mobile',
      index: '02',
      label: 'PROJETOS MOBILE',
      shortTag: 'Aplicativos e produtos digitais',
      corner: 'top-right',
      accentColor: '#EF5350',
      tiltTarget: [-0.26, 0.34],
      originAnchor: [0.84, 0.82, 0.08],
      panelTitle: 'Projetos Mobile',
      panelSubtitle:
        'Criamos aplicativos que aproximam empresas, equipes e clientes, com experiências pensadas para o uso no dia a dia.',
      projectChip: 'Aplicativo Mobile',
    },
    {
      id: 'como-trabalhamos',
      index: '03',
      label: 'COMO TRABALHAMOS',
      shortTag: 'Da ideia à entrega',
      corner: 'bottom-left',
      accentColor: '#4285F4',
      tiltTarget: [0.26, -0.34],
      originAnchor: [-1.06, -1.04, 0.08],
      panelTitle: 'Como trabalhamos',
      panelSubtitle:
        'Da primeira conversa à entrega, você acompanha cada etapa do desenvolvimento do seu projeto.',
      projectChip: 'Automação & IA',
    },
    {
      id: 'sobre-cases',
      index: '04',
      label: 'SOBRE NÓS',
      shortTag: 'Conheça nossa equipe',
      corner: 'bottom-right',
      accentColor: '#35C98A',
      tiltTarget: [0.26, 0.34],
      originAnchor: [0.84, -0.82, 0.08],
      panelTitle: 'Sobre nós',
      panelSubtitle:
        'Somos uma equipe de tecnologia que desenvolve soluções digitais sob medida para necessidades reais de empresas.',
      projectChip: 'Solicitar Demo de Sistema',
    },
  ] as NeuralNodeConfig[],

  systems: [
    {
      id: 'gci-juridico',
      code: 'SYS.01',
      category: 'Sistema de gestão jurídica',
      name: 'GCI Jurídico',
      tagline: 'Plataforma completa para gestão de escritórios de advocacia.',
      problemSolved:
        'Centraliza clientes, processos, prazos, honorários e documentos em um só sistema. Inclui Kanban, CRM, geração automática de arquivos .docx e integrações com DataJud (CNJ) e DJEN.',
      stack: [
        'React',
        'TypeScript',
        'Node.js',
        'PostgreSQL',
        'RLS',
        'Multi-tenant',
      ],
      accentColor: '#E5B84B',
      previewLabel: 'GCI // WORKSPACE',
      previewMeta: 'KANBAN · CNJ · DJEN · CRM',
      url: 'https://gcijuridico.com.br',
    },
    {
      id: 'gci-consulta',
      code: 'SYS.02',
      category: 'Aplicativo Android',
      name: 'GCI Consulta',
      tagline:
        'Portal mobile para clientes acompanharem processos em tempo real.',
      problemSolved:
        'Permite acompanhar o andamento de processos e audiências, enviar documentos com segurança e falar com o escritório pelo WhatsApp, reduzindo a necessidade de contatos manuais.',
      stack: ['Kotlin', 'Jetpack Compose', 'Material 3', 'MVVM', 'REST API'],
      accentColor: '#38BDF8',
      previewLabel: 'GCI // MOBILE',
      previewMeta: 'ANDROID · COMPOSE · PUSH',
    },
    {
      id: 'dw-engenharia',
      code: 'SYS.03',
      category: 'Site institucional',
      name: 'DW Engenharia',
      tagline:
        'Site institucional para apresentar serviços e projetos de engenharia.',
      problemSolved:
        'Apresenta os serviços e o portfólio da empresa em um site rápido, adaptado a celulares e preparado para facilitar o contato e a busca online.',
      stack: ['React', 'TypeScript', 'UI Responsiva', 'SEO Técnico'],
      accentColor: '#34D399',
      previewLabel: 'DW // DIGITAL',
      previewMeta: 'WEB · PERFORMANCE · SEO',
      url: 'https://dw-engenharia.onrender.com/',
    },
    {
      id: 'fluxo-chamados',
      code: 'SYS.04',
      category: 'Operação Interna · Service Desk',
      name: 'Fluxo de Chamados TI',
      tagline:
        'Triagem e rastreabilidade de suporte técnico em níveis N1, N2 e N3.',
      problemSolved:
        'Organiza solicitações internas dispersas em mensagens avulsas, notificando a equipe de TI com acompanhamento visual de status do início ao encerramento.',
      stack: ['Automação', 'Fluxo N1–N3', 'Painel Web', 'Notificações'],
      accentColor: '#818CF8',
      previewLabel: 'DESK // FLOW',
      previewMeta: 'TRIAGEM · SLA · NOTIFICAÇÃO',
    },
  ] as SystemItem[],

  services: [
    {
      id: 'web-systems',
      nodeId: 'sistemas-web',
      code: '01',
      title: 'Desenvolvimento de Sistemas Web Sob Medida',
      subtitle:
        'Plataformas SaaS, portais administrativos e sites de alta performance',
      description:
        'Projetamos e desenvolvemos aplicações web sob medida para a operação real da sua empresa — com foco em velocidade, segurança de dados e interface de alto nível.',
      deliverables: [
        'Arquitetura full-stack em React, TypeScript, Node.js e PostgreSQL',
        'Painéis administrativos, dashboards, CRM e controle de acesso por perfil',
        'Sites institucionais interativos com SEO técnico e Core Web Vitals',
        'Deploy estruturado, CI/CD e acompanhamento pós-publicação',
      ],
      projectChip: 'Sistema Web Sob Medida',
    },
    {
      id: 'mobile-apps',
      nodeId: 'apps-mobile',
      code: '02',
      title: 'Aplicativos Mobile (Android & iOS)',
      subtitle: 'Experiências nativas e híbridas focadas em fluidez e retenção',
      description:
        'Construímos aplicativos pensados para o uso real no bolso do cliente ou da equipe em campo, com sincronização segura e design contemporâneo.',
      deliverables: [
        'Apps Android nativos em Kotlin e Jetpack Compose (Material 3)',
        'Integração com APIs REST, autenticação segura e notificações push',
        'Captura de documentos via câmera/PDF e operação otimizada',
        'Arquitetura MVVM limpa preparada para evolução contínua',
      ],
      projectChip: 'Aplicativo Mobile',
    },
    {
      id: 'automation-apis',
      nodeId: 'como-trabalhamos',
      code: '03',
      title: 'Automação de Processos, APIs & Inteligência Artificial',
      subtitle:
        'Conexão inteligente entre ferramentas, ERPs, CRM, bots e agentes IA',
      description:
        'Eliminamos tarefas repetitivas conectando seus sistemas internos a APIs externas, webhooks, bots de atendimento e fluxos assistidos por IA.',
      deliverables: [
        'Integrações com WhatsApp, gateways de pagamento e APIs públicas/privadas',
        'Geração automática de documentos, relatórios e alertas operacionais',
        'Fluxos de triagem inteligente e automação de rotinas repetitivas',
        'Monitoramento, logs e tratamento resiliente de falhas',
      ],
      projectChip: 'Automação & IA',
    },
    {
      id: 'architecture-consulting',
      nodeId: 'como-trabalhamos',
      code: '04',
      title: 'Arquitetura de Software, Infraestrutura & Consultoria',
      subtitle: 'Base técnica sólida do servidor ao código em produção',
      description:
        'Apoiamos empresas na definição de arquitetura, performance, segurança, servidores, redes corporativas e modernização de sistemas críticos.',
      deliverables: [
        'Modelagem de banco de dados, segurança (RLS, JWT) e boas práticas LGPD',
        'Estruturação de servidores, redes empresariais e backup confiável',
        'Diagnóstico técnico de sistemas lentos ou infraestrutura instável',
        'Roadmap técnico objetivo alinhado às metas do negócio',
      ],
      projectChip: 'Arquitetura & Consultoria',
    },
  ] as ServiceItem[],

  about: {
    eyebrow: 'MANIFESTO // RESETS DEV',
    headline: 'Tecnologia feita para o seu negócio.',
    manifesto: [
      'Desenvolvemos sistemas, aplicativos, automações e infraestrutura para ajudar empresas a organizar o trabalho e crescer com tecnologia.',
      'Nossa equipe combina engenharia, design e atendimento direto dos fundadores, desde o planejamento até o uso diário da solução.',
    ],
    differentials: [
      {
        title: 'Base técnica sólida',
        text: 'Construímos soluções preparadas para evoluir, com código organizado, testes e bancos de dados bem estruturados.',
      },
      {
        title: 'Design com propósito',
        text: 'Interfaces rápidas, intuitivas e alinhadas à sua marca para facilitar o trabalho de quem usa.',
      },
      {
        title: 'Contato direto',
        text: 'Você fala diretamente com quem projeta e desenvolve a sua solução, com clareza de escopo e prazo.',
      },
    ],
    founders: [
      {
        id: 'pedro-lins',
        name: 'Pedro Lins',
        role: 'Cofundador',
        specialty: 'Engenharia de Software',
        education: 'Eng. da Computação · CEUNI-FAMETRO',
        focus: 'Full-Stack Web, Android Nativo & Arquitetura',
        photo: '/assets/images/founders/pedro-lins.jpg',
        github: 'https://github.com/pedrolinsdev',
        instagram: founderInstagram['pedro-lins'],
      },
      {
        id: 'marcos-gusttavo',
        name: 'Marcos Gusttavo',
        role: 'Cofundador',
        specialty: 'Infraestrutura & Gestão',
        education: 'Eng. da Computação · Fametro',
        focus: 'Redes, Hardware, Operações & Suporte',
        photo: '/assets/images/founders/marcos-gusttavo.jpg',
        github: 'https://github.com/Gusttav0k',
        instagram: founderInstagram['marcos-gusttavo'],
      },
    ] as FounderProfile[],
  },

  contactForm: {
    projectTypes: [
      'Sistema Web Sob Medida',
      'Aplicativo Mobile',
      'Automação & IA',
      'Arquitetura & Consultoria',
      'Solicitar Demo de Sistema',
    ],
  },
} as const;

export function buildWhatsAppLink(message: string): string {
  return `https://wa.me/${siteContent.contact.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
