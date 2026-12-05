import mark from '../assets/brand/resets.png';

export function BrandMark({
  size = 44,
  loading,
  className,
}: {
  size?: number;
  loading?: 'lazy' | 'eager';
  className?: string;
}) {
  return (
    <img
      className={['brand-mark', className].filter(Boolean).join(' ')}
      data-brand-mark
      src={mark}
      alt=""
      width={size}
      height={Math.round((size * 1247) / 1261)}
      loading={loading}
    />
  );
}
