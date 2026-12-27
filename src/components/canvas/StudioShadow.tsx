import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  DataTexture,
  LinearFilter,
  Mesh,
  RGBAFormat,
  Vector3,
  type Group,
} from 'three';

/** Soft projected studio shadow. One reusable texture and one draw; no
 * additional scene renders or blur passes. */
export function StudioShadow({
  dark,
  logoRef,
  hidden,
}: {
  dark: boolean;
  logoRef: RefObject<Group | null>;
  hidden: boolean;
}) {
  const mesh = useRef<Mesh>(null);
  const position = useMemo(() => new Vector3(), []);
  const scale = useMemo(() => new Vector3(), []);
  const texture = useMemo(() => {
    const size = 64;
    const pixels = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const radius = Math.hypot(
          ((x + 0.5) / size) * 2 - 1,
          ((y + 0.5) / size) * 2 - 1,
        );
        const i = (y * size + x) * 4;
        pixels[i] = pixels[i + 1] = pixels[i + 2] = 255;
        pixels[i + 3] = Math.round(
          255 * Math.max(0, Math.exp(-4.8 * radius * radius) - 0.008),
        );
      }
    }
    const map = new DataTexture(pixels, size, size, RGBAFormat);
    map.minFilter = map.magFilter = LinearFilter;
    map.needsUpdate = true;
    return map;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  useFrame(() => {
    if (!mesh.current || !logoRef.current || hidden) return;
    logoRef.current.getWorldPosition(position);
    logoRef.current.getWorldScale(scale);
    mesh.current.position.set(position.x, -1.95, position.z);
    mesh.current.scale.setScalar(Math.max(0.35, scale.x));
  });
  return (
    <mesh
      ref={mesh}
      visible={!hidden}
      rotation-x={-Math.PI / 2}
      renderOrder={-1}
    >
      <planeGeometry args={[5.2, 3.8]} />
      <meshBasicMaterial
        color={dark ? '#020410' : '#64748b'}
        map={texture}
        transparent
        opacity={dark ? 0.3 : 0.18}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}
