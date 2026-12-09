import { useMemo, useRef, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html, QuadraticBezierLine } from '@react-three/drei';
import * as THREE from 'three';
import {
  siteContent,
  type NeuralNodeConfig,
  type NeuralNodeId,
} from '../../data/content';
import type { SoundFx } from '../../hooks/useSoundFx';
import type { StudioTheme } from '../../hooks/useTheme';

interface ArrowPoseState {
  offsetX: number;
  offsetY: number;
  rotX: number;
  rotY: number;
  scale: number;
}

interface NeuralSynapsesProps {
  theme: StudioTheme;
  panelOpen: boolean;
  hoveredNodeId: NeuralNodeId | null;
  activeNodeId: NeuralNodeId | null;
  arrowStateRef: RefObject<ArrowPoseState>;
  sound: SoundFx;
  onHoverNode: (id: NeuralNodeId | null) => void;
  onSelectNode: (id: NeuralNodeId) => void;
}

interface SingleSynapseProps {
  node: NeuralNodeConfig;
  index: number;
  theme: StudioTheme;
  panelOpen: boolean;
  isHovered: boolean;
  isActive: boolean;
  arrowStateRef: RefObject<ArrowPoseState>;
  sound: SoundFx;
  onHoverNode: (id: NeuralNodeId | null) => void;
  onSelectNode: (id: NeuralNodeId) => void;
}

const PULSES_PER_LINE = 2;

function getNodeEndpoint(
  corner: NeuralNodeConfig['corner'],
  vw: number,
  vh: number,
): [number, number, number] {
  const isMobile = vw < 5.4;

  if (isMobile) {
    // Mobile: 2 nós limpos acima da seta e 2 nós limpos abaixo (zero sobreposição no 3D)
    const x = Math.min(vw * 0.245, 0.95);
    const y = Math.min(vh * 0.255, 1.58);
    switch (corner) {
      case 'top-left':
        return [-x, y, 0];
      case 'top-right':
        return [x, y, 0];
      case 'bottom-left':
        return [-x, -y, 0];
      case 'bottom-right':
        return [x, -y, 0];
    }
  }

  // Desktop / Tablet: 4 cantos orbitais ao redor da seta central
  const x = Math.min(Math.max(vw * 0.3, 2.15), 3.15);
  const y = Math.min(Math.max(vh * 0.22, 1.05), 1.48);

  switch (corner) {
    case 'top-left':
      return [-x, y, 0];
    case 'top-right':
      return [x, y, 0];
    case 'bottom-left':
      return [-x, -y, 0];
    case 'bottom-right':
      return [x, -y, 0];
  }
}

