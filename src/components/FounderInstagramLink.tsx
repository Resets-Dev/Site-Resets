import './FounderInstagramLink.css';

export function FounderInstagramLink({ name, href }: { name: string; href: string }) {
  return (
    <a
      className="founder-instagram"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Instagram de ${name} (abre em nova aba)`}
    >
      <span className="founder-instagram__badge">
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.2" cy="6.8" r="1" />
        </svg>
      </span>
    </a>
  );
}
