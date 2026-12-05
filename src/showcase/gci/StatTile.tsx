import type { ReactNode } from 'react';

// Adaptado do StatTile do GCI. As classes ficam restritas à demonstração.
export function StatTileRow({ children }: { children: ReactNode }) {
  return <div className="gci-indicators">{children}</div>;
}

export function StatTile({
  label,
  value,
  sublabel,
}: {
  label: ReactNode;
  value: ReactNode;
  sublabel?: ReactNode;
}) {
  return (
    <article className="gci-panel gci-stat">
      <span>{label}</span>
      <strong>{value}</strong>
      {sublabel && <small>{sublabel}</small>}
    </article>
  );
}
