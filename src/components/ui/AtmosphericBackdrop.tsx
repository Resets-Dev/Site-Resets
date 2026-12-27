import type { StudioTheme } from '../../hooks/useTheme';

export function AtmosphericBackdrop({
  theme,
  accentColor,
}: {
  theme: StudioTheme;
  accentColor: string | null;
}) {
  return (
    <div
      aria-hidden="true"
      className="neural-atmosphere pointer-events-none fixed inset-0 z-0"
      data-theme={theme}
    >
      <div
        className="neural-atmosphere-field"
        style={{
          background: `radial-gradient(ellipse at center, ${accentColor ?? '#4868BA'}22, transparent 66%)`,
        }}
      />
      <div className="neural-atmosphere-grid" />
    </div>
  );
}
