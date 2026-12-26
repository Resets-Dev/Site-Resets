import {
  Component,
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
  type RefObject,
} from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei/core/OrbitControls.js';
import { useReducedMotion } from 'framer-motion';
import * as THREE from 'three';
import { type NeuralNodeId } from '../../data/content';
import logo from '../../assets/brand/resets.png';
import type { PointerCoords } from '../../hooks/usePointerTracker';
import type { StudioTheme } from '../../hooks/useTheme';
import { Logo3D } from './Logo3D';
import { NeuralSynapses } from './NeuralSynapses';
import { SceneLoop } from './SceneLoop';
import { sceneEvents } from './sceneEvents';
import { StudioShadow } from './StudioShadow';
import { StudioLights } from './StudioLights';

type OrbitControlsImpl = ComponentRef<typeof OrbitControls>;

interface SceneCanvasProps {
  theme: StudioTheme;
  panelOpen: boolean;
  activeNodeId: NeuralNodeId | null;
  accentColor: string | null;
  hoveredNodeId: NeuralNodeId | null;
  pointerRef: RefObject<PointerCoords>;
  onLogoHover: (hovered: boolean) => void;
  onDragChange: (dragging: boolean) => void;
  onSceneReady: () => void;
}

const DEFAULT_CAMERA_POS = new THREE.Vector3(0, 0, 5.9);

function CameraRig({
  controlsRef,
  isDragging,
  panelOpen,
  reducedMotion,
}: {
  controlsRef: RefObject<OrbitControlsImpl | null>;
  isDragging: boolean;
  panelOpen: boolean;
  reducedMotion: boolean;
}) {
  const idleTimer = useRef(0);
  const targetVec = useRef(new THREE.Vector3());
  const originVec = useRef(new THREE.Vector3(0, 0, 0));

  useFrame(({ camera }, delta) => {
    if (reducedMotion) {
      camera.position.copy(DEFAULT_CAMERA_POS);
      controlsRef.current?.target.copy(originVec.current);
      camera.lookAt(originVec.current);
      return;
    }
    const dt = Math.min(delta, 0.05);
    if (isDragging) {
      idleTimer.current = 0;
      return;
    }

    idleTimer.current += dt;
    if (idleTimer.current > 2.2) {
      targetVec.current.set(0, 0, panelOpen ? 6.3 : DEFAULT_CAMERA_POS.z);
      camera.position.lerp(targetVec.current, 1 - Math.exp(-1.8 * dt));
      if (controlsRef.current) {
        controlsRef.current.target.lerp(
          originVec.current,
          1 - Math.exp(-2.4 * dt),
        );
        camera.lookAt(controlsRef.current.target);
      }
    }
  });

  return null;
}

class CanvasBoundary extends Component<{
  fallback: ReactNode;
  children: ReactNode;
}> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function StaticScene({ panelOpen, onSceneReady }: SceneCanvasProps) {
  useEffect(onSceneReady, [onSceneReady]);
  return (
    <div className={`neural-static-logo ${panelOpen ? 'is-expanded' : ''}`}>
      <img src={logo} alt="" />
    </div>
  );
}

export const SceneCanvas = memo(function SceneCanvas(props: SceneCanvasProps) {
  const fallback = <StaticScene {...props} />;
  return (
    <CanvasBoundary
      fallback={<div className="fixed inset-0 z-10">{fallback}</div>}
    >
      <WebGLScene {...props} fallback={fallback} />
    </CanvasBoundary>
  );
});

function WebGLScene({
  theme,
  panelOpen,
  activeNodeId,
  accentColor,
  hoveredNodeId,
  pointerRef,
  onLogoHover,
  onDragChange,
  onSceneReady,
  fallback,
}: SceneCanvasProps & { fallback: ReactNode }) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const logoRef = useRef<THREE.Group>(null);
  const [coarsePointer, setCoarsePointer] = useState(
    () => matchMedia('(pointer: coarse)').matches,
  );
  useEffect(() => {
    const query = matchMedia('(pointer: coarse)');
    const sync = () => setCoarsePointer(query.matches);
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);
  const shadowCadence = useRef(1 / 30);
  const [dpr, setDpr] = useState(() =>
    Math.min(2, window.devicePixelRatio || 1),
  );
  const reducedMotion = Boolean(useReducedMotion());
  const [contextRevision, setContextRevision] = useState(0);
  const refreshLighting = useCallback(
    () => setContextRevision((revision) => revision + 1),
    [],
  );
  const [unavailable, setUnavailable] = useState(false);
  const [logoHovered, setLogoHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const latestHover = useRef(false);
  const handleHoverChange = (next: boolean) => {
    if (latestHover.current === next) return;
    latestHover.current = next;
    setLogoHovered(next);
    onLogoHover(next);
  };

  return (
    <div
      className="fixed inset-0 z-10 h-dvh w-screen touch-none select-none"
      data-webgl-available={!unavailable ? 'true' : 'false'}
      data-cursor={isDragging ? 'grabbing' : logoHovered ? 'drag' : 'default'}
    >
      <Canvas
        frameloop="never"
        events={sceneEvents}
        dpr={dpr}
        style={unavailable ? { visibility: 'hidden' } : undefined}
        camera={{ position: [0, 0, 5.9], fov: 38, near: 0.1, far: 50 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
          onSceneReady();
        }}
      >
        <SceneLoop
          onUnavailable={setUnavailable}
          onRestored={refreshLighting}
          onDpr={setDpr}
          shadowCadence={shadowCadence}
        />
        <StudioLights
          key={contextRevision}
          theme={theme}
          accentColor={accentColor}
          logoHovered={logoHovered}
          pointerRef={pointerRef}
          reducedMotion={reducedMotion}
        />

        <Logo3D
          logoRef={logoRef}
          reducedMotion={reducedMotion}
          theme={theme}
          panelOpen={panelOpen}
          accentColor={accentColor}
          hoveredNodeId={hoveredNodeId}
          pointerRef={pointerRef}
          isDragging={isDragging}
          hovered={logoHovered}
          onHoverChange={handleHoverChange}
          onReady={onSceneReady}
        />

        <NeuralSynapses
          activeNodeId={activeNodeId}
          theme={theme}
          reducedMotion={reducedMotion}
          panelOpen={panelOpen}
          hoveredNodeId={hoveredNodeId}
          logoRef={logoRef}
        />

        <OrbitControls
          ref={controlsRef}
          enabled={!coarsePointer && !panelOpen && !reducedMotion}
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={isDragging ? 0.24 : 0.09}
          rotateSpeed={0.85}
          onStart={() => {
            setIsDragging(true);
            onDragChange(true);
          }}
          onEnd={() => {
            setIsDragging(false);
            onDragChange(false);
          }}
        />
        <StudioShadow
          dark={theme === 'dark'}
          dragging={isDragging}
          cadence={shadowCadence}
        />
        <CameraRig
          controlsRef={controlsRef}
          isDragging={isDragging}
          panelOpen={panelOpen}
          reducedMotion={reducedMotion}
        />
      </Canvas>
      {unavailable && fallback}
    </div>
  );
}
