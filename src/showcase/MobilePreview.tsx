import { useState } from 'react';
import { CalendarDays, FileText, MessageCircle, Scale } from 'lucide-react';
import gciLogo from '../assets/showcase/gci.png';
const screens = [
  {
    name: 'Processos',
    icon: Scale,
    title: 'Acompanhe seus processos',
    description: 'Linha do tempo de andamentos',
    rows: [
      'Documentação recebida',
      'Análise do escritório',
      'Aguardando atualização',
    ],
  },
  {
    name: 'Agenda',
    icon: CalendarDays,
    title: 'Agenda de audiências',
    description: 'Consulte compromissos do escritório',
    rows: ['Audiências', 'Próximos compromissos'],
  },
  {
    name: 'Documentos',
    icon: FileText,
    title: 'Documentos',
    description: 'Envio de documentos ao escritório',
    rows: ['Documentos do processo', 'Enviar documento'],
  },
  {
    name: 'Contato',
    icon: MessageCircle,
    title: 'Fale com o escritório',
    description: 'Canal de contato pelo WhatsApp',
    rows: ['Contato com a equipe'],
  },
];
export function MobilePrototype({ compact = false }: { compact?: boolean }) {
  const [active, setActive] = useState(0);
  const item = screens[active];
  return (
    <div className={`phone-mockup ${compact ? 'phone-mockup--compact' : ''}`}>
      <div className="phone-screen">
        <div className="phone-island" />
        <header>
          <img src={gciLogo} alt="" /> GCI Consulta
        </header>
        <div className="phone-body" key={active}>
          <item.icon size={28} />
          <h3>{item.title}</h3>
          <p>{item.description}</p>
          {item.rows.map((row, i) => (
            <div className="phone-row" key={row}>
              <span>{String(i + 1).padStart(2, '0')}</span>
              {row}
            </div>
          ))}
        </div>
        <nav aria-label="Navegação do protótipo">
          {screens.map((screen, i) => (
            <button
              key={screen.name}
              aria-pressed={active === i}
              onClick={() => setActive(i)}
            >
              <screen.icon size={17} />
              {screen.name}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}

export default function MobilePreview() {
  return (
    <div className="mobile-case">
      <div className="mobile-case-copy">
        <img src={gciLogo} alt="GCI" />
        <h2>GCI Consulta</h2>
        <p>
          Portal mobile Android para acompanhar processos, audiências e
          documentos com comunicação direta com o escritório.
        </p>
        <p className="mobile-concept-note">
          Protótipo conceitual de navegação com dados ilustrativos. Interface
          final indisponível neste portfólio.
        </p>
      </div>
      <MobilePrototype />
    </div>
  );
}
