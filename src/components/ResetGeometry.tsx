import type { ComponentPropsWithRef } from 'react';

export function ResetGeometry({
  className,
  children,
  ...props
}: ComponentPropsWithRef<'div'>) {
  return (
    <div
      {...props}
      className={['reset-geometry', className].filter(Boolean).join(' ')}
      aria-hidden="true"
    >
      <div className="reset-geometry__field">
        <div className="reset-geometry__arc" />
        <div className="reset-geometry__cut" />
        <div className="reset-geometry__register" />
      </div>
      {children}
    </div>
  );
}
