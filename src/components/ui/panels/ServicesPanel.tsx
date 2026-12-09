import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, ChevronDown } from 'lucide-react';
import { siteContent, type NeuralNodeId } from '../../../data/content';
import type { SoundFx } from '../../../hooks/useSoundFx';
import type { StudioTheme } from '../../../hooks/useTheme';

interface ServicesPanelProps {
  theme: StudioTheme;
  sound: SoundFx;
  nodeId?: NeuralNodeId;
  onRequestQuote: (projectChip: string, serviceTitle: string) => void;
}

export function ServicesPanel({
  theme,
  sound,
  nodeId,
  onRequestQuote,
}: ServicesPanelProps) {
  const items = nodeId
    ? siteContent.services.filter((s) => s.nodeId === nodeId)
    : siteContent.services;
  const [openId, setOpenId] = useState<string>(items[0]?.id ?? '');
  const isDark = theme === 'dark';

  return (
    <div className="flex flex-col gap-3">
      {items.map((service, idx) => {
        const isOpen = openId === service.id;

        return (
          <motion.div
            key={service.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: idx * 0.05,
              type: 'spring',
              stiffness: 320,
              damping: 28,
            }}
            className={`overflow-hidden rounded-xl border transition-colors ${
              isOpen
                ? isDark
                  ? 'border-white/30 bg-white/[0.06]'
                  : 'border-black/25 bg-black/[0.05]'
                : isDark
                  ? 'border-white/10 bg-white/[0.025] hover:border-white/22'
                  : 'border-black/10 bg-black/[0.02] hover:border-black/22'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setOpenId(isOpen ? '' : service.id);
              }}
              onMouseEnter={sound.playHover}
              aria-expanded={isOpen}
              className="flex w-full items-start justify-between gap-3 p-4 text-left sm:p-5"
            >
              <div className="flex items-start gap-3">
                <span
                  className={`mt-0.5 font-mono text-[11px] tracking-[0.14em] ${
                    isDark ? 'text-white/45' : 'text-black/45'
                  }`}
                >
                  {service.code}
                </span>
                <div>
                  <h3 className="font-display text-base font-semibold leading-snug tracking-tight sm:text-[17px]">
                    {service.title}
                  </h3>
                  <p
                    className={`mt-1 text-xs leading-relaxed ${
                      isDark ? 'text-white/55' : 'text-black/55'
                    }`}
                  >
                    {service.subtitle}
                  </p>
                </div>
              </div>
              <ChevronDown
                size={16}
                className={`mt-1 shrink-0 opacity-60 transition-transform duration-300 ${
                  isOpen ? 'rotate-180 opacity-100' : ''
                }`}
              />
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div
                    className={`border-t px-4 pt-4 pb-5 sm:px-5 ${
                      isDark ? 'border-white/10' : 'border-black/10'
                    }`}
                  >
                    <p
                      className={`text-xs leading-relaxed sm:text-[13px] ${
                        isDark ? 'text-white/75' : 'text-black/75'
                      }`}
                    >
                      {service.description}
                    </p>

                    <p
                      className={`mt-4 font-mono text-[10px] tracking-[0.18em] uppercase ${
                        isDark ? 'text-white/45' : 'text-black/45'
                      }`}
                    >
                      Entregáveis principais
                    </p>

                    <ul className="mt-2.5 flex flex-col gap-2">
                      {service.deliverables.map((item) => (
                        <li
                          key={item}
                          className={`flex items-start gap-2 text-xs leading-relaxed ${
                            isDark ? 'text-white/80' : 'text-black/80'
                          }`}
                        >
                          <Check
                            size={14}
                            className="mt-0.5 shrink-0 opacity-70"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5">
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          onRequestQuote(service.projectChip, service.title);
                        }}
                        onMouseEnter={sound.playHover}
                        className={`inline-flex w-full items-center justify-center gap-1.5 rounded-full border px-4 py-2.5 font-mono text-[11px] font-semibold tracking-[0.14em] uppercase transition-all sm:w-auto ${
                          isDark
                            ? 'border-white/25 bg-[#F2F2F0] text-[#0A0A0A] hover:bg-white'
                            : 'border-black/25 bg-[#0A0A0A] text-[#F2F2F0] hover:bg-black/85'
                        }`}
                      >
                        <span>SOLICITAR ORÇAMENTO</span>
                        <ArrowUpRight size={13} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}
