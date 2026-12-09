import { lazy, Suspense, useCallback, useDeferredValue, useMemo, useRef, useState } from 'react';
import { AtmosphericBackdrop } from './components/ui/AtmosphericBackdrop';
import { CustomCursor } from './components/ui/CustomCursor';
import { HudOverlay } from './components/ui/HudOverlay';
import { PanelShell } from './components/ui/PanelShell';
import { Preloader } from './components/ui/Preloader';
import { AboutPanel } from './components/ui/panels/AboutPanel';
import { ContactPanel } from './components/ui/panels/ContactPanel';
import { ServicesPanel } from './components/ui/panels/ServicesPanel';
import { SystemsPanel } from './components/ui/panels/SystemsPanel';
import {
  siteContent,
  type NeuralNodeId,
  type PanelId,
  type SystemItem,
} from './data/content';
import { usePointerTracker } from './hooks/usePointerTracker';
import { useSoundFx } from './hooks/useSoundFx';
import { useTheme } from './hooks/useTheme';

const SceneCanvas = lazy(() =>
  import('./components/canvas/SceneCanvas').then((m) => ({
    default: m.SceneCanvas,
  })),
);

export function App() {
  const { theme, toggleTheme } = useTheme();
  const sound = useSoundFx();
  const readout = useRef<HTMLDivElement>(null);
  const pointerRef = usePointerTracker(readout);

  const [sceneReady, setSceneReady] = useState(false);
  const [preloaderDone, setPreloaderDone] = useState(false);
  const markSceneReady = useCallback(() => setSceneReady(true), []);
  const finishPreloader = useCallback(() => setPreloaderDone(true), []);
  const [activePanel, setActivePanel] = useState<PanelId>(null);
  const activePanelRef = useRef<PanelId>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<NeuralNodeId | null>(null);
  const [systemAccent, setSystemAccent] = useState<string | null>(null);
  const [logoHovered, setLogoHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const [contactPreset, setContactPreset] = useState<{
    type?: string;
    message?: string;
  }>({});

  const hoveredNodeAccent = useMemo(() => {
    if (!hoveredNodeId) return null;
    return (
      siteContent.neuralNodes.find((n) => n.id === hoveredNodeId)
        ?.accentColor ?? null
    );
  }, [hoveredNodeId]);

  const effectiveAccent = systemAccent ?? hoveredNodeAccent;

  const currentMeta = useMemo(() => {
    if (!activePanel) return null;
    if (activePanel === 'contato') {
      return {
        index: '05',
        title: 'Iniciar Projeto',
        subtitle:
          'Descreva seu desafio e continue diretamente no WhatsApp da nossa equipe.',
      };
    }
    const node = siteContent.neuralNodes.find((n) => n.id === activePanel);
    if (!node) return null;
    return {
      index: node.index,
      title: node.panelTitle,
      subtitle: node.panelSubtitle,
    };
  }, [activePanel]);

  const handleSelectPanel = useCallback(
    (next: PanelId) => {
      if (activePanelRef.current !== next) {
        activePanelRef.current = next;
        sound.playPanelToggle(next !== null);
        setActivePanel(next);
      }
      setHoveredNodeId(null);
      setSystemAccent(null);
    },
    [sound],
  );

  const handleLogoHover = useCallback(
    (hovered: boolean) => {
      setLogoHovered(hovered);
      if (hovered) sound.playLogoHover();
    },
    [sound],
  );

  const handleRequestDemo = useCallback(
    (system: SystemItem) => {
      setContactPreset({
        type: 'Solicitar Demo de Sistema',
        message: `Olá! Gostaria de agendar uma demonstração do sistema ${system.name}.`,
      });
      setSystemAccent(null);
      handleSelectPanel('contato');
    },
    [handleSelectPanel],
  );

  const handleRequestQuote = useCallback(
    (projectChip: string, serviceTitle: string) => {
      setContactPreset({
        type: projectChip,
        message: `Olá! Gostaria de solicitar um orçamento para ${serviceTitle}.`,
      });
      handleSelectPanel('contato');
    },
    [handleSelectPanel],
  );

  const isDark = theme === 'dark';
  const activeNodeId: NeuralNodeId | null =
    activePanel && activePanel !== 'contato' ? activePanel : null;

  const scene = useDeferredValue(useMemo(() => ({
    theme,
    panelOpen: activePanel !== null,
    accentColor: effectiveAccent,
    hoveredNodeId,
    activeNodeId,
  }), [theme, activePanel, effectiveAccent, hoveredNodeId, activeNodeId]));

  return (
    <div
      data-panel-open={activePanel !== null ? '' : undefined}
      className={`${preloaderDone ? 'has-custom-cursor' : ''} relative h-dvh w-screen overflow-hidden transition-colors duration-500 ${
        isDark ? 'text-[#F2F5FF]' : 'text-[#0B1024]'
      }`}
    >
      {/* Fundo espacial atmosférico (#050716 + 3 camadas desfocadas respirando + grid 4%) */}
      <AtmosphericBackdrop theme={theme} accentColor={effectiveAccent} />

      {/* Cena WebGL 3D (Seta de Reset chanfrada + Órbitas + Rede Neural Bézier) */}
      <Suspense fallback={null}>
        <SceneCanvas
          {...scene}
          pointerRef={pointerRef}
          sound={sound}
          onLogoHover={handleLogoHover}
          onHoverNode={setHoveredNodeId}
          onSelectNode={handleSelectPanel}
          onDragChange={setIsDragging}
          onSceneReady={markSceneReady}
        />
      </Suspense>

      {/* HUD Superior & Rodapé Direito */}
      <main className="contents">
        <h1 className="sr-only">
          Resets Dev — Desenvolvimento de software, criação de sites
          profissionais, sistemas sob medida e soluções em tecnologia.
        </h1>

        <HudOverlay
          theme={theme}
          onToggleTheme={toggleTheme}
          activePanel={activePanel}
          onSelectPanel={handleSelectPanel}
          readout={readout}
          sound={sound}
        />

        {/* Drawer Glassmorphism flutuante acionado pelos 4 nós neurais ou CTA */}
        <PanelShell
          open={activePanel !== null}
          index={currentMeta?.index ?? ''}
          title={currentMeta?.title ?? ''}
          subtitle={currentMeta?.subtitle ?? ''}
          theme={theme}
          sound={sound}
          onClose={() => handleSelectPanel(null)}
        >
          {activePanel === 'sistemas-web' && (
            <div className="flex flex-col gap-6">
              <ServicesPanel
                theme={theme}
                sound={sound}
                nodeId="sistemas-web"
                onRequestQuote={handleRequestQuote}
              />
              <div>
                <p
                  className={`mb-3 font-mono text-[10px] tracking-[0.2em] uppercase ${
                    isDark ? 'text-white/45' : 'text-black/45'
                  }`}
                >
                  Cases Web em destaque
                </p>
                <SystemsPanel
                  theme={theme}
                  sound={sound}
                  filterIds={['gci-juridico', 'dw-engenharia']}
                  onHoverAccent={setSystemAccent}
                  onRequestDemo={handleRequestDemo}
                />
              </div>
            </div>
          )}

          {activePanel === 'apps-mobile' && (
            <div className="flex flex-col gap-6">
              <ServicesPanel
                theme={theme}
                sound={sound}
                nodeId="apps-mobile"
                onRequestQuote={handleRequestQuote}
              />
              <div>
                <p
                  className={`mb-3 font-mono text-[10px] tracking-[0.2em] uppercase ${
                    isDark ? 'text-white/45' : 'text-black/45'
                  }`}
                >
                  Case Mobile em destaque
                </p>
                <SystemsPanel
                  theme={theme}
                  sound={sound}
                  filterIds={['gci-consulta']}
                  onHoverAccent={setSystemAccent}
                  onRequestDemo={handleRequestDemo}
                />
              </div>
            </div>
          )}

          {activePanel === 'automacao-ia' && (
            <div className="flex flex-col gap-6">
              <ServicesPanel
                theme={theme}
                sound={sound}
                nodeId="automacao-ia"
                onRequestQuote={handleRequestQuote}
              />
              <div>
                <p
                  className={`mb-3 font-mono text-[10px] tracking-[0.2em] uppercase ${
                    isDark ? 'text-white/45' : 'text-black/45'
                  }`}
                >
                  Case de Automação
                </p>
                <SystemsPanel
                  theme={theme}
                  sound={sound}
                  filterIds={['fluxo-chamados']}
                  onHoverAccent={setSystemAccent}
                  onRequestDemo={handleRequestDemo}
                />
              </div>
            </div>
          )}

          {activePanel === 'sobre-cases' && (
            <div className="flex flex-col gap-7">
              <AboutPanel
                theme={theme}
                sound={sound}
                onStartProject={() => handleSelectPanel('contato')}
              />
              <div>
                <p
                  className={`mb-3 font-mono text-[10px] tracking-[0.2em] uppercase ${
                    isDark ? 'text-white/45' : 'text-black/45'
                  }`}
                >
                  Todos os sistemas &amp; cases
                </p>
                <SystemsPanel
                  theme={theme}
                  sound={sound}
                  onHoverAccent={setSystemAccent}
                  onRequestDemo={handleRequestDemo}
                />
              </div>
            </div>
          )}

          {activePanel === 'contato' && (
            <ContactPanel
              theme={theme}
              sound={sound}
              presetType={contactPreset.type}
              presetMessage={contactPreset.message}
            />
          )}
        </PanelShell>
      </main>

      {/* Cursor customizado discreto (desktop) */}
      {preloaderDone && (
        <CustomCursor
          theme={theme}
          logoHovered={logoHovered}
          isDragging={isDragging}
        />
      )}

      {/* Preloader 0% -> 100% */}
      <Preloader
        sceneReady={sceneReady}
        theme={theme}
        onComplete={finishPreloader}
      />
    </div>
  );
}

export default App;
