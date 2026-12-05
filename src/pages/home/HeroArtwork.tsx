import { ResetGeometry } from '../../components/ResetGeometry';
import { useArtworkScene } from './scene/useArtworkScene';

const loadHeroScene = () =>
  import('./scene/heroScene').then((module) => module.createHeroScene);

export function HeroArtwork() {
  const { frame, layer } = useArtworkScene(loadHeroScene);
  return (
    <ResetGeometry ref={frame} className="home-hero__geometry">
      <div ref={layer} className="home-hero__scene" />
      <div className="home-hero__stage-badge" aria-hidden="true">
        <span className="home-hero__stage-pulse" />
        <span>Sistemas · Redes · Hardware · Segurança</span>
      </div>
    </ResetGeometry>
  );
}
