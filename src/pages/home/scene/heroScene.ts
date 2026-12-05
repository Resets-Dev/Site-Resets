import {
  ACESFilmicToneMapping,
  AmbientLight,
  DirectionalLight,
  MathUtils,
  OrthographicCamera,
  Scene,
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
  renderer.toneMappingExposure = 1.13;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new OrthographicCamera(-2, 2, 2, -2, 0.1, 20);
  camera.position.z = 7;
  const sculpture = createResetSculpture(
    getComputedStyle(host).getPropertyValue('--color-panel').trim(),
    light,
  );
  const { group } = sculpture;
  scene.add(group, new AmbientLight('#d1dfff', 1.34));

  const key = new DirectionalLight('#f0f3ff', 3.0);
  key.position.set(-3.6, 5.0, 5.5);
  const rim = new DirectionalLight('#96b2f5', 1.65);
  rim.position.set(3.5, -0.35, 1.8);
  scene.add(key, rim);

  const media = window.matchMedia('(hover: hover) and (pointer: fine)');
  let visible = false;
  let lost = false;
  let frame = 0;
  let previousTime = 0;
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
      light ? 1.1 : 1.55,
      Math.sqrt(850_000 / (width * height)),
    );
    if (
      renderSize.width === width &&
      renderSize.height === height &&
      renderSize.ratio === ratio
    )
      return;
    renderSize = { width, height, ratio };
    const unit = (compact ? 1.84 : 2.18) / Math.min(width, height);
    camera.left = -width * unit;
    camera.right = width * unit;
    camera.top = height * unit;
    camera.bottom = -height * unit;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    group.position.x = width / height > 1.4 ? 0.06 : 0.1;
    invalidate();
  }

  function draw(time: number) {
    frame = 0;
    if (!visible || lost) return;

    const delta = previousTime
      ? Math.min((time - previousTime) / 1000, 0.05)
      : 1 / 60;
    previousTime = time;
    entrance = Math.min(1, entrance + delta * 1.9);
    const reveal = 1 - (1 - entrance) ** 3;
    const tiltX = 0.29 + pointerY - scroll * 0.22;
    const tiltY = -0.37 + pointerX + scroll * 0.38;
    group.rotation.x = MathUtils.damp(group.rotation.x, tiltX, 7, delta);
    group.rotation.y = MathUtils.damp(group.rotation.y, tiltY, 7, delta);
    group.rotation.z = -0.09 + reveal * 0.09 - scroll * 0.12;
    group.scale.setScalar(0.88 + reveal * 0.12);
    group.position.y = 0.02 + (1 - reveal) * -0.16 + scroll * 0.16;

    renderer.render(scene, camera);
    if (!presenting) {
      presenting = true;
      onFrame();
    }

    const moving =
      entrance < 1 ||
      Math.abs(group.rotation.x - tiltX) + Math.abs(group.rotation.y - tiltY) >
        0.001;
    if (moving) invalidate();
    else previousTime = 0;
  }

  function move(event: PointerEvent) {
    if (!visible || compact || !media.matches || event.pointerType !== 'mouse')
      return;
    const bounds = host.getBoundingClientRect();
    pointerX =
      MathUtils.clamp(
        (event.clientX - bounds.left) / bounds.width - 0.5,
        -0.5,
        0.5,
      ) * 0.28;
    pointerY =
      MathUtils.clamp(
        (event.clientY - bounds.top) / bounds.height - 0.5,
        -0.5,
        0.5,
      ) * 0.18;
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
    trigger: host.closest('section') ?? host,
    start: 'top top',
    end: 'bottom top',
    onUpdate: ({ progress }) => {
      scroll = progress * (compact ? 0.36 : 1);
      invalidate();
    },
  });
  scroll = cue.progress * (compact ? 0.36 : 1);
  group.rotation.set(0.29 - scroll * 0.22, -0.37 + scroll * 0.38, -0.09);

  host.addEventListener('pointermove', move, { passive: true });
  host.addEventListener('pointerleave', resetPointer);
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
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', resetPointer);
      canvas.removeEventListener('webglcontextlost', loseContext);
      canvas.removeEventListener('webglcontextrestored', restoreContext);
      sculpture.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
};