function NeuralSynapseBranch({
  node,
  index,
  theme,
  panelOpen,
  isHovered,
  isActive,
  arrowStateRef,
  sound,
  onHoverNode,
  onSelectNode,
}: SingleSynapseProps) {
  const { viewport } = useThree();
  const isMobile = viewport.width < 5.4;
  const isDark = theme === 'dark';

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const lineRef = useRef<any>(null);
  const originDotRef = useRef<THREE.Mesh>(null);
  const pulseRefs = useRef<Array<THREE.Mesh | null>>([]);
  const progressRef = useRef<number[]>(
    Array.from({ length: PULSES_PER_LINE }, (_, i) => (index * 0.23 + i * 0.5) % 1),
  );

  const end = useMemo(
    () => getNodeEndpoint(node.corner, viewport.width, viewport.height),
    [node.corner, viewport.width, viewport.height],
  );

  // Vetores reutilizados no useFrame (zero alocações por frame)
  const startVec = useMemo(() => new THREE.Vector3(), []);
  const endVec = useMemo(() => new THREE.Vector3(), []);
  const midVec = useMemo(() => new THREE.Vector3(), []);
  const euler = useMemo(() => new THREE.Euler(), []);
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

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const pose = arrowStateRef.current;

    // Origem ancorada na borda da seta 3D acompanhando parallax e escala ao vivo
    const scale = pose?.scale ?? 1;
    startVec.set(
      node.originAnchor[0] * scale,
      node.originAnchor[1] * scale,
      node.originAnchor[2] * scale,
    );
    if (pose) {
      euler.set(pose.rotX * 0.75, pose.rotY * 0.75, 0);
      startVec.applyEuler(euler);
      startVec.x += pose.offsetX;
      startVec.y += pose.offsetY;
    }

    endVec.set(end[0], end[1], end[2]);

    // Ponto de controle Bézier criando curva orgânica sináptica
    const curveBendY =
      node.corner.startsWith('top') ? (isMobile ? 0.22 : 0.42) : isMobile ? -0.22 : -0.42;
    midVec.set(
      (startVec.x + endVec.x) * 0.5,
      (startVec.y + endVec.y) * 0.5 + curveBendY,
      0.18,
    );

    if (originDotRef.current) {
      originDotRef.current.position.copy(startVec);
      const dotScale = isHovered ? 1.5 : 1.0;
      originDotRef.current.scale.setScalar(
        THREE.MathUtils.lerp(originDotRef.current.scale.x, dotScale, 1 - Math.exp(-8 * dt)),
      );
    }

    if (lineRef.current?.setPoints) {
      lineRef.current.setPoints(startVec, endVec, midVec);
    }

    curve.v0.copy(startVec);
    curve.v1.copy(midVec);
    curve.v2.copy(endVec);

    const pulseSpeed = isHovered ? 0.92 : 0.34;

    for (let i = 0; i < PULSES_PER_LINE; i++) {
      progressRef.current[i] = (progressRef.current[i] + dt * pulseSpeed) % 1;
      const mesh = pulseRefs.current[i];
      if (!mesh) continue;
      const p = progressRef.current[i];
      curve.getPoint(p, pulsePoint);
      mesh.position.copy(pulsePoint);

      // Fade suave nas pontas da trajetória sináptica
      const edgeFade = Math.sin(p * Math.PI);
      const pulseScale = (isHovered ? 1.35 : 0.9) * (0.45 + 0.65 * edgeFade);
      mesh.scale.setScalar(pulseScale);
    }
  });

  const lineColor = isHovered || isActive
    ? node.accentColor
    : isDark
      ? '#6479D8'
      : '#4A5EC2';

  const cardSurface = isDark
    ? isHovered || isActive
      ? 'border-indigo-300/60 bg-[#0B1028]/88 text-[#F5F7FF] shadow-[0_0_30px_-6px_rgba(96,165,250,0.45)]'
      : 'border-white/14 bg-[#070B1E]/72 text-[#E6ECFF] hover:border-indigo-300/50'
    : isHovered || isActive
      ? 'border-indigo-600/55 bg-white/92 text-[#0B1024] shadow-[0_12px_30px_-10px_rgba(61,78,158,0.28)]'
      : 'border-indigo-950/15 bg-white/74 text-[#0B1024] hover:border-indigo-600/40';

  return (
    <group visible={!panelOpen}>
      {/* Ponto luminoso na origem ancorado à seta 3D */}
      <mesh ref={originDotRef}>
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive={node.accentColor}
          emissiveIntensity={isHovered ? 3.4 : 2.0}
          toneMapped={false}
        />
      </mesh>

      {/* Linha curva Bézier conectando a seta ao card */}
      <QuadraticBezierLine
        ref={lineRef}
        start={node.originAnchor}
        end={end}
        mid={[
          (node.originAnchor[0] + end[0]) * 0.5,
          (node.originAnchor[1] + end[1]) * 0.5,
          0.18,
        ]}
        color={lineColor}
        lineWidth={isHovered || isActive ? 2.2 : 1.15}
        transparent
        opacity={isHovered || isActive ? 0.95 : isDark ? 0.36 : 0.42}
      />

      {/* Pulsos de luz (sinapses) viajando continuamente da seta até o nó */}
      {Array.from({ length: PULSES_PER_LINE }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            pulseRefs.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.032, 14, 14]} />
          <meshStandardMaterial
            color="#FFFFFF"
            emissive={node.accentColor}
            emissiveIntensity={isHovered ? 4.2 : 2.5}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Card interativo Glassmorphism posicionado na ponta exata da sinapse */}
      {!panelOpen && (
        <Html
          position={end}
          center
          zIndexRange={[15, 10]}
          style={{ pointerEvents: 'none' }}
        >
          <button
            type="button"
            data-cursor="pointer"
            onMouseEnter={() => {
              sound.playHover();
              onHoverNode(node.id);
            }}
            onMouseLeave={() => onHoverNode(null)}
            onFocus={() => onHoverNode(node.id)}
            onBlur={() => onHoverNode(null)}
            onClick={(event) => {
              event.stopPropagation();
              sound.playClick();
              onSelectNode(node.id);
            }}
            className={`pointer-events-auto group relative flex flex-col items-start rounded-xl border px-3 py-2 text-left backdrop-blur-xl transition-all duration-300 select-none sm:px-4 sm:py-2.5 ${
              isMobile ? 'w-[144px]' : 'w-[196px]'
            } ${cardSurface}`}
          >
            {/* Borda superior luminosa discreta */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 top-0 h-px opacity-70 transition-opacity duration-300 group-hover:opacity-100"
              style={{
                background: `linear-gradient(90deg, transparent, ${node.accentColor}, transparent)`,
              }}
            />

            <span className="flex w-full items-center justify-between gap-2 font-mono text-[10px] tracking-[0.14em] uppercase sm:text-[11px]">
              <span className="flex items-center gap-1.5 font-semibold whitespace-nowrap">
                <span
                  className="inline-block h-1.5 w-1.5 shrink-0 rounded-full transition-transform duration-300 group-hover:scale-125"
                  style={{
                    backgroundColor: node.accentColor,
                    boxShadow: `0 0 10px ${node.accentColor}`,
                  }}
                />
                <span className="opacity-55">{node.index}</span>
                <span className="opacity-35">/</span>
                <span>{node.label}</span>
              </span>
            </span>

            <span
              className={`mt-1 hidden font-mono text-[9px] tracking-[0.1em] uppercase sm:block ${
                isDark ? 'text-white/50' : 'text-black/55'
              }`}
            >
              {node.shortTag}
            </span>
          </button>
        </Html>
      )}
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
          panelOpen={props.panelOpen}
          isHovered={props.hoveredNodeId === node.id}
          isActive={props.activeNodeId === node.id}
          arrowStateRef={props.arrowStateRef}
          sound={props.sound}
          onHoverNode={props.onHoverNode}
          onSelectNode={props.onSelectNode}
        />
      ))}
    </group>
  );
}
