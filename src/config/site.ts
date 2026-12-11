export const siteUrl = 'https://resets.dev.br';

export const companySocialLinks = {
  linkedin: 'https://www.linkedin.com/company/resets-dev/',
  instagram: 'https://www.instagram.com/resets.dev/',
  facebook: 'https://www.facebook.com/profile.php?id=61597546102934',
  github: 'https://github.com/Resets-Dev',
} as const;

export const founderInstagram = {
  'pedro-lins': 'https://www.instagram.com/pedrolinsdev/',
  'marcos-gusttavo': 'https://www.instagram.com/m4.gustta/',
} as const;

export const site = {
  brandName: 'Resets',
  legalName: 'Resets Informática',
  tagline: 'Transformamos desafios tecnológicos em soluções inteligentes.',
  location: 'Manaus, AM · Brasil',
  home: {
    title:
      'Resets Dev — Desenvolvimento de Software, Sites, Sistemas e Soluções em Tecnologia',
    description:
      'Resets Dev: desenvolvimento de software, criação de sites profissionais, sistemas sob medida, infraestrutura de redes, hardware e segurança eletrônica em Manaus.',
    canonical: `${siteUrl}/`,
  },
  quote: {
    title: 'Solicitar Orçamento — Resets',
    description:
      'Descreva seu projeto ou necessidade tecnológica em etapas simples e receba um atendimento direcionado da Resets em Manaus.',
    canonical: `${siteUrl}/orcamento.html`,
  },
  privacy: {
    title: 'Política de Privacidade — Resets',
    description:
      'Saiba como a Resets trata seus dados de contato e solicitações de orçamento conforme a LGPD.',
    canonical: `${siteUrl}/privacidade.html`,
  },
  admin: {
    title: 'Painel Administrativo e CRM — Resets',
    description: 'Área restrita de gestão comercial, projetos e depoimentos da Resets.',
    canonical: `${siteUrl}/admin.html`,
    noIndex: true,
  },
};

export const homePath = '/index.html';
export const quotePath = '/orcamento.html';
export const privacyPath = '/privacidade.html';
export const adminPath = '/admin.html';

export const contact = {
  whatsapp: '5592985129159',
  phone: '(92) 98512-9159',
  email: 'resets.dev@gmail.com',
  instagram: companySocialLinks.instagram,
  instagramHandle: '@resets.dev',
  city: 'Manaus',
  region: 'AM',
  country: 'BR',
  introMessage:
    'Olá! Gostaria de conversar sobre uma solução tecnológica para minha empresa.',
};

export const founders = [
  {
    id: 'pedro-lins',
    name: 'Pedro Lins',
    role: 'Cofundador da Resets',
    education: 'Engenharia da Computação · CEUNI-FAMETRO',
    bio: 'Engenheiro da Computação com atuação em desenvolvimento web full-stack e mobile Android nativo, aliado à experiência em infraestrutura de TI, administração de servidores Windows Server, redes corporativas e suporte a sistemas críticos. Lidera a arquitetura e o desenvolvimento de soluções digitais sob medida na Resets.',
    specialties: [
      'React & TypeScript',
      'Node.js & PostgreSQL',
      'Android (Kotlin · Compose)',
      'Servidores & Redes',
    ],
    focus: 'Desenvolvimento de Sistemas, Web, Mobile & Arquitetura',
    github: 'https://github.com/pedrolinsdev',
    instagram: founderInstagram['pedro-lins'],
    githubLabel: 'github.com/pedrolinsdev',
    mediaKey: 'pedro' as const,
  },
  {
    id: 'marcos-gusttavo',
    name: 'Marcos Gusttavo',
    role: 'Cofundador da Resets',
    education: 'Engenharia da Computação · Centro Universitário Fametro',
    bio: 'Engenheiro da Computação com experiência em infraestrutura de TI, redes de computadores, diagnóstico e manutenção de hardware, backup e recuperação de dados, suporte técnico em operações críticas e desenvolvimento de software. Atua na gestão técnica, qualidade operacional e evolução contínua da Resets.',
    specialties: [
      'Redes & Infraestrutura',
      'Hardware & Diagnóstico',
      'Backup & Suporte Técnico',
      'Python, C# & Web',
    ],
    focus: 'Infraestrutura, Hardware, Gestão Técnica & Suporte',
    github: 'https://github.com/Gusttav0k',
    instagram: founderInstagram['marcos-gusttavo'],
    githubLabel: 'github.com/Gusttav0k',
    mediaKey: 'marcos' as const,
  },
] as const;
