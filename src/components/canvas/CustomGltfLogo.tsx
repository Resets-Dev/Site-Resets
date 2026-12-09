import { useMemo } from 'react';
import { useGLTF } from '@react-three/drei/core/Gltf.js';
import { Box3, Vector3 } from 'three';

export default function CustomGltfLogo({ url }: { url: string }) {
  const { scene } = useGLTF(url);

  const normalized = useMemo(() => {
    const clone = scene.clone(true);
    const box = new Box3().setFromObject(clone);
    const size = new Vector3();
    const center = new Vector3();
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

