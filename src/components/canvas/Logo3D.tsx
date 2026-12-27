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
import type { SceneLayout } from './useSceneLayout';
import { ProceduralLogo } from './ProceduralLogo';

interface Logo3DProps {
  logoRef: RefObject<THREE.Group | null>;
  sceneLayout: RefObject<SceneLayout>;
  quality: RefObject<number>;
  coarsePointer: boolean;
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
  sceneLayout,
  quality,
  coarsePointer,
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
  const projected = useMemo(() => new THREE.Vector3(), []);
  const depth = useMemo(() => new THREE.Vector3(), []);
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
    const isMobile =
      state.size.width < 768 || (coarsePointer && state.size.width <= 1050);
    const isShort = state.size.height < 640;

    if (outerGroupRef.current) {
      const returnOrigin = sceneLayout.current.returnOrigin;
      if (isMobile && !panelOpen && returnOrigin) {
        sceneLayout.current.returnOrigin = null;
        const outer = outerGroupRef.current;
        projected.copy(outer.position).project(state.camera);
        const margin =
          Math.max(returnOrigin.width, returnOrigin.height) / state.size.height;
        // A deeply scrolled panel can leave the invisible logo far above the
        // viewport. Rebase it to the panel's restored screen position before
        // interpolating toward the home anchor.
        if (projected.y > 1 + margin) {
          const x = returnOrigin.left + returnOrigin.width / 2;
          const y = returnOrigin.top + returnOrigin.height / 2;
          if (
            x >= 0 &&
            x <= state.size.width &&
            y >= 0 &&
            y <= state.size.height
          ) {
            projected
              .set(
                (x / state.size.width) * 2 - 1,
                1 - (y / state.size.height) * 2,
                projected.z,
              )
              .unproject(state.camera);
            outer.position.copy(projected);
          }
        }
      }
      let targetX = panelOpen
        ? isMobile
          ? viewport.width * 0.4
          : -viewport.width * 0.32
        : 0;
      let targetY = panelOpen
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
      let targetScale = baseScale * panelScale * hoverScale;
      const anchor = sceneLayout.current.logo;
      if (anchor && (isMobile || panelOpen)) {
        depth.set(0, 0, targetZ).project(state.camera);
        const centerX = anchor.left + anchor.width / 2;
        const centerY = anchor.top + anchor.height / 2;
        projected
          .set(
            (centerX / state.size.width) * 2 - 1,
            1 - (centerY / state.size.height) * 2,
            depth.z,
          )
          .unproject(state.camera);
        targetX = projected.x;
        targetY = projected.y;
        targetScale =
          Math.min(
            panelOpen && isMobile ? 0.29 : 1,
            ((Math.min(anchor.width, anchor.height) / state.size.height) *
              viewport.height) /
              (panelOpen && isMobile ? 2.65 : 3.1),
          ) * hoverScale;
      }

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
      const floatAmp = panelOpen ? 0.025 : hovered ? 0.085 : 0.055;
      const targetFloatY = Math.sin(t * floatSpeed) * floatAmp;

      floatGroupRef.current.position.y = THREE.MathUtils.lerp(
        floatGroupRef.current.position.y,
        targetFloatY,
        1 - Math.exp(-6 * dt),
      );

      // Inclinação suave: quando um nó neural está em hover, inclina na direção dele;
      // caso contrário, acompanha o mouse com inércia (parallax)
      const ptr = pointerRef.current;
      let desiredRotX =
        isDragging || reducedMotion || (panelOpen && !coarsePointer)
          ? 0
          : -ptr.ny * (coarsePointer ? (panelOpen ? 0.3 : 0.4) : 0.24);
      let desiredRotY =
        isDragging || reducedMotion || (panelOpen && !coarsePointer)
          ? 0
          : ptr.nx * (coarsePointer ? (panelOpen ? 0.38 : 0.48) : 0.32);

      if (hoveredNode && !isDragging && !reducedMotion) {
        desiredRotX = hoveredNode.tiltTarget[0];
        desiredRotY = hoveredNode.tiltTarget[1];
      }

      const idleSpinY = hoveredNode
        ? 0
        : Math.sin(t * 0.48) * (panelOpen ? 0.035 : 0.09);
      const idleRollZ = reducedMotion
        ? 0
        : Math.cos(t * 0.36) * (panelOpen ? 0.015 : 0.025);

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
      quality={quality}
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
