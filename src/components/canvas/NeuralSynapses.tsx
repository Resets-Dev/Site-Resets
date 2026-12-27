import { useMemo, useRef, type ComponentRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { QuadraticBezierLine } from '@react-three/drei/core/QuadraticBezierLine.js';
import * as THREE from 'three';
import {
  siteContent,
  type NeuralNodeConfig,
  type NeuralNodeId,
} from '../../data/content';
import type { StudioTheme } from '../../hooks/useTheme';
import type { SceneLayout } from './useSceneLayout';

interface NeuralSynapsesProps {
  reducedMotion: boolean;
  theme: StudioTheme;
  panelOpen: boolean;
  activeNodeId: NeuralNodeId | null;
  hoveredNodeId: NeuralNodeId | null;
  logoRef: RefObject<THREE.Group | null>;
  sceneLayout: RefObject<SceneLayout>;
  quality: RefObject<number>;
  accentColor: string | null;
}

interface BranchProps {
  reducedMotion: boolean;
  node: NeuralNodeConfig;
  index: number;
  theme: StudioTheme;
  panelOpen: boolean;
  connectsCore: boolean;
  isHovered: boolean;
  logoRef: RefObject<THREE.Group | null>;
  sceneLayout: RefObject<SceneLayout>;
  quality: RefObject<number>;
  accentColor: string | null;
}

const PULSES_PER_LINE = 2;

function NeuralSynapseBranch({
  reducedMotion,
  node,
  index,
  theme,
  panelOpen,
  connectsCore,
  isHovered,
  logoRef,
  sceneLayout,
  quality,
  accentColor,
}: BranchProps) {
  const groupRef = useRef<THREE.Group>(null);
  const lineRef = useRef<ComponentRef<typeof QuadraticBezierLine>>(null);
  const originDotRef = useRef<THREE.Mesh>(null);
  const pulsesRef = useRef<THREE.InstancedMesh>(null);
  const progressRef = useRef(
    Array.from(
      { length: PULSES_PER_LINE },
      (_, i) => (index * 0.23 + i * 0.5) % 1,
    ),
  );
  const startVec = useMemo(() => new THREE.Vector3(), []);
  const endVec = useMemo(() => new THREE.Vector3(), []);
  const midVec = useMemo(() => new THREE.Vector3(), []);
  const depthVec = useMemo(() => new THREE.Vector3(), []);
  const upVec = useMemo(() => new THREE.Vector3(), []);
  const curve = useMemo(
    () =>
      new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
      ),
    [],
  );
  const pulsePoint = useMemo(() => new THREE.Vector3(), []);
  const pulseMatrix = useMemo(() => new THREE.Matrix4(), []);
  const isDark = theme === 'dark';
  const lineColor = useMemo(
    () =>
      new THREE.Color(
        accentColor ?? (isDark ? '#6479D8' : '#4A5EC2'),
      ).multiplyScalar(!isDark && accentColor ? 0.65 : 1),
    [accentColor, isDark],
  );
  const pulseColor = useMemo(
    () => new THREE.Color(accentColor ?? '#80A7FE'),
    [accentColor],
  );

  useFrame(({ camera, size }, delta) => {
    const group = groupRef.current;
    const logo = logoRef.current;
    if (!group) return;
    const connectCore =
      panelOpen && connectsCore && sceneLayout.current.logo !== null;
    if ((panelOpen && !connectCore) || !logo) {
      group.visible = false;
      return;
    }
    const rect = connectCore
      ? sceneLayout.current.core
      : sceneLayout.current.cards[node.id];
    if (!rect) {
      group.visible = false;
      return;
    }
    if (!rect.width || !rect.height) {
      group.visible = false;
      return;
    }
    group.visible = true;
    const dt = Math.min(delta, 0.12);
    const ease = 1 - Math.exp(-6 * dt);
    lineRef.current?.material.color.lerp(lineColor, ease);
    if (originDotRef.current)
      (
        originDotRef.current.material as THREE.MeshStandardMaterial
      ).emissive.lerp(pulseColor, ease);
    if (pulsesRef.current)
      (pulsesRef.current.material as THREE.MeshStandardMaterial).emissive.lerp(
        pulseColor,
        ease,
      );
    logo.updateWorldMatrix(true, false);
    camera.updateMatrixWorld();

    // Original anchor on the sculpted logo; the other end follows the responsive HTML module.
    const coreOnLeft =
      connectCore && rect.right < (sceneLayout.current.logo?.left ?? 0);
    if (connectCore) startVec.set(coreOnLeft ? -0.84 : 0.84, 0.38, 0.08);
    else startVec.fromArray(node.originAnchor);
    startVec.applyMatrix4(logo.matrixWorld);
    depthVec.set(0, 0, 0).project(camera);
    const x = coreOnLeft
      ? rect.right
      : connectCore || node.corner.endsWith('right')
        ? rect.left
        : rect.right;
    const y = rect.top + rect.height * 0.5;
    endVec
      .set((x / size.width) * 2 - 1, 1 - (y / size.height) * 2, depthVec.z)
      .unproject(camera);

    const bend =
      (connectCore || node.corner.startsWith('top') ? 1 : -1) *
      (size.width < 768 ? 0.17 : 0.38);
    upVec.setFromMatrixColumn(camera.matrixWorld, 1).normalize();
    midVec.copy(startVec).lerp(endVec, 0.5).addScaledVector(upVec, bend);
    curve.v0.copy(startVec);
    curve.v1.copy(midVec);
    curve.v2.copy(endVec);

    if (originDotRef.current) {
      originDotRef.current.position.copy(startVec);
      originDotRef.current.scale.setScalar(
        THREE.MathUtils.lerp(
          originDotRef.current.scale.x,
          isHovered ? 1.35 : 1,
          1 - Math.exp(-8 * dt),
        ),
      );
    }

    const geometry = lineRef.current?.geometry;
    if (geometry) {
      const starts = geometry.getAttribute(
        'instanceStart',
      ) as THREE.InterleavedBufferAttribute;
      const ends = geometry.getAttribute(
        'instanceEnd',
      ) as THREE.InterleavedBufferAttribute;
      if (starts && ends) {
        pulsePoint.copy(startVec);
        for (let segment = 0; segment < starts.count; segment++) {
          starts.setXYZ(segment, pulsePoint.x, pulsePoint.y, pulsePoint.z);
          curve.getPoint((segment + 1) / starts.count, pulsePoint);
          ends.setXYZ(segment, pulsePoint.x, pulsePoint.y, pulsePoint.z);
        }
        starts.data.needsUpdate = true;
      }
    }

    const pulses = pulsesRef.current;
    if (!pulses) return;
    const speed = reducedMotion ? 0 : isHovered ? 0.92 : 0.34;
    const count = quality.current >= 2 ? 1 : PULSES_PER_LINE;
    pulses.count = count;
    for (let i = 0; i < count; i++) {
      progressRef.current[i] = (progressRef.current[i] + dt * speed) % 1;
      const p = progressRef.current[i];
      curve.getPoint(p, pulsePoint);
      const edgeFade = Math.sin(p * Math.PI);
      const scale =
        (isHovered ? 1.15 : 0.84) *
        (0.45 + 0.65 * edgeFade) *
        (size.width < 768 ? 0.8 : 1);
      pulseMatrix.makeScale(scale, scale, scale).setPosition(pulsePoint);
      pulses.setMatrixAt(i, pulseMatrix);
    }
    pulses.instanceMatrix.needsUpdate = true;
  });

  // An initial finite curve creates the original interleaved LineGeometry once.
  const initialEnd = useMemo<[number, number, number]>(
    () => [
      node.corner.endsWith('left') ? -2 : 2,
      node.corner.startsWith('top') ? 1 : -1,
      0,
    ],
    [node.corner],
  );
  const initialMid = useMemo<[number, number, number]>(
    () => [
      (node.originAnchor[0] + initialEnd[0]) * 0.5,
      (node.originAnchor[1] + initialEnd[1]) * 0.5,
      0.18,
    ],
    [node, initialEnd],
  );

  return (
    <group ref={groupRef} visible={false}>
      <mesh ref={originDotRef}>
        <sphereGeometry args={[0.035, 16, 16]} />
        <meshStandardMaterial
          color="#5B7197"
          emissive="#80A7FE"
          emissiveIntensity={isHovered ? 1.9 : 1.15}
          toneMapped={false}
        />
      </mesh>
      <QuadraticBezierLine
        ref={lineRef}
        frustumCulled={false}
        start={node.originAnchor}
        end={initialEnd}
        mid={initialMid}
        color={isDark ? '#6479D8' : '#4A5EC2'}
        lineWidth={isHovered ? 1.8 : 1.05}
        transparent
        opacity={isHovered ? 0.9 : isDark ? 0.42 : 0.62}
      />
      <instancedMesh
        ref={pulsesRef}
        args={[undefined, undefined, PULSES_PER_LINE]}
        frustumCulled={false}
      >
        <sphereGeometry args={[0.031, 14, 14]} />
        <meshStandardMaterial
          color="#5B7197"
          emissive="#80A7FE"
          emissiveIntensity={isHovered ? 2.2 : 1.4}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
}

export function NeuralSynapses(props: NeuralSynapsesProps) {
  return (
    <group>
      {siteContent.neuralNodes.map((node, index) => (
        <NeuralSynapseBranch
          key={node.id}
          node={node}
          index={index}
          theme={props.theme}
          reducedMotion={props.reducedMotion}
          panelOpen={props.panelOpen}
          connectsCore={props.activeNodeId === node.id}
          isHovered={
            props.hoveredNodeId === node.id || props.activeNodeId === node.id
          }
          logoRef={props.logoRef}
          sceneLayout={props.sceneLayout}
          quality={props.quality}
          accentColor={props.accentColor}
        />
      ))}
    </group>
  );
}
