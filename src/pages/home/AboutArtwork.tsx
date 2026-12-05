import { BrandMark } from '../../components/BrandMark';
import { useArtworkScene } from './scene/useArtworkScene';

const loadAboutScene = () =>
  import('./scene/aboutScene').then((module) => module.createAboutScene);

export function AboutArtwork() {
  const { frame, layer } = useArtworkScene(loadAboutScene);

  return (
    <div ref={frame} className="home-about__art" aria-hidden="true">
      <BrandMark size={192} loading="lazy" />
      <div ref={layer} className="home-about__scene" />
    </div>
  );
}
