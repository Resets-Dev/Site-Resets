import {
  lazy,
  Suspense,
  useCallback,
  useDeferredValue,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, LayoutGroup } from 'framer-motion';
import { AtmosphericBackdrop } from './components/ui/AtmosphericBackdrop';
import { CustomCursor } from './components/ui/CustomCursor';
import { HudOverlay } from './components/ui/HudOverlay';
import { NeuralNavigation } from './components/ui/NeuralNavigation';
import { PanelShell } from './components/ui/PanelShell';
import { Preloader } from './components/ui/Preloader';
import { AboutPanel } from './components/ui/panels/AboutPanel';
import { ContactPanel } from './components/ui/panels/ContactPanel';
import { ProcessPanel } from './components/ui/panels/ProcessPanel';
import { ProjectExperience } from './components/ui/panels/ProjectExperience';
import { SystemsPanel } from './components/ui/panels/SystemsPanel';
import {
  siteContent,
  type NeuralNodeId,
  type PanelId,
  type SystemItem,
} from './data/content';
import { usePointerTracker } from './hooks/usePointerTracker';
import { useDeviceMotion } from './hooks/useDeviceMotion';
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
  const device = useDeviceMotion(pointerRef, activePanel === null);
  const activeNode = siteContent.neuralNodes.find(
    (node) => node.id === activePanel,
  );
  const accent =
    systemAccent ??
    siteContent.neuralNodes.find((node) => node.id === hoveredNodeId)
      ?.accentColor ??
    activeNode?.accentColor ??
    null;
  const origin = useRef<HTMLElement | null>(null);
  const originCorner = useRef<string | undefined>(undefined);
  const handleSelectPanel = useCallback(
    (next: PanelId) => {
      if (activePanelRef.current === next) return;
      if (activePanelRef.current === null) {
        origin.current =
          document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
        originCorner.current = origin.current?.dataset.corner;
      }
      activePanelRef.current = next;
      if (next === 'sistemas-web' || next === 'apps-mobile') sound.playExpand();
      else sound.playPanelToggle(next !== null);
      setActivePanel(next);
      setHoveredNodeId(null);
      setSystemAccent(null);
      if (next === null)
        window.setTimeout(() => {
          if (activePanelRef.current !== null) return;
          const target = origin.current;
          if (target?.isConnected) target.focus({ preventScroll: true });
          else if (originCorner.current)
            document
              .querySelector<HTMLElement>(
                `[data-corner="${originCorner.current}"]`,
              )
              ?.focus({ preventScroll: true });
        }, 300);
    },
    [sound],
  );
  const openContact = useCallback(() => {
    const current = activePanelRef.current;
    setContactPreset(
      current === 'sistemas-web'
        ? { type: 'Sistema Web Sob Medida' }
        : current === 'apps-mobile'
          ? { type: 'Aplicativo Mobile' }
          : {},
    );
    handleSelectPanel('contato');
  }, [handleSelectPanel]);
  const handleRequestDemo = useCallback(
    (system: SystemItem) => {
      setContactPreset({
        type: 'Solicitar Demo de Sistema',
        message: `Olá! Gostaria de agendar uma demonstração do sistema ${system.name}.`,
      });
      handleSelectPanel('contato');
    },
    [handleSelectPanel],
  );
  const handleRequestQuote = useCallback(
    (type: string, title: string) => {
      setContactPreset({
        type,
        message: `Olá! Gostaria de solicitar um orçamento para ${title}.`,
      });
      handleSelectPanel('contato');
    },
    [handleSelectPanel],
  );
  const handleLogoHover = useCallback(
    (hovered: boolean) => {
      setLogoHovered(hovered);
      if (hovered) sound.playLogoHover();
    },
    [sound],
  );
  const scene = useDeferredValue(
    useMemo(
      () => ({
        theme,
        panelOpen: activePanel !== null,
        activeNodeId: activeNode?.id ?? null,
        accentColor:
          systemAccent ??
          siteContent.neuralNodes.find((node) => node.id === hoveredNodeId)
            ?.accentColor ??
          null,
        hoveredNodeId,
      }),
      [theme, activePanel, activeNode, systemAccent, hoveredNodeId],
    ),
  );
  return (
    <div
      className={`neural-app ${preloaderDone ? 'has-custom-cursor' : ''}`}
      data-panel-open={activePanel !== null ? '' : undefined}
    >
      <AtmosphericBackdrop theme={theme} accentColor={accent} />
      <Suspense fallback={null}>
        <SceneCanvas
          {...scene}
          pointerRef={pointerRef}
          onLogoHover={handleLogoHover}
          onDragChange={setIsDragging}
          onSceneReady={markSceneReady}
        />
      </Suspense>
      <main className="contents">
        <HudOverlay
          theme={theme}
          onToggleTheme={toggleTheme}
          activePanel={activePanel}
          onSelectPanel={(panel) =>
            panel === 'contato' ? openContact() : handleSelectPanel(panel)
          }
          readout={readout}
          sound={sound}
        />
        <LayoutGroup>
          <AnimatePresence initial={false}>
            {!activePanel && (
              <NeuralNavigation
                key="home"
                onSelect={handleSelectPanel}
                onHover={setHoveredNodeId}
                sound={sound}
                pointer={pointerRef}
                device={device}
              />
            )}
          </AnimatePresence>
          <PanelShell
            open={activePanel !== null}
            panelId={activePanel}
            index={activeNode?.index ?? ''}
            title={activeNode?.panelTitle ?? 'Iniciar projeto'}
            subtitle={
              activeNode?.panelSubtitle ??
              'Descreva seu desafio e converse diretamente com nossa equipe.'
            }
            theme={theme}
            sound={sound}
            onClose={() => handleSelectPanel(null)}
          >
            {(activePanel === 'sistemas-web' ||
              activePanel === 'apps-mobile') && (
              <ProjectExperience
                key={activePanel}
                isMobile={activePanel === 'apps-mobile'}
                sound={sound}
                onRequestQuote={handleRequestQuote}
                onRequestDemo={handleRequestDemo}
              />
            )}
            {activePanel === 'como-trabalhamos' && (
              <ProcessPanel sound={sound} onStartProject={openContact} />
            )}
            {activePanel === 'sobre-cases' && (
              <div className="flex flex-col gap-7">
                <AboutPanel
                  theme={theme}
                  sound={sound}
                  onStartProject={openContact}
                />
                <section>
                  <h3 className="neural-eyebrow mb-3">Sistemas e projetos</h3>
                  <SystemsPanel
                    theme={theme}
                    sound={sound}
                    onHoverAccent={setSystemAccent}
                    onRequestDemo={handleRequestDemo}
                  />
                </section>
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
        </LayoutGroup>
      </main>
      {preloaderDone && (
        <CustomCursor
          theme={theme}
          logoHovered={logoHovered}
          isDragging={isDragging}
        />
      )}
      <Preloader
        sceneReady={sceneReady}
        theme={theme}
        onComplete={finishPreloader}
      />
    </div>
  );
}
export default App;
