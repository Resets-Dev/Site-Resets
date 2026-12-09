import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  Color,
  type Group,
  Mesh,
  MeshDepthMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  UniformsUtils,
  WebGLRenderTarget,
} from 'three';
import { HorizontalBlurShader } from 'three/addons/shaders/HorizontalBlurShader.js';
import { VerticalBlurShader } from 'three/addons/shaders/VerticalBlurShader.js';

export function StudioShadow({ dark, dragging, cadence }: {
  dark: boolean;
  dragging: boolean;
  cadence: RefObject<number>;
}) {
  const group = useRef<Group>(null);
  const shadowCamera = useRef<OrthographicCamera>(null);
  const previous = useRef(-Infinity);
  const tint = useMemo(() => new Color(), []);
  tint.set(dark ? '#020410' : '#1E293B');

  const resources = useMemo(() => {
    const shadow = new WebGLRenderTarget(512, 512);
    const scratch = new WebGLRenderTarget(512, 512, { depthBuffer: false });
    const plane = new PlaneGeometry(9, 9).rotateX(Math.PI / 2);
    const horizontal = new ShaderMaterial({
      ...HorizontalBlurShader,
      uniforms: UniformsUtils.clone(HorizontalBlurShader.uniforms),
      depthTest: false,
    });
    const vertical = new ShaderMaterial({
      ...VerticalBlurShader,
      uniforms: UniformsUtils.clone(VerticalBlurShader.uniforms),
      depthTest: false,
    });
    const depth = new MeshDepthMaterial({ depthTest: false, depthWrite: false });
    depth.onBeforeCompile = (shader) => {
      shader.uniforms.shadowTint = { value: tint };
      shader.fragmentShader = shader.fragmentShader
        .replace('void main() {', 'uniform vec3 shadowTint;\nvoid main() {')
        .replace(
          'vec4( vec3( 1.0 - fragCoordZ ), opacity );',
          'vec4( shadowTint * fragCoordZ * 2.0, 1.0 - fragCoordZ );',
        );
    };
    const blurMesh = new Mesh(plane, horizontal);
    const blurScene = new Scene();
    blurScene.add(blurMesh);
    return { shadow, scratch, plane, horizontal, vertical, depth, blurMesh, blurScene };
  }, [tint]);

  useEffect(() => () => {
    const { shadow, scratch, plane, horizontal, vertical, depth } = resources;
    shadow.dispose();
    scratch.dispose();
    plane.dispose();
    horizontal.dispose();
    vertical.dispose();
    depth.dispose();
  }, [resources]);

  useFrame(({ clock, gl, scene }) => {
    const camera = shadowCamera.current;
    if (!camera || !group.current) return;
    const now = clock.elapsedTime;
    if (!dragging && now - previous.current < cadence.current - 0.001) return;
    previous.current = now;

    const { shadow, scratch, horizontal, vertical, depth, blurMesh, blurScene } = resources;
    const target = gl.getRenderTarget();
    const background = scene.background;
    const override = scene.overrideMaterial;
    group.current.visible = false;
    scene.background = null;
    scene.overrideMaterial = depth;

    try {
      gl.setRenderTarget(shadow);
      gl.render(scene, camera);
      for (let pass = 0; pass < 2; pass++) {
        const radius = (pass === 0 ? 2.6 : 2.6 * 0.4) / 256;
        blurMesh.material = horizontal;
        horizontal.uniforms.tDiffuse.value = shadow.texture;
        horizontal.uniforms.h.value = radius;
        gl.setRenderTarget(scratch);
        gl.render(blurScene, camera);
        blurMesh.material = vertical;
        vertical.uniforms.tDiffuse.value = scratch.texture;
        vertical.uniforms.v.value = radius;
        gl.setRenderTarget(shadow);
        gl.render(blurScene, camera);
      }
    } finally {
      gl.setRenderTarget(target);
      group.current.visible = true;
      scene.overrideMaterial = override;
      scene.background = background;
    }
  });

  return (
    <group ref={group} position={[0, -1.95, 0]} rotation-x={Math.PI / 2}>
      <mesh geometry={resources.plane} scale={[1, -1, 1]} rotation-x={-Math.PI / 2}>
        <meshBasicMaterial transparent map={resources.shadow.texture} opacity={dark ? 0.35 : 0.22} depthWrite={false} />
      </mesh>
      <orthographicCamera ref={shadowCamera} args={[-4.5, 4.5, 4.5, -4.5, 0, 4.5]} />
    </group>
  );
}
