import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { StudioTheme } from '../../hooks/useTheme';
import { dropOutline, letterCutouts, letterOutline } from './brandContours';

interface ProceduralLogoProps {
  reducedMotion: boolean;
  theme: StudioTheme;
  hovered: boolean;
  accentColor: string | null;
  quality: RefObject<number>;
}

interface OrbitSatellite {
  radius: number;
  speed: number;
  phase: number;
  ringEuler: [number, number, number];
  size: number;
  color: string;
}

const LOGO_SCALE = 2.95;

const ORBIT_RINGS: Array<{
  radius: number;
  tube: number;
  rotation: [number, number, number];
  opacity: number;
}> = [
  { radius: 1.62, tube: 0.006, rotation: [1.08, 0.32, 0.18], opacity: 0.28 },
  { radius: 1.9, tube: 0.005, rotation: [0.64, -0.58, 0.42], opacity: 0.2 },
  { radius: 2.16, tube: 0.0045, rotation: [-0.88, 0.46, -0.3], opacity: 0.15 },
];

const SATELLITES: OrbitSatellite[] = [
  {
    radius: 1.62,
    speed: 0.36,
    phase: 0.4,
    ringEuler: [1.08, 0.32, 0.18],
    size: 0.044,
    color: '#93C5FD',
  },
  {
    radius: 1.62,
    speed: 0.36,
    phase: 3.55,
    ringEuler: [1.08, 0.32, 0.18],
    size: 0.036,
    color: '#E0E7FF',
  },
  {
    radius: 1.9,
    speed: -0.26,
    phase: 1.9,
    ringEuler: [0.64, -0.58, 0.42],
    size: 0.042,
    color: '#7DD3FC',
  },
  {
    radius: 2.16,
    speed: 0.21,
    phase: 4.8,
    ringEuler: [-0.88, 0.46, -0.3],
    size: 0.035,
    color: '#A5B4FC',
  },
];

function traceContour(
  path: THREE.Path,
  points: readonly (readonly [number, number])[],
  scale: number,
) {
  path.moveTo(points[0][0] * scale, points[0][1] * scale);
  for (let i = 1; i < points.length; i++) {
    path.lineTo(points[i][0] * scale, points[i][1] * scale);
  }
  path.closePath();
}

/**
 * Constrói a logo oficial 3D da Resets:
 * - Escudo em gota azul-marinho chanfrado (fiel ao contorno oficial)
 * - Letra "R" branca em alto relevo frente e verso (para giro 360° impecável)
 * - Recorte interno da seta circular de reset revelando a profundidade do escudo
 */
function createOfficialResetsGeometries() {
  // Calcula o deslocamento de centralização a partir da gota oficial
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [x, y] of dropOutline) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const offsetX = -((minX + maxX) * 0.5) * LOGO_SCALE;
  const offsetY = -((minY + maxY) * 0.5) * LOGO_SCALE;

  // 1. Escudo em gota azul-marinho oficial
  const shieldShape = new THREE.Shape();
  traceContour(shieldShape, dropOutline, LOGO_SCALE);

  const shieldDepth = 0.24;
  const shieldGeo = new THREE.ExtrudeGeometry(shieldShape, {
    depth: shieldDepth,
    bevelEnabled: true,
    bevelThickness: 0.046,
    bevelSize: 0.034,
    bevelSegments: 5,
    curveSegments: 36,
  });
  shieldGeo.translate(offsetX, offsetY, -shieldDepth * 0.5);
  shieldGeo.computeVertexNormals();

  // 2. Letra "R" branca com o recorte oficial da seta de reset no topo interno
  const letterShape = new THREE.Shape();
  traceContour(letterShape, letterOutline, LOGO_SCALE);
  for (const holePoints of letterCutouts) {
    const hole = new THREE.Path();
    traceContour(hole, holePoints, LOGO_SCALE);
    letterShape.holes.push(hole);
  }

  // Extrusão passante com relevo elegante na frente (+Z) e no verso (-Z)
  const letterDepth = shieldDepth + 0.115;
  const letterGeo = new THREE.ExtrudeGeometry(letterShape, {
    depth: letterDepth,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.016,
    bevelSegments: 4,
    curveSegments: 32,
  });
  letterGeo.translate(offsetX, offsetY, -letterDepth * 0.5);
  letterGeo.computeVertexNormals();

  return { shieldGeo, letterGeo };
}

