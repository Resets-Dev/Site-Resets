import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
  type RefObject,
} from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { hasCustomLogoModel } from 'virtual:resets-media';
import { siteContent, type NeuralNodeId } from '../../data/content';
import type { PointerCoords } from '../../hooks/usePointerTracker';
import type { StudioTheme } from '../../hooks/useTheme';
import { ProceduralLogo } from './ProceduralLogo';

interface Logo3DProps {
  theme: StudioTheme;
  panelOpen: boolean;
  accentColor: string | null;
  hoveredNodeId: NeuralNodeId | null;
  pointerRef: RefObject<PointerCoords>;
  arrowStateRef: RefObject<{
    offsetX: number;
    offsetY: number;
    rotX: number;
    rotY: number;
    scale: number;
  }>;
  isDragging: boolean;
  hovered: boolean;
  onHoverChange: (hovered: boolean) => void;
  onReady?: () => void;
}

class ModelErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function CustomGltfLogo({ url }: { url: string }) {
  const { scene } = useGLTF(url);

  const normalized = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxAxis = Math.max(size.x, size.y, size.z) || 1;
    const scale = 2.35 / maxAxis;
    clone.scale.setScalar(scale);
    clone.position.copy(center).multiplyScalar(-scale);
    return clone;
  }, [scene]);

  return <primitive object={normalized} />;
}

export function Logo3D({
  theme,
  panelOpen,
  accentColor,
  hoveredNodeId,
  pointerRef,
  arrowStateRef,
  isDragging,
  hovered,
  onHoverChange,
  onReady,
}: Logo3DProps) {
  const outerGroupRef = useRef<THREE.Group>(null);
  const floatGroupRef = useRef<THREE.Group>(null);
  const { viewport } = useThree();
  const readyFired = useRef(false);

  const hoveredNode = useMemo(
    () => siteContent.neuralNodes.find((n) => n.id === hoveredNodeId) ?? null,
    [hoveredNodeId],
  );

  useEffect(() => {
    if (!readyFired.current) {
      readyFired.current = true;
      onReady?.();
    }
  }, [onReady]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const isMobile = viewport.width < 5.4;

    if (outerGroupRef.current) {
      const targetX = panelOpen ? (isMobile ? 0 : -viewport.width * 0.22) : 0;
      const targetY = panelOpen && isMobile ? 0.3 : 0;
      const targetZ = panelOpen ? (isMobile ? -0.9 : -0.3) : 0;

      const baseScale = isMobile ? 0.66 : 0.94;
      const panelScale = panelOpen ? (isMobile ? 0.78 : 0.92) : 1.0;
      const hoverScale = hovered && !isDragging ? 1.065 : 1.0;
      const targetScale = baseScale * panelScale * hoverScale;

      const posEase = 1 - Math.exp(-5.2 * dt);
      outerGroupRef.current.position.x = THREE.MathUtils.lerp(
        outerGroupRef.current.position.x,
        targetX,
        posEase,
      );
      outerGroupRef.current.position.y = THREE.MathUtils.lerp(
        outerGroupRef.current.position.y,
        targetY,
        posEase,
      );
      outerGroupRef.current.position.z = THREE.MathUtils.lerp(
        outerGroupRef.current.position.z,
        targetZ,
        posEase,
      );

      const nextScale = THREE.MathUtils.lerp(
        outerGroupRef.current.scale.x,
        targetScale,
        1 - Math.exp(-7 * dt),
      );
      outerGroupRef.current.scale.setScalar(nextScale);
    }

    if (floatGroupRef.current) {
      const floatSpeed = hovered ? 1.7 : 0.95;
      const floatAmp = hovered ? 0.11 : 0.075;
      const targetFloatY = Math.sin(t * floatSpeed) * floatAmp;

      floatGroupRef.current.position.y = THREE.MathUtils.lerp(
        floatGroupRef.current.position.y,
        targetFloatY,
        1 - Math.exp(-6 * dt),
      );

      // Inclinação suave: quando um nó neural está em hover, inclina na direção dele;
      // caso contrário, acompanha o mouse com inércia (parallax)
      const ptr = pointerRef.current;
      let desiredRotX = isDragging ? 0 : -ptr.ny * 0.24;
      let desiredRotY = isDragging ? 0 : ptr.nx * 0.32;

      if (hoveredNode && !isDragging) {
        desiredRotX = hoveredNode.tiltTarget[0];
        desiredRotY = hoveredNode.tiltTarget[1];
      }

      const idleSpinY = hoveredNode ? 0 : Math.sin(t * 0.48) * 0.14;
      const idleRollZ = Math.cos(t * 0.36) * 0.04;

      const rotEase = 1 - Math.exp(-5.0 * dt);
      floatGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        floatGroupRef.current.rotation.x,
        desiredRotX,
        rotEase,
      );
      floatGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        floatGroupRef.current.rotation.y,
        desiredRotY + idleSpinY,
        rotEase,
      );
      floatGroupRef.current.rotation.z = THREE.MathUtils.lerp(
        floatGroupRef.current.rotation.z,
        idleRollZ,
        rotEase,
      );

      // Compartilha pose em tempo real com as sinapses neurais 3D
      if (arrowStateRef.current && outerGroupRef.current) {
        arrowStateRef.current.offsetX = outerGroupRef.current.position.x;
        arrowStateRef.current.offsetY =
          outerGroupRef.current.position.y + floatGroupRef.current.position.y;
        arrowStateRef.current.rotX = floatGroupRef.current.rotation.x;
        arrowStateRef.current.rotY = floatGroupRef.current.rotation.y;
        arrowStateRef.current.scale = outerGroupRef.current.scale.x;
      }
    }
  });

  const fallback = (
    <ProceduralLogo
      theme={theme}
      hovered={hovered}
      accentColor={accentColor}
    />
  );

  return (
    <group ref={outerGroupRef}>
      <group
        ref={floatGroupRef}
        onPointerOver={(event) => {
          event.stopPropagation();
          onHoverChange(true);
        }}
        onPointerOut={(event) => {
          event.stopPropagation();
          onHoverChange(false);
        }}
      >
        {hasCustomLogoModel ? (
          <ModelErrorBoundary fallback={fallback}>
            <Suspense fallback={fallback}>
              <CustomGltfLogo url={siteContent.brand.logoModelPath} />
            </Suspense>
          </ModelErrorBoundary>
        ) : (
          fallback
        )}
      </group>
    </group>
  );
}
