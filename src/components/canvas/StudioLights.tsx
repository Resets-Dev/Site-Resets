import { memo, useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import { createPortal, useFrame, useThree } from '@react-three/fiber';
import { Lightformer } from '@react-three/drei/core/Lightformer.js';
import * as THREE from 'three';
import type { PointerCoords } from '../../hooks/usePointerTracker';
import type { StudioTheme } from '../../hooks/useTheme';

interface StudioLightsProps {
  theme: StudioTheme;
  accentColor: string | null;
  logoHovered: boolean;
  pointerRef: RefObject<PointerCoords>;
  reducedMotion: boolean;
}

const DEFAULT_DARK_ACCENT = new THREE.Color('#60A5FA');
const DEFAULT_LIGHT_ACCENT = new THREE.Color('#4A5EC2');

export function StudioLights({
  theme,
  accentColor,
  logoHovered,
  pointerRef,
  reducedMotion,
}: StudioLightsProps) {
  const accentLightRef = useRef<THREE.PointLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);
  const targetColor = useRef(new THREE.Color('#60A5FA'));
  const moduleColor = useRef(new THREE.Color());

  useFrame(({ scene }, delta) => {
    // Mantém o canvas WebGL transparente para revelar o fundo atmosférico desfocado
    if (scene.background !== null) {
      scene.background = null;
    }

    const dt = Math.min(delta, 0.05);

    targetColor.current.copy(
      theme === 'dark' ? DEFAULT_DARK_ACCENT : DEFAULT_LIGHT_ACCENT,
    );
    if (accentColor) {
      // Retain the navy identity while the module colors light the edges.
      targetColor.current.lerp(moduleColor.current.set(accentColor), 0.18);
    }

    if (accentLightRef.current) {
      accentLightRef.current.position.x = THREE.MathUtils.lerp(
        accentLightRef.current.position.x,
        2.2 + (reducedMotion ? 0 : pointerRef.current.nx * 0.48),
        1 - Math.exp(-4 * dt),
      );
      accentLightRef.current.position.y = THREE.MathUtils.lerp(
        accentLightRef.current.position.y,
        1.5 + (reducedMotion ? 0 : pointerRef.current.ny * 0.34),
        1 - Math.exp(-4 * dt),
      );
      accentLightRef.current.color.lerp(
        targetColor.current,
        1 - Math.exp(-6 * dt),
      );
      const desiredIntensity =
        theme === 'dark'
          ? logoHovered || accentColor
            ? 12
            : 9
          : logoHovered || accentColor
            ? 7.5
            : 5.5;
      accentLightRef.current.intensity = THREE.MathUtils.lerp(
        accentLightRef.current.intensity,
        desiredIntensity,
        1 - Math.exp(-5 * dt),
      );
    }

    if (rimLightRef.current) {
      rimLightRef.current.color.lerp(
        targetColor.current,
        1 - Math.exp(-4 * dt),
      );
    }
  });

  const isDark = theme === 'dark';

  return (
    <>
      <ambientLight intensity={isDark ? 0.55 : 0.95} color="#DCE6FF" />

      {/* Key studio light destacando a face frontal e chanfros */}
      <directionalLight
        position={[-3.8, 5.2, 5.4]}
        intensity={isDark ? 2.6 : 2.9}
        color="#FFFFFF"
      />

      {/* Rim light azul/branco recortando as bordas chanfradas da seta */}
      <directionalLight
        ref={rimLightRef}
        position={[4.6, 1.8, -2.5]}
        intensity={isDark ? 2.4 : 1.7}
        color="#93C5FD"
      />

      <directionalLight
        position={[0.5, -4.5, 2.5]}
        intensity={isDark ? 0.85 : 0.9}
        color="#6366F1"
      />

      {/* Luz de destaque interativa que responde ao hover dos nós/sistemas */}
      <pointLight
        ref={accentLightRef}
        position={[2.2, 1.5, 2.8]}
        intensity={isDark ? 9 : 5.5}
        distance={14}
        decay={2}
      />

      <StudioEnvironment dark={isDark} />
    </>
  );
}

const StudioEnvironment = memo(function StudioEnvironment({
  dark: isDark,
}: {
  dark: boolean;
}) {
  const renderer = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const studio = useMemo(() => new THREE.Scene(), []);
  const target = useMemo(
    () => new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }),
    [],
  );
  const camera = useMemo(
    () => new THREE.CubeCamera(0.1, 1000, target),
    [target],
  );

  useLayoutEffect(() => () => target.dispose(), [target]);
  useLayoutEffect(() => {
    const previous = scene.environment;
    const autoClear = renderer.autoClear;
    renderer.autoClear = true;
    try {
      camera.update(renderer, studio);
    } finally {
      renderer.autoClear = autoClear;
    }
    scene.environment = target.texture;
    return () => {
      scene.environment = previous;
    };
  }, [camera, studio, target, renderer, scene, isDark]);

  return createPortal(
    /* Softboxes de estúdio procedurais */
    <group rotation={[-Math.PI / 4, -0.25, 0]}>
      <Lightformer
        form="rect"
        intensity={isDark ? 2.8 : 3.2}
        color="#FFFFFF"
        position={[0, 5.5, 2.5]}
        scale={[10, 4, 1]}
        target={[0, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={isDark ? 2.2 : 2.4}
        color="#93C5FD"
        position={[-6, 1.8, 2]}
        scale={[6, 6, 1]}
        target={[0, 0, 0]}
      />
      <Lightformer
        form="ring"
        intensity={isDark ? 2.0 : 1.9}
        color="#E0E7FF"
        position={[5.5, -0.5, 3]}
        scale={5.5}
        target={[0, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={isDark ? 0.9 : 1.3}
        color={isDark ? '#1E2A68' : '#CBD5E1'}
        position={[0, -5, 0]}
        scale={[12, 12, 1]}
        target={[0, 0, 0]}
      />
    </group>,
    studio,
  );
});