export function ProceduralLogo({
  reducedMotion,
  theme,
  hovered,
  accentColor,
  quality,
}: ProceduralLogoProps) {
  const shieldMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const letterMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const orbitGroupRef = useRef<THREE.Group>(null);
  const ringRefs = useRef<Array<THREE.Mesh | null>>([]);
  const satRefs = useRef<Array<THREE.Mesh | null>>([]);
  const targetEmissive = useMemo(() => {
    const blue = new THREE.Color('#3D4E9E');
    if (accentColor) blue.lerp(new THREE.Color(accentColor), 0.72);
    return blue;
  }, [accentColor]);

  const targetShield = useMemo(
    () =>
      new THREE.Color(
        accentColor ?? (theme === 'dark' ? '#1A225C' : '#151A4A'),
      ).multiplyScalar(accentColor ? 0.68 : 1),
    [accentColor, theme],
  );
  const targetOrbit = useMemo(
    () =>
      new THREE.Color(
        accentColor ?? (theme === 'dark' ? '#93B4FF' : '#3D4E9E'),
      ),
    [accentColor, theme],
  );
  const { shieldGeo, letterGeo } = useMemo(
    () => createOfficialResetsGeometries(),
    [],
  );

  useEffect(() => {
    return () => {
      shieldGeo.dispose();
      letterGeo.dispose();
    };
  }, [shieldGeo, letterGeo]);

  const satQuats = useMemo(
    () =>
      SATELLITES.map((sat) =>
        new THREE.Quaternion().setFromEuler(
          new THREE.Euler(sat.ringEuler[0], sat.ringEuler[1], sat.ringEuler[2]),
        ),
      ),
    [],
  );

  const tmpPos = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0 : state.clock.elapsedTime;

    if (orbitGroupRef.current) {
      orbitGroupRef.current.rotation.y = t * 0.05;
    }

    const colorEase = 1 - Math.exp(-5.5 * dt);
    ringRefs.current.forEach((mesh, index) => {
      if (!mesh) return;
      mesh.visible = quality.current < 2 || index < 2;
      (mesh.material as THREE.MeshBasicMaterial).color.lerp(
        targetOrbit,
        colorEase,
      );
    });
    SATELLITES.forEach((sat, index) => {
      const mesh = satRefs.current[index];
      if (!mesh) return;
      mesh.visible = quality.current < 2 || index < 2;
      (mesh.material as THREE.MeshStandardMaterial).emissive.lerp(
        targetOrbit,
        colorEase,
      );
      if (!mesh.visible) return;
      const angle = t * sat.speed * (hovered ? 1.45 : 1) + sat.phase;
      tmpPos.set(Math.cos(angle) * sat.radius, Math.sin(angle) * sat.radius, 0);
      tmpPos.applyQuaternion(satQuats[index]);
      mesh.position.copy(tmpPos);
    });

    if (shieldMatRef.current) {
      shieldMatRef.current.color.lerp(targetShield, colorEase);
      shieldMatRef.current.emissive.lerp(
        targetEmissive,
        1 - Math.exp(-5.5 * dt),
      );
      const desiredEmissive = hovered ? 0.13 : accentColor ? 0.115 : 0.095;
      shieldMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        shieldMatRef.current.emissiveIntensity,
        desiredEmissive,
        1 - Math.exp(-6 * dt),
      );
      const desiredRoughness = hovered ? 0.4 : 0.43;
      shieldMatRef.current.roughness = THREE.MathUtils.lerp(
        shieldMatRef.current.roughness,
        desiredRoughness,
        1 - Math.exp(-6 * dt),
      );
    }

    if (letterMatRef.current) {
      const letterGlow = hovered ? 0.09 : 0.06;
      letterMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        letterMatRef.current.emissiveIntensity,
        letterGlow,
        1 - Math.exp(-6 * dt),
      );
    }
  });

  const isDark = theme === 'dark';

  return (
    <group>
      {/* Escudo em gota azul-marinho oficial da Resets */}
      <mesh geometry={shieldGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          ref={shieldMatRef}
          color={isDark ? '#1A225C' : '#151A4A'}
          metalness={0.22}
          roughness={0.43}
          clearcoat={0.16}
          clearcoatRoughness={0.4}
          reflectivity={0.42}
          specularIntensity={0.35}
          specularColor="#91A8E8"
          envMapIntensity={isDark ? 0.95 : 0.85}
        />
      </mesh>

      {/* Letra "R" branca em alto relevo 3D com recorte da seta de reset */}
      <mesh geometry={letterGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          ref={letterMatRef}
          color="#FFFFFF"
          emissive="#DCE8FF"
          emissiveIntensity={0.06}
          metalness={0.12}
          roughness={0.2}
          clearcoat={0.55}
          clearcoatRoughness={0.18}
          envMapIntensity={isDark ? 1.35 : 1.1}
        />
      </mesh>

      {/* Órbitas finas semitransparentes + 4 esferas luminosas */}
      <group ref={orbitGroupRef}>
        {ORBIT_RINGS.map((ring, idx) => (
          <mesh
            key={idx}
            rotation={ring.rotation}
            ref={(mesh) => {
              ringRefs.current[idx] = mesh;
            }}
          >
            <torusGeometry args={[ring.radius, ring.tube, 10, 128]} />
            <meshBasicMaterial
              color={isDark ? '#93B4FF' : '#3D4E9E'}
              transparent
              opacity={isDark ? ring.opacity : ring.opacity * 0.8}
              depthWrite={false}
            />
          </mesh>
        ))}

        {SATELLITES.map((sat, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              satRefs.current[idx] = el;
            }}
          >
            <sphereGeometry args={[sat.size, 18, 18]} />
            <meshStandardMaterial
              color="#FFFFFF"
              emissive={sat.color}
              emissiveIntensity={isDark ? 2.4 : 1.4}
              roughness={0.15}
              metalness={0.1}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
