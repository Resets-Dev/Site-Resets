import {
  ACESFilmicToneMapping,
  AmbientLight,
  Group,
  LineBasicMaterial,
  LineLoop,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  RingGeometry,
  Scene,
  TorusGeometry,
  Vector3,
  BufferGeometry,
  WebGLRenderer,
} from 'three';

export interface EcosystemSceneController {
  setPointer(nx: number, ny: number): void;
  setPaused(paused: boolean): void;
  dispose(): void;
}

export function createEcosystemScene(
  host: HTMLDivElement,
  onReady?: () => void,
): EcosystemSceneController | null {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return null;
  }

  const compact = window.matchMedia(
    '(max-width: 720px), (pointer: coarse)',
  ).matches;
  const constrained =
    navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4;
  const light = compact || constrained;

  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', {
    alpha: true,
    antialias: !light,
    powerPreference: 'low-power',
  });
  if (!context) return null;

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, context, alpha: true });
  } catch {
    context.getExtension('WEBGL_lose_context')?.loseContext();
    return null;
  }

  host.append(canvas);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, 0.1, 40);
  camera.position.set(0, 0.15, 8.6);

  const rig = new Group();
  scene.add(rig, new AmbientLight('#d1dfff', 0.9));

  const disposables: Array<{ dispose(): void }> = [];

  // Subtle architectural spatial rings establishing depth around the core
  const innerTorusGeo = new TorusGeometry(2.05, 0.008, 8, light ? 64 : 120);
  const innerTorusMat = new MeshBasicMaterial({
    color: '#7f97e2',
    transparent: true,
    opacity: 0.24,
  });
  const innerTorus = new Mesh(innerTorusGeo, innerTorusMat);
  innerTorus.rotation.set(0.35, 0.12, 0);
  rig.add(innerTorus);
  disposables.push(innerTorusGeo, innerTorusMat);

  const outerTorusGeo = new TorusGeometry(3.45, 0.006, 8, light ? 72 : 128);
  const outerTorusMat = new MeshBasicMaterial({
    color: '#4e5ea8',
    transparent: true,
    opacity: 0.22,
  });
  const outerTorus = new Mesh(outerTorusGeo, outerTorusMat);
  outerTorus.rotation.set(-0.48, 0.28, 0.2);
  rig.add(outerTorus);
  disposables.push(outerTorusGeo, outerTorusMat);

  const discGeo = new RingGeometry(2.55, 2.575, light ? 64 : 112);
  const discMat = new MeshBasicMaterial({
    color: '#9db4f4',
    transparent: true,
    opacity: 0.12,
  });
  const disc = new Mesh(discGeo, discMat);
  disc.position.z = -1.2;
  rig.add(disc);
  disposables.push(discGeo, discMat);

  // Subtle spatial perspective frame receding into depth
  if (!light) {
    const framePts = [
      new Vector3(-4.6, -2.55, -2.8),
      new Vector3(4.6, -2.55, -2.8),
      new Vector3(4.6, 2.55, -2.8),
      new Vector3(-4.6, 2.55, -2.8),
    ];
    const frameGeo = new BufferGeometry().setFromPoints(framePts);
    const frameMat = new LineBasicMaterial({
      color: '#5264b5',
      transparent: true,
      opacity: 0.16,
    });
    const frameLoop = new LineLoop(frameGeo, frameMat);
    rig.add(frameLoop);
    disposables.push(frameGeo, frameMat);
  }

  let frame = 0;
  let paused = false;
  let lost = false;
  let presented = false;
  let previousTime = 0;
  let elapsed = 0;
  let targetX = 0;
  let targetY = 0;

  function schedule() {
    if (!paused && !lost && !document.hidden && !frame) {
      frame = requestAnimationFrame(render);
    }
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
  }

  function resize() {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(
      window.devicePixelRatio || 1,
      light ? 1.1 : 1.5,
      Math.sqrt(960_000 / (width * height)),
    );
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    schedule();
  }

  function render(time: number) {
    frame = 0;
    if (paused || lost || document.hidden) return;
    const delta = previousTime
      ? Math.min((time - previousTime) / 1000, 0.05)
      : 1 / 60;
    previousTime = time;
    elapsed += delta;

    rig.rotation.y = MathUtils.damp(
      rig.rotation.y,
      targetX * 0.22 + Math.sin(elapsed * 0.25) * 0.04,
      4.5,
      delta,
    );
    rig.rotation.x = MathUtils.damp(
      rig.rotation.x,
      -targetY * 0.15 + Math.cos(elapsed * 0.2) * 0.03,
      4.5,
      delta,
    );

    innerTorus.rotation.z = elapsed * 0.08;
    outerTorus.rotation.z = -elapsed * 0.05;
    disc.rotation.z = elapsed * 0.035;

    renderer.render(scene, camera);
    if (!presented) {
      presented = true;
      onReady?.();
    }
    schedule();
  }

  function onVisibility() {
    if (document.hidden) stop();
    else schedule();
  }

  function onLost(event: Event) {
    event.preventDefault();
    lost = true;
    stop();
  }

  function onRestored() {
    lost = false;
    schedule();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(host);
  document.addEventListener('visibilitychange', onVisibility);
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);
  resize();

  return {
    setPointer(nx, ny) {
      targetX = MathUtils.clamp(nx, -1, 1);
      targetY = MathUtils.clamp(ny, -1, 1);
    },
    setPaused(nextPaused) {
      paused = nextPaused;
      if (paused) stop();
      else schedule();
    },
    dispose() {
      stop();
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      for (const item of disposables) item.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
