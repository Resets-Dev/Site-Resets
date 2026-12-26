import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import type { SoundFx } from '../../../hooks/useSoundFx';

const steps = [
  [
    'Entendimento das necessidades',
    'Conversamos sobre seu negócio, os desafios atuais e o que você espera alcançar com a solução.',
  ],
  [
    'Planejamento da solução',
    'Definimos o escopo, as prioridades e a estrutura do projeto em conjunto com você.',
  ],
  [
    'Prototipagem e design',
    'Organizamos os fluxos e desenhamos a interface para que você possa visualizar a experiência antes do desenvolvimento.',
  ],
  [
    'Desenvolvimento',
    'Construímos a solução, conectamos as funcionalidades e integramos os sistemas necessários.',
  ],
  [
    'Testes e validação',
    'Verificamos a experiência em diferentes dispositivos, corrigimos problemas e validamos os fluxos com você.',
  ],
  [
    'Entrega e suporte',
    'Preparamos a publicação ou implantação, orientamos o uso e acompanhamos as necessidades de evolução.',
  ],
] as const;
const stepLabels = [
  'Escuta',
  'Planejamento',
  'Design',
  'Construção',
  'Validação',
  'Entrega',
];

export function ProcessPanel({
  sound,
  onStartProject,
}: {
  sound: SoundFx;
  onStartProject: () => void;
}) {
  const [current, setCurrent] = useState(0);
  function select(index: number) {
    sound.playPanelToggle(true);
    setCurrent(index);
  }
  return (
    <div className="neural-process">
      <ol
        className="process-rail"
        style={
          { '--progress': current / (steps.length - 1) } as React.CSSProperties
        }
      >
        {steps.map(([title], i) => (
          <li key={title}>
            <button
              type="button"
              aria-current={current === i ? 'step' : undefined}
              data-complete={i <= current}
              onClick={() => select(i)}
              aria-label={`${i + 1}. ${title}`}
            >
              {String(i + 1).padStart(2, '0')}
            </button>
            <span className="process-rail-label">{stepLabels[i]}</span>
          </li>
        ))}
      </ol>
      <motion.div
        className="process-step"
        key={current}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <p className="neural-eyebrow">
          Etapa {current + 1} de {steps.length}
        </p>
        <h3>{steps[current][0]}</h3>
        <p>{steps[current][1]}</p>
      </motion.div>
      <div className="process-actions">
        <button
          className="neural-secondary"
          disabled={current === 0}
          onClick={() => select(current - 1)}
        >
          <ArrowLeft size={16} /> Anterior
        </button>
        {current < steps.length - 1 ? (
          <button
            className="neural-primary"
            onClick={() => select(current + 1)}
          >
            Próxima etapa <ArrowRight size={16} />
          </button>
        ) : (
          <button className="neural-primary" onClick={onStartProject}>
            Iniciar projeto <ArrowRight size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
