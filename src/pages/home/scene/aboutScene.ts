import {
  ACESFilmicToneMapping,
  AmbientLight,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  Path,
  PerspectiveCamera,
  Scene,
  Shape,
  WebGLRenderer,
} from 'three';
import { dropOutline, letterCutouts, letterOutline } from './brandContours';
import type { SceneFactory } from './useArtworkScene';

function trace(path: Path, points: readonly (readonly [number, number])[]) {
  path.moveTo(points[0][0] * 1.06, points[0][1] * 1.06);
  for (const [x, y] of points.slice(1)) path.lineTo(x * 1.06, y * 1.06);
  path.closePath();
}

function contour(path: Path, radius: number, rounded: boolean, hole = false) {
  const bottom = -Math.PI / 2;
  const left = Math.PI;
  path.absarc(
    0,
    0,
    radius,
    hole && rounded ? left : bottom,
    rounded ? (hole ? bottom : left) : bottom + (hole ? -2 : 2) * Math.PI,
    hole,
  );
  if (rounded) path.lineTo(-radius, -radius);
  path.closePath();
}

export const createAboutScene: SceneFactory = (
  host,
  canvas,
  context,
  { light, compact, onFrame, onFallback },
) => {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  const scene = new Scene();
  const distance = 6;
  const camera = new PerspectiveCamera(
    MathUtils.radToDeg(2 * Math.atan(1 / distance)),
    1,
    0.1,
    14,
  );
  camera.position.z = distance;

  const navy = new Color(
    getComputedStyle(host).getPropertyValue('--color-panel').trim(),
  );
  const canvasBlue = new Color(
    getComputedStyle(host).getPropertyValue('--color-canvas').trim(),
  );
  const plate = new MeshStandardMaterial({
    color: navy.clone().lerp(canvasBlue, 0.22),
    roughness: 0.78,
    metalness: 0.04,
  });
  const rim = new MeshStandardMaterial({
    color: navy.clone().lerp(new Color('#99a5ca'), 0.3),
    roughness: 0.54,
    metalness: 0.16,
  });
  const mark = new MeshStandardMaterial({
    color: navy.clone().lerp(canvasBlue, 0.48),
    roughness: 0.54,
    metalness: 0.12,
  });
  const white = new MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.46,
    metalness: 0.06,
  });
  const geometries: ExtrudeGeometry[] = [];

  function piece(
    shape: Shape,
    material: MeshStandardMaterial,
    depth: number,
    bevel = 0,
  ) {
    const geometry = new ExtrudeGeometry(shape, {
      depth,
      curveSegments: light ? 20 : 36,
      steps: 1,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 1,
    });
    geometries.push(geometry);
    return new Mesh(geometry, material);
  }

  function outline(radius: number, width: number, rounded: boolean) {
    const shape = new Shape();
    const cutout = new Path();
    contour(shape, radius, rounded);
    contour(cutout, radius - width, rounded, true);
    shape.holes.push(cutout);
    return piece(shape, rim, 0.012);
  }

  const composition = new Group();
  scene.add(composition);
  const outer = outline(0.9, 0.006, false);
  outer.position.z = -0.055;
  const panel = new Group();
  const panelShape = new Shape();
  contour(panelShape, 0.7, true);
  const disk = piece(panelShape, plate, 0.026);
  disk.position.z = -0.036;
  const border = outline(0.7, 0.006, true);
  border.position.z = -0.012;
  panel.add(disk, border);

  const logo = new Group();
  const markShape = new Shape();
  trace(markShape, dropOutline);
  logo.add(piece(markShape, mark, 0.044, 0.003));
  const letter = new Shape();
  trace(letter, letterOutline);
  for (const points of letterCutouts) {
    const cutout = new Path();
    trace(cutout, points);
    letter.holes.push(cutout);
  }
  const face = piece(letter, white, 0.015, 0.0015);
  face.position.z = 0.046;
  logo.add(face);
  composition.add(outer, panel, logo);

  scene.add(new AmbientLight('#e1e8ff', 1.12));
  const key = new DirectionalLight('#eff2ff', 2.25);
  key.position.set(-3, 4, 5);
  const fill = new DirectionalLight('#a3b2e3', 1.05);
  fill.position.set(3, -1, 2);
  scene.add(key, fill);

  const media = window.matchMedia('(hover: hover) and (pointer: fine)');
  const interval = 1000 / (light ? 24 : 30);
  let visible = false;
  let lost = false;
  let ready = false;
  let frame = 0;
  let last = 0;
  let phase = 0;
  let x = 0;
  let y = 0;

  function resize() {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    const ratio = Math.min(
      window.devicePixelRatio || 1,
      light ? 1.1 : 1.55,
      Math.sqrt(500_000 / (width * height)),
    );
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
  }

  function draw(time: number) {
    frame = 0;
    if (!visible || lost) return;
    const elapsed = last ? time - last : interval;
    if (elapsed >= interval - 1) {
      const delta = Math.min(elapsed / 1000, 0.07);
      last = time;
      phase += delta;
      composition.rotation.x = MathUtils.damp(
        composition.rotation.x,
        y,
        5,
        delta,
      );
      composition.rotation.y = MathUtils.damp(
        composition.rotation.y,
        x,
        5,
        delta,
      );
      outer.rotation.x = Math.sin(phase * 0.48) * 0.055;
      outer.rotation.y = Math.cos(phase * 0.56) * 0.06;
      panel.rotation.z = Math.sin(phase * 0.66) * 0.033;
      panel.position.y = Math.sin(phase * 0.85) * 0.012;
      logo.position.y = Math.sin(phase * 0.85 + 0.25) * 0.024;
      logo.rotation.z = Math.sin(phase * 0.71) * 0.012;
      renderer.render(scene, camera);
      if (!ready) {
        ready = true;
        onFrame();
      }
    }
    start();
  }

  function start() {
    if (visible && !lost && !frame) frame = requestAnimationFrame(draw);
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
  }

  function move(event: PointerEvent) {
    if (compact || event.pointerType !== 'mouse' || !media.matches) return;
    const bounds = host.getBoundingClientRect();
    x =
      MathUtils.clamp(
        (event.clientX - bounds.left) / bounds.width - 0.5,
        -0.5,
        0.5,
      ) * 0.24;
    y =
      MathUtils.clamp(
        (event.clientY - bounds.top) / bounds.height - 0.5,
        -0.5,
        0.5,
      ) * 0.2;
  }

  function reset() {
    x = 0;
    y = 0;
  }

  function loseContext(event: Event) {
    event.preventDefault();
    lost = true;
    ready = false;
    stop();
    onFallback();
  }

  function restoreContext() {
    lost = false;
    start();
  }

  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  host.addEventListener('pointermove', move, { passive: true });
  host.addEventListener('pointerleave', reset);
  canvas.addEventListener('webglcontextlost', loseContext);
  canvas.addEventListener('webglcontextrestored', restoreContext);

  return {
    setVisible(active) {
      visible = active;
      if (active) start();
      else {
        reset();
        stop();
      }
    },
    dispose() {
      stop();
      observer.disconnect();
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', reset);
      canvas.removeEventListener('webglcontextlost', loseContext);
      canvas.removeEventListener('webglcontextrestored', restoreContext);
      geometries.forEach((geometry) => geometry.dispose());
      [plate, rim, mark, white].forEach((material) => material.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
};
