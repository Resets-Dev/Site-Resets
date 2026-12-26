import type { StudioTheme } from '../../hooks/useTheme';

interface AtmosphericBackdropProps {
  theme: StudioTheme;
  accentColor: string | null;
}

export function AtmosphericBackdrop({
  theme,
  accentColor,
}: AtmosphericBackdropProps) {
  const isDark = theme === 'dark';

  return (
    <div
      aria-hidden="true"
      className={`neural-atmosphere pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-700 ${
        isDark ? 'bg-[#050716]' : 'bg-[#EDF0F7]'
      }`}
    >
      {/* Camada 1: Azul índigo (#1E3A8A) com respiração lenta */}
      <div
        className="ambient-orb ambient-orb--indigo absolute -top-[18%] -left-[12%] h-[68vmax] w-[68vmax] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(30, 58, 138, 0.55) 0%, rgba(30, 58, 138, 0.12) 48%, transparent 72%)',
          filter: 'blur(120px)',
          opacity: isDark ? 0.68 : 0.24,
        }}
      />

      {/* Camada 2: Violeta profundo (#312E81) */}
      <div
        className="ambient-orb ambient-orb--violet absolute -right-[16%] -bottom-[20%] h-[72vmax] w-[72vmax] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(49, 46, 129, 0.58) 0%, rgba(49, 46, 129, 0.14) 50%, transparent 74%)',
          filter: 'blur(120px)',
          opacity: isDark ? 0.62 : 0.2,
        }}
      />

      {/* Camada 3: Toque sutil de azul ciano (#0284C7) */}
      <div
        className="ambient-orb ambient-orb--cyan absolute top-[22%] left-[38%] h-[48vmax] w-[48vmax] -translate-x-1/2 rounded-full"
        style={{
          background: accentColor
            ? `radial-gradient(circle, ${accentColor}40 0%, rgba(2, 132, 199, 0.16) 45%, transparent 72%)`
            : 'radial-gradient(circle, rgba(2, 132, 199, 0.34) 0%, rgba(2, 132, 199, 0.08) 46%, transparent 72%)',
          filter: 'blur(120px)',
          opacity: isDark ? 0.48 : 0.2,
          transition: 'background 650ms ease',
        }}
      />

      {/* Grade futurista ultra-discreta (opacity: 0.04) desaparecendo nas bordas com máscara radial */}
      <div
        className="absolute inset-0"
        style={{
          opacity: isDark ? 0.04 : 0.055,
          backgroundImage: `
            linear-gradient(to right, ${isDark ? '#FFFFFF' : '#0F172A'} 1px, transparent 1px),
            linear-gradient(to bottom, ${isDark ? '#FFFFFF' : '#0F172A'} 1px, transparent 1px)
          `,
          backgroundSize: '56px 56px',
          maskImage:
            'radial-gradient(ellipse 72% 68% at 50% 50%, #000 22%, transparent 82%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 72% 68% at 50% 50%, #000 22%, transparent 82%)',
        }}
      />
    </div>
  );
}
