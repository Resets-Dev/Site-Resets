import { useRef, useState, type RefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { NeuralNodeId } from '../../data/content';
import type { PointerCoords } from '../../hooks/usePointerTracker';
import type { SoundFx } from '../../hooks/useSoundFx';
import type { StudioTheme } from '../../hooks/useTheme';
import { Logo3D } from './Logo3D';
import { NeuralSynapses } from './NeuralSynapses';
import { StudioLights } from './StudioLights';

interface SceneCanvasProps {
  theme: StudioTheme;
  panelOpen: boolean;
  accentColor: string | null;
  hoveredNodeId: NeuralNodeId | null;
  activeNodeId: NeuralNodeId | null;
  pointerRef: RefObject<PointerCoords>;
  sound: SoundFx;
  onLogoHover: (hovered: boolean) => void;
  onHoverNode: (id: NeuralNodeId | null) => void;
  onSelectNode: (id: NeuralNodeId) => void;
  onDragChange: (dragging: boolean) => void;
  onSceneReady: () => void;
}

const DEFAULT_CAMERA_POS = new THREE.Vector3(0, 0, 5.9);

function CameraRig({
  controlsRef,
  isDragging,
  panelOpen,
}: {
  controlsRef: RefObject<OrbitControlsImpl | null>;
  isDragging: boolean;
  panelOpen: boolean;
}) {
  const idleTimer = useRef(0);
  const targetVec = useRef(new THREE.Vector3());
  const originVec = useRef(new THREE.Vector3(0, 0, 0));

  useFrame(({ camera }, delta) => {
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
        controlsRef.current.update();
      }
    }
  });

  return null;
}

export function SceneCanvas({
  theme,
  panelOpen,
  accentColor,
  hoveredNodeId,
  activeNodeId,
  pointerRef,
  sound,
  onLogoHover,
  onHoverNode,
  onSelectNode,
  onDragChange,
  onSceneReady,
}: SceneCanvasProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const arrowStateRef = useRef({
    offsetX: 0,
    offsetY: 0,
    rotX: 0,
    rotY: 0,
    scale: 1,
  });
  const [logoHovered, setLogoHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const handleHoverChange = (next: boolean) => {
    setLogoHovered(next);
    onLogoHover(next);
  };

  return (
    <div
      className="fixed inset-0 z-10 h-dvh w-screen touch-none select-none"
      data-cursor={isDragging ? 'grabbing' : logoHovered ? 'drag' : 'default'}
    >
      <Canvas
        dpr={[1, 2]}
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
        <StudioLights
          theme={theme}
          accentColor={accentColor}
          logoHovered={logoHovered}
        />

        <Logo3D
          theme={theme}
          panelOpen={panelOpen}
          accentColor={accentColor}
          hoveredNodeId={hoveredNodeId}
          pointerRef={pointerRef}
          arrowStateRef={arrowStateRef}
          isDragging={isDragging}
          hovered={logoHovered}
          onHoverChange={handleHoverChange}
          onReady={onSceneReady}
        />

        <NeuralSynapses
          theme={theme}
          panelOpen={panelOpen}
          hoveredNodeId={hoveredNodeId}
          activeNodeId={activeNodeId}
          arrowStateRef={arrowStateRef}
          sound={sound}
          onHoverNode={onHoverNode}
          onSelectNode={onSelectNode}
        />

        <OrbitControls
          ref={controlsRef}
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.055}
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
        <CameraRig
          controlsRef={controlsRef}
          isDragging={isDragging}
          panelOpen={panelOpen}
        />
      </Canvas>
    </div>
  );
}
