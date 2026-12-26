import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
  type RefObject,
} from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { hasCustomLogoModel } from 'virtual:resets-media';
import { siteContent, type NeuralNodeId } from '../../data/content';
import type { PointerCoords } from '../../hooks/usePointerTracker';
import type { StudioTheme } from '../../hooks/useTheme';
import { ProceduralLogo } from './ProceduralLogo';

interface Logo3DProps {
  logoRef: RefObject<THREE.Group | null>;
  reducedMotion: boolean;
  theme: StudioTheme;
  panelOpen: boolean;
  accentColor: string | null;
  hoveredNodeId: NeuralNodeId | null;
  pointerRef: RefObject<PointerCoords>;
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

const CustomGltfLogo = lazy(() => import('./CustomGltfLogo'));

export function Logo3D({
  logoRef,
  reducedMotion,
  theme,
  panelOpen,
  accentColor,
  hoveredNodeId,
  pointerRef,
  isDragging,
  hovered,
  onHoverChange,
  onReady,
}: Logo3DProps) {
  const outerGroupRef = useRef<THREE.Group>(null);
  const floatGroupRef = logoRef;
  const viewport = useThree((state) => state.viewport);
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
    const dt = Math.min(delta, 0.12);
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    const isMobile = state.size.width < 768;
    const isShort = state.size.height < 640;

    if (outerGroupRef.current) {
      const targetX = panelOpen
        ? isMobile
          ? viewport.width * 0.4
          : -viewport.width * 0.32
        : 0;
      const targetY = panelOpen
        ? isMobile
          ? viewport.height * 0.42
          : 0.35
        : isMobile
          ? 0.05
          : 0;
      const targetZ = panelOpen ? (isMobile ? -0.9 : -0.3) : 0;

      const baseScale = isMobile
        ? Math.min(isShort ? 0.35 : 0.44, viewport.width * 0.22)
        : Math.min(
            state.size.width <= 1050 ? 0.74 : 0.93,
            viewport.width * 0.14,
          );
      const panelScale = panelOpen ? (isMobile ? 0.38 : 0.47) : 1.0;
      const hoverScale = hovered && !isDragging ? 1.065 : 1.0;
      const targetScale = baseScale * panelScale * hoverScale;

      const posEase = reducedMotion
        ? 1
        : 1 - Math.exp(-(isMobile && panelOpen ? 8.6 : 5.2) * dt);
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
        reducedMotion
          ? 1
          : 1 - Math.exp(-(isMobile && panelOpen ? 10 : 7) * dt),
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
      let desiredRotX = isDragging || reducedMotion ? 0 : -ptr.ny * 0.24;
      let desiredRotY = isDragging || reducedMotion ? 0 : ptr.nx * 0.32;

      if (hoveredNode && !isDragging && !reducedMotion) {
        desiredRotX = hoveredNode.tiltTarget[0];
        desiredRotY = hoveredNode.tiltTarget[1];
      }

      const idleSpinY = hoveredNode ? 0 : Math.sin(t * 0.48) * 0.14;
      const idleRollZ = reducedMotion ? 0 : Math.cos(t * 0.36) * 0.04;

      const directInput = !reducedMotion && !isDragging && !hoveredNode;
      const rotEase = 1 - Math.exp(-(directInput ? 11 : 5) * dt);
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
        1 - Math.exp(-5 * dt),
      );
    }
  });

  const fallback = (
    <ProceduralLogo
      reducedMotion={reducedMotion}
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
