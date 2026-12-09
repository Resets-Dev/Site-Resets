import { events, type RootStore } from '@react-three/fiber';

export function sceneEvents(store: RootStore) {
  const manager = events(store);
  const handlers = manager.handlers;
  if (!handlers) return manager;
  const move = handlers.onPointerMove;
  const leave = handlers.onPointerLeave;
  let pending: Event | undefined;
  let frame = 0;

  function cancelMove() {
    cancelAnimationFrame(frame);
    frame = 0;
    pending = undefined;
  }

  handlers.onPointerMove = (event) => {
    if (event.target !== store.getState().gl.domElement) {
      cancelMove();
      leave(event);
      return;
    }
    pending = event;
    if (!frame) {
      frame = requestAnimationFrame(() => {
        const latest = pending;
        frame = 0;
        pending = undefined;
        if (latest) move(latest);
      });
    }
  };
  handlers.onPointerLeave = (event) => {
    cancelMove();
    leave(event);
  };
  const disconnect = manager.disconnect;
  manager.disconnect = () => {
    cancelMove();
    disconnect?.();
  };
  return manager;
}
