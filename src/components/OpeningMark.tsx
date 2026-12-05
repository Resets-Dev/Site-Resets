import { BrandMark } from './BrandMark';

export function OpeningMark() {
  return (
    <div className="motion-opening" aria-hidden="true">
      <div className="motion-opening__mark">
        <BrandMark size={152} loading="eager" />
        <span className="motion-opening__mask">
          <i className="motion-opening__arrow" />
        </span>
      </div>
    </div>
  );
}
