import type { ReactNode } from 'react';
import { hasRealMedia } from '../config/media';

interface RealMediaSlotProps {
  src?: string;
  avifSrc?: string;
  alt: string;
  label: string;
  sublabel?: string;
  className?: string;
  variant?: 'service' | 'founder' | 'project' | 'team';
  aspect?: '16/10' | '4/3' | '4/5' | '16/9' | '21/9';
  priority?: boolean;
  fallbackVisual?: ReactNode;
}

export function RealMediaSlot({
  src,
  avifSrc,
  alt,
  label,
  sublabel,
  className,
  variant = 'service',
  aspect = '16/10',
  priority = false,
  fallbackVisual,
}: RealMediaSlotProps) {
  const showRealPhoto = hasRealMedia(src);
  const showAvif = hasRealMedia(avifSrc);

  return (
    <div
      className={[
        'media-slot',
        `media-slot--${variant}`,
        showRealPhoto ? 'media-slot--loaded' : 'media-slot--placeholder',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ aspectRatio: aspect }}
    >
      {showRealPhoto && src ? (
        <picture className="media-slot__picture">
          {showAvif && avifSrc && <source srcSet={avifSrc} type="image/avif" />}
          <img
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            className="media-slot__img"
          />
        </picture>
      ) : (
        <div className="media-slot__stage" role="img" aria-label={alt}>
          <div className="media-slot__mesh" aria-hidden="true" />
          <div className="media-slot__glow" aria-hidden="true" />
          <div className="media-slot__content">
            {fallbackVisual}
            <div className="media-slot__caption">
              <span className="media-slot__label">{label}</span>
              {sublabel && <span className="media-slot__sub">{sublabel}</span>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
