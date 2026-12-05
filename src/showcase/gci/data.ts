export type Client = { id: string; name: string; email: string; city: string };
export type Stage = 'Triagem' | 'Em andamento' | 'Concluído';
export type Case = {
  id: string;
  title: string;
  client: string;
  area: string;
  stage: Stage;
  summary: string;
};

export const stages: Stage[] = ['Triagem', 'Em andamento', 'Concluído'];

export const initialClients: Client[] = [
  {
    id: 'C-001',
    name: 'Aurora Comércio (fictícia)',
    email: 'aurora@example.invalid',
    city: 'Manaus, AM',
  },
  {
    id: 'C-002',
    name: 'Horizonte Serviços (fictícia)',
    email: 'horizonte@example.invalid',
    city: 'Manaus, AM',
  },
  {
    id: 'C-003',
    name: 'Rio Claro Projetos (fictícia)',
    email: 'rioclaro@example.invalid',
    city: 'Iranduba, AM',
  },
];
export const initialCases: Case[] = [
  {
    id: 'DEMO-001',
    title: 'Revisão de contrato',
    client: 'C-001',
    area: 'Cível',
    stage: 'Triagem',
    summary:
      'Revisar as cláusulas do contrato simulado e separar os pontos para conferência.',
  },
  {
    id: 'DEMO-002',
    title: 'Análise de documentação',
    client: 'C-002',
    area: 'Administrativo',
    stage: 'Em andamento',
    summary:
      'Conferir os documentos fictícios e preparar uma lista de pendências.',
  },
  {
    id: 'DEMO-003',
    title: 'Conferência de termo',
    client: 'C-003',
    area: 'Trabalhista',
    stage: 'Concluído',
    summary: 'A conferência do termo demonstrativo foi concluída.',
  },
  {
    id: 'DEMO-004',
    title: 'Organização de anexos',
    client: 'C-001',
    area: 'Cível',
    stage: 'Em andamento',
    summary:
      'Organizar os anexos fictícios da pasta do processo e revisar a documentação.',
  },
];

export function matches(query: string, ...fields: string[]) {
  const normalize = (value: string) =>
    value
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase();
  return normalize(fields.join(' ')).includes(normalize(query.trim()));
}
