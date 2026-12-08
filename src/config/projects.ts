export interface PortfolioProject {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  problem: string;
  solution: string;
  technologies: string[];
  imageUrl?: string;
  avifUrl?: string;
  logoKey?: 'gci';
  demoUrl?: string;
  interactiveDemo?: 'gci';
  published: boolean;
  featured?: boolean;
  order: number;
}

export const defaultProjects: PortfolioProject[] = [
  {
    id: 'gci-juridico',
    slug: 'gci-juridico',
    name: 'GCI Jurídico',
    category: 'Sistema de Gestão Web',
    description:
      'Sistema de gestão jurídica desenvolvido para organizar e gerenciar as rotinas operacionais de escritórios de advocacia.',
    problem:
      'Rotinas jurídicas distribuídas em planilhas e controles fragmentados dificultam o acompanhamento de casos, tarefas e prioridades do escritório.',
    solution:
      'Aplicação web sob medida com organização visual de demandas, acompanhamento estruturado das etapas e centralização das informações do escritório.',
    technologies: ['React', 'TypeScript', 'Interface Web Responsiva', 'Gestão Visual'],
    imageUrl: '/assets/images/projects/gci-juridico.webp',
    avifUrl: '/assets/images/projects/gci-juridico.avif',
    logoKey: 'gci',
    interactiveDemo: 'gci',
    published: true,
    featured: true,
    order: 1,
  },
  {
    id: 'dw-engenharia',
    slug: 'dw-engenharia',
    name: 'DW Engenharia',
    category: 'Presença Digital Institucional',
    description:
      'Projeto de presença digital institucional desenvolvido para apresentar a atuação, os serviços e a credibilidade de uma empresa de engenharia.',
    problem:
      'Necessidade de comunicar posicionamento técnico e facilitar o contato comercial de forma clara, profissional e acessível em qualquer dispositivo.',
    solution:
      'Site institucional moderno, estruturado com foco em clareza comercial, identidade corporativa, performance e canais diretos de atendimento.',
    technologies: ['Desenvolvimento Web', 'UI Responsiva', 'SEO Técnico', 'Performance'],
    imageUrl: '/assets/images/projects/dw-engenharia.webp',
    avifUrl: '/assets/images/projects/dw-engenharia.avif',
    published: true,
    featured: true,
    order: 2,
  },
];
