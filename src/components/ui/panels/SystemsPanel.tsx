import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { siteContent, type SystemItem } from '../../../data/content';
import type { SoundFx } from '../../../hooks/useSoundFx';
import type { StudioTheme } from '../../../hooks/useTheme';

interface SystemsPanelProps {
  theme: StudioTheme;
  sound: SoundFx;
  filterIds?: string[];
  onRequestDemo: (system: SystemItem) => void;
}

export function SystemsPanel({
  sound,
  filterIds,
  onRequestDemo,
}: SystemsPanelProps) {
  const items = filterIds
    ? siteContent.systems.filter((s) => filterIds.includes(s.id))
    : siteContent.systems;
  return (
    <div className="systems-index">
      {items.map((system) => (
        <motion.article
          key={system.id}
          className="systems-index-row"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          onMouseEnter={sound.playHover}
        >
          <div className="systems-index-id">
            <i style={{ background: system.accentColor }} />
            {system.code}
          </div>
          <div>
            <p className="neural-eyebrow">{system.category}</p>
            <h3>{system.name}</h3>
            <p>{system.problemSolved}</p>
            <p className="project-stack">{system.stack.join(' · ')}</p>
            <div className="project-actions">
              {system.url && (
                <a
                  href={system.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={sound.playClick}
                >
                  Visitar site <ArrowUpRight size={15} />
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onRequestDemo(system);
                }}
              >
                Solicitar demonstração <ArrowUpRight size={15} />
              </button>
            </div>
          </div>
        </motion.article>
      ))}
    </div>
  );
}
