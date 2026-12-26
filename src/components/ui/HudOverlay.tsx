import type { RefObject } from 'react';
import {
  ArrowUpRight,
  Moon,
  Move3D,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { siteContent, type PanelId } from '../../data/content';
import type { SoundFx } from '../../hooks/useSoundFx';
import type { StudioTheme } from '../../hooks/useTheme';
import { SocialIcon } from './SocialIcon';

export function HudOverlay({
  theme,
  onToggleTheme,
  activePanel,
  onSelectPanel,
  readout,
  sound,
}: {
  theme: StudioTheme;
  onToggleTheme: () => void;
  activePanel: PanelId;
  onSelectPanel: (id: PanelId) => void;
  readout: RefObject<HTMLDivElement | null>;
  sound: SoundFx;
}) {
  return (
    <div className="neural-hud">
      <header className="neural-header">
        <div className="neural-brand">
          <button
            onClick={() => {
              sound.playClick();
              onSelectPanel(null);
            }}
            aria-label="Resets Dev — voltar à cena central"
          >
            <span className="neural-brand-name">RESETS DEV</span>
            <span className="neural-brand-mode">// NEURAL</span>
          </button>
          <span className="neural-brand-caption">
            <i /> Disponível para projetos
          </span>
          <div ref={readout} className="neural-readout" aria-hidden="true">
            POS X +0.00 · Y +0.00
          </div>
        </div>
        <div className="neural-controls">
          <button
            className="neural-icon-button"
            onClick={sound.toggleMute}
            aria-label={
              sound.muted ? 'Ativar efeitos sonoros' : 'Silenciar som'
            }
            aria-pressed={sound.muted}
          >
            {sound.muted ? <VolumeX size={19} /> : <Volume2 size={19} />}
          </button>
          <button
            className="neural-icon-button"
            onClick={() => {
              sound.playThemeToggle();
              onToggleTheme();
            }}
            aria-label={
              theme === 'dark'
                ? 'Alternar para modo claro'
                : 'Alternar para modo escuro'
            }
          >
            {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          <button
            className="neural-primary neural-hud-cta"
            onClick={() => {
              sound.playClick();
              onSelectPanel(activePanel === 'contato' ? null : 'contato');
            }}
          >
            Iniciar projeto <ArrowUpRight size={17} />
          </button>
        </div>
      </header>
      <footer className="neural-footer">
        <span className="neural-location">
          Manaus, AM · Brasil <a href="/privacidade.html">Privacidade</a>
        </span>
        <div className="neural-footer-signal">
          <span className="neural-desktop-hint">
            <Move3D size={13} /> Arraste a logo 3D
          </span>
          <nav aria-label="Redes sociais" className="neural-socials">
            {siteContent.socialLinks.map((social) => (
              <a
                key={social.id}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                title={social.label}
                onMouseEnter={sound.playHover}
                onClick={sound.playClick}
              >
                <SocialIcon id={social.id} />
              </a>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
