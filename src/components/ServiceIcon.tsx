import type { ServiceKey } from '../config/services';

const icons = {
  sistemas: (
    <>
      <polyline points="8 6 2 12 8 18" />
      <polyline points="16 6 22 12 16 18" />
    </>
  ),
  manutencao: (
    <>
      <rect x="4" y="4" width="16" height="10" rx="1" />
      <line x1="8" y1="18" x2="16" y2="18" />
      <line x1="12" y1="14" x2="12" y2="18" />
    </>
  ),
  redes: (
    <>
      <circle cx="12" cy="12" r="2" />
      <path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8" />
    </>
  ),
  seguranca: (
    <>
      <rect x="2" y="7" width="15" height="11" rx="2" />
      <path d="M17 10l5-3v10l-5-3" />
    </>
  ),
};

export function ServiceIcon({
  service,
  size = 26,
  className,
}: {
  service: ServiceKey;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      {icons[service]}
    </svg>
  );
}
