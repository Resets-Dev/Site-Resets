import { useRef, type PointerEvent, type RefObject } from 'react';
import type { PointerCoords } from '../../hooks/usePointerTracker';
import type { useDeviceMotion } from '../../hooks/useDeviceMotion';

export function LogoTouchControl({
  pointer,
  device,
  panel = false,
  desktop = false,
}: {
  pointer: RefObject<PointerCoords>;
  device: ReturnType<typeof useDeviceMotion>;
  panel?: boolean;
  desktop?: boolean;
}) {
  const touch = useRef<{
    id: number;
    x: number;
    y: number;
    moved: boolean;
  } | null>(null);
  function start(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== 'touch' && event.pointerType !== 'pen') return;
    touch.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      moved: false,
    };
    device.dragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent<HTMLButtonElement>) {
    const start = touch.current;
    if (!start || start.id !== event.pointerId || !device.dragging.current)
      return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.hypot(dx, dy) > 5) start.moved = true;
    pointer.current.nx = Math.max(-1, Math.min(1, dx / 65));
    pointer.current.ny = Math.max(-1, Math.min(1, -dy / 65));
  }
  function end() {
    device.dragging.current = false;
    if (!device.tracking) pointer.current.nx = pointer.current.ny = 0;
  }
  return (
    <button
      data-logo-anchor
      className={
        desktop
          ? 'neural-logo-touch panel-logo-anchor-desktop'
          : panel
            ? 'neural-logo-touch panel-logo-control'
            : 'neural-logo-touch'
      }
      type="button"
      aria-label={
        device.permission === 'prompt'
          ? 'Ativar movimento da logo'
          : 'Interagir com a logo 3D'
      }
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
      onClick={() => {
        if (!touch.current?.moved) void device.requestPermission();
        touch.current = null;
      }}
    />
  );
}
