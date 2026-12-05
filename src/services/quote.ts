import { services, type ServiceKey } from '../config/services';

export function quoteMessage(
  service: ServiceKey,
  answers: readonly string[],
  details: string,
) {
  const { name, questions } = services[service];
  const lines = [
    'Olá! Gostaria de um orçamento para ' + name + '.',
    '',
    ...questions.map(([question], index) => question + ' ' + answers[index]),
  ];
  if (details.trim()) lines.push('', 'Detalhes: ' + details.trim());
  return lines.join('\n');
}
