import { services, type ServiceKey } from '../config/services';

export interface QuoteDraft {
  service: ServiceKey;
  answers: readonly string[];
  contactName: string;
  company: string;
  phone: string;
  city: string;
  description: string;
  timeline: string;
  budgetRange: string;
  referenceUrl: string;
  attachmentName: string;
}

export const TIMELINE_OPTIONS = [
  'Urgente (o quanto antes)',
  'Em até 15 dias',
  'Entre 30 e 60 dias',
  'Sem pressa / a definir',
] as const;

export const BUDGET_OPTIONS = [
  'Prefiro não informar agora',
  'Até R$ 2.500',
  'De R$ 2.500 a R$ 7.500',
  'De R$ 7.500 a R$ 15.000',
  'Acima de R$ 15.000',
] as const;

export function formatPhoneBR(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10)
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function quoteMessage(draft: QuoteDraft): string {
  const { name, questions } = services[draft.service];
  const lines = [
    `Olá! Gostaria de solicitar um orçamento para *${name}*.`,
    '',
    `Nome: ${draft.contactName.trim()}`,
  ];

  if (draft.company.trim()) lines.push(`Empresa: ${draft.company.trim()}`);
  lines.push(`WhatsApp / Telefone: ${draft.phone.trim()}`);
  lines.push(`Cidade: ${draft.city.trim()}`);

  const answered = questions
    .map(([question], index) =>
      draft.answers[index] ? `${question} ${draft.answers[index]}` : null,
    )
    .filter(Boolean) as string[];

  if (answered.length > 0) {
    lines.push('', ...answered);
  }

  if (draft.description.trim()) {
    lines.push('', `Necessidade: ${draft.description.trim()}`);
  }

  lines.push('', `Prazo desejado: ${draft.timeline}`);

  if (
    draft.budgetRange &&
    draft.budgetRange !== 'Prefiro não informar agora'
  ) {
    lines.push(`Faixa de investimento: ${draft.budgetRange}`);
  }

  if (draft.referenceUrl.trim()) {
    lines.push(`Link de referência: ${draft.referenceUrl.trim()}`);
  }

  if (draft.attachmentName.trim()) {
    lines.push(
      `Arquivo de referência (enviar na conversa): ${draft.attachmentName.trim()}`,
    );
  }

  return lines.join('\n');
}
