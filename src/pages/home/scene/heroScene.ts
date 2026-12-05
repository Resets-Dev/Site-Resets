import {
  ACESFilmicToneMapping,
  AmbientLight,
  DirectionalLight,
  Group,
  IcosahedronGeometry,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OrthographicCamera,
  PointLight,
  Scene,
  TorusGeometry,
  WebGLRenderer,
} from 'three';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createResetSculpture } from './resetSculpture';

import type { SceneFactory } from './useArtworkScene';

export const createHeroScene: SceneFactory = (
  host,
  canvas,
  context,
  { light, compact, onFrame, onFallback },
) => {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new OrthographicCamera(-2, 2, 2, -2, 0.1, 20);
  camera.position.z = 7;

  const rootGroup = new Group();
  const sculpture = createResetSculpture(
    getComputedStyle(host).getPropertyValue('--color-panel').trim(),
    light,
  );
  const { group } = sculpture;
  rootGroup.add(group);

  // Subtle futuristic orbital geometry framing the Resets sculpture
  const orbitGroup = new Group();
  const disposables: Array<{ dispose(): void }> = [];

  const primaryRingGeo = new TorusGeometry(1.52, 0.011, 12, light ? 56 : 112);
  const primaryRingMat = new MeshBasicMaterial({
    color: '#b0bfe8',
    transparent: true,
    opacity: 0.36,
  });
  const primaryRing = new Mesh(primaryRingGeo, primaryRingMat);
  primaryRing.rotation.set(1.12, 0.34, 0.2);
  orbitGroup.add(primaryRing);
  disposables.push(primaryRingGeo, primaryRingMat);

  let secondaryRing: Mesh | undefined;
  const satellites: Array<{
    mesh: Mesh;
    radius: number;
    speed: number;
    phase: number;
    tilt: number;
  }> = [];

  if (!light) {
    const secondaryRingGeo = new TorusGeometry(1.86, 0.008, 10, 96);
    const secondaryRingMat = new MeshBasicMaterial({
      color: '#7e93d6',
      transparent: true,
      opacity: 0.22,
    });
    secondaryRing = new Mesh(secondaryRingGeo, secondaryRingMat);
    secondaryRing.rotation.set(0.68, -0.58, 0.45);
    orbitGroup.add(secondaryRing);
    disposables.push(secondaryRingGeo, secondaryRingMat);

    const nodeGeo = new IcosahedronGeometry(0.068, 0);
    const nodeMat = new MeshStandardMaterial({
      color: '#d9e3ff',
      emissive: '#3e4ea3',
      emissiveIntensity: 0.65,
      metalness: 0.55,
      roughness: 0.2,
    });
    disposables.push(nodeGeo, nodeMat);

    const specs = [
      { radius: 1.52, speed: 0.34, phase: 0.4, tilt: 0.48 },
      { radius: 1.86, speed: -0.24, phase: 2.5, tilt: -0.36 },
      { radius: 1.68, speed: 0.28, phase: 4.4, tilt: 0.28 },
    ];
    for (const spec of specs) {
      const mesh = new Mesh(nodeGeo, nodeMat);
      orbitGroup.add(mesh);
      satellites.push({ mesh, ...spec });
    }
  }

  rootGroup.add(orbitGroup);
  scene.add(rootGroup, new AmbientLight('#d1dfff', 1.42));

  const key = new DirectionalLight('#f5f7ff', 3.2);
  key.position.set(-3.6, 5.0, 5.5);
  const rim = new DirectionalLight('#96b2f5', 1.95);
  rim.position.set(3.5, -0.35, 2.1);
  const coreGlow = new PointLight('#7f97e8', 2.4, 9);
  coreGlow.position.set(0, 0.4, 2.2);
  scene.add(key, rim, coreGlow);

  const media = window.matchMedia('(hover: hover) and (pointer: fine)');
  const pointerTarget = host.closest('section') ?? host;
  let visible = false;
  let lost = false;
  let frame = 0;
  let previousTime = 0;
  let elapsed = 0;
  let presenting = false;
  let scroll = 0;
  let pointerX = 0;
  let pointerY = 0;
  let entrance = 0;
  let renderSize = { width: 0, height: 0, ratio: 0 };

  function invalidate() {
    if (visible && !lost && !frame && renderSize.width && renderSize.height) {
      frame = requestAnimationFrame(draw);
    }
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    const ratio = Math.min(
      window.devicePixelRatio || 1,
      light ? 1.15 : 1.6,
      Math.sqrt(920_000 / (width * height)),
    );
    if (
      renderSize.width === width &&
      renderSize.height === height &&
      renderSize.ratio === ratio
    )
      return;
    renderSize = { width, height, ratio };
    const unit = (compact ? 1.95 : 2.34) / Math.min(width, height);
    camera.left = -width * unit;
    camera.right = width * unit;
    camera.top = height * unit;
    camera.bottom = -height * unit;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    rootGroup.position.x = width / height > 1.4 ? 0.04 : 0.06;
    invalidate();
  }

  function draw(time: number) {
    frame = 0;
    if (!visible || lost) return;

    const delta = previousTime
      ? Math.min((time - previousTime) / 1000, 0.05)
      : 1 / 60;
    previousTime = time;
    elapsed += delta;
    entrance = Math.min(1, entrance + delta * 1.75);
    const reveal = 1 - (1 - entrance) ** 3;

    const floatY = Math.sin(elapsed * 0.9) * (light ? 0.035 : 0.065);
    const breathRot = Math.cos(elapsed * 0.55) * (light ? 0.025 : 0.045);

    const tiltX = 0.27 + pointerY + breathRot * 0.6 - scroll * 0.24;
    const tiltY = -0.34 + pointerX + breathRot + scroll * 0.42;
    group.rotation.x = MathUtils.damp(group.rotation.x, tiltX, 6.5, delta);
    group.rotation.y = MathUtils.damp(group.rotation.y, tiltY, 6.5, delta);
    group.rotation.z = -0.08 + reveal * 0.08 - scroll * 0.12;
    group.scale.setScalar(0.88 + reveal * 0.12);
    group.position.y = 0.02 + floatY + (1 - reveal) * -0.18 + scroll * 0.18;

    primaryRing.rotation.z = 0.2 + elapsed * 0.12;
    primaryRing.rotation.x = 1.12 + pointerY * 0.45;
    if (secondaryRing) {
      secondaryRing.rotation.z = 0.45 - elapsed * 0.09;
      secondaryRing.rotation.y = -0.58 + pointerX * 0.55;
    }
    for (const sat of satellites) {
      const angle = elapsed * sat.speed + sat.phase;
      sat.mesh.position.set(
        Math.cos(angle) * sat.radius,
        Math.sin(angle) * sat.radius * sat.tilt + floatY * 0.5,
        Math.sin(angle) * sat.radius * 0.45,
      );
      sat.mesh.rotation.x = elapsed * 0.6;
      sat.mesh.rotation.y = elapsed * 0.8;
    }

    rim.position.x = MathUtils.damp(rim.position.x, 3.5 + pointerX * 4.5, 5, delta);
    rim.position.y = MathUtils.damp(rim.position.y, -0.35 - pointerY * 3.5, 5, delta);
    coreGlow.position.x = MathUtils.damp(coreGlow.position.x, pointerX * 2.2, 5, delta);
    coreGlow.position.y = MathUtils.damp(coreGlow.position.y, 0.4 - pointerY * 1.8, 5, delta);

    renderer.render(scene, camera);
    if (!presenting) {
      presenting = true;
      onFrame();
    }

    // Continuous smooth ambient float while visible in viewport
    if (visible && !lost) invalidate();
  }

  function move(event: PointerEvent) {
    if (!visible || compact || !media.matches || event.pointerType !== 'mouse')
      return;
    const bounds = pointerTarget.getBoundingClientRect();
    pointerX =
      MathUtils.clamp(
        (event.clientX - bounds.left) / bounds.width - 0.5,
        -0.5,
        0.5,
      ) * 0.42;
    pointerY =
      MathUtils.clamp(
        (event.clientY - bounds.top) / bounds.height - 0.5,
        -0.5,
        0.5,
      ) * 0.26;
    invalidate();
  }

  function resetPointer() {
    pointerX = 0;
    pointerY = 0;
    invalidate();
  }

  function loseContext(event: Event) {
    event.preventDefault();
    lost = true;
    presenting = false;
    stop();
    onFallback();
  }

  function restoreContext() {
    lost = false;
    invalidate();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(host);
  const cue = ScrollTrigger.create({
    trigger: pointerTarget,
    start: 'top top',
    end: 'bottom top',
    onUpdate: ({ progress }) => {
      scroll = progress * (compact ? 0.36 : 1);
      invalidate();
    },
  });
  scroll = cue.progress * (compact ? 0.36 : 1);
  group.rotation.set(0.27 - scroll * 0.24, -0.34 + scroll * 0.42, -0.08);

  pointerTarget.addEventListener('pointermove', move, { passive: true });
  pointerTarget.addEventListener('pointerleave', resetPointer);
  canvas.addEventListener('webglcontextlost', loseContext);
  canvas.addEventListener('webglcontextrestored', restoreContext);
  resize();

  return {
    setVisible(active) {
      visible = active;
      if (active) invalidate();
      else {
        pointerX = 0;
        pointerY = 0;
        stop();
      }
    },
    dispose() {
      stop();
      observer.disconnect();
      cue.kill();
      pointerTarget.removeEventListener('pointermove', move);
      pointerTarget.removeEventListener('pointerleave', resetPointer);
      canvas.removeEventListener('webglcontextlost', loseContext);
      canvas.removeEventListener('webglcontextrestored', restoreContext);
      for (const item of disposables) item.dispose();
      sculpture.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
};
