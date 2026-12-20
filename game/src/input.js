// Keyboard + mouse: arrows/WASD pitch and roll, Shift/Ctrl throttle, wheel trims
// throttle, mouse drag steers, Space drops a crate, C camera, H hangar.
export function makeInput(canvas, hooks) {
  const keys = new Set();
  const state = { pitch: 0, roll: 0, throttle: 0, dragX: 0, dragY: 0, dragging: false };
  addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (!e.repeat) hooks.onKey(e.code);
    keys.add(e.code);
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  canvas.addEventListener('pointerdown', (e) => { state.dragging = true; state.dragX = e.clientX; state.dragY = e.clientY; });
  addEventListener('pointerup', () => { state.dragging = false; state.pitch = 0; state.roll = 0; });
  addEventListener('pointermove', (e) => {
    if (!state.dragging) return;
    state.roll = Math.max(-1, Math.min(1, (e.clientX - state.dragX) / 130));
    state.pitch = Math.max(-1, Math.min(1, (state.dragY - e.clientY) / 130));
  });
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); hooks.onWheel(Math.sign(e.deltaY)); }, { passive: false });
  return {
    read() {
      let pitch = state.pitch, roll = state.roll, throttle = 0;
      if (keys.has('ArrowUp') || keys.has('KeyW')) pitch += 1;
      if (keys.has('ArrowDown') || keys.has('KeyS')) pitch -= 1;
      if (keys.has('ArrowLeft') || keys.has('KeyA')) roll -= 1;
      if (keys.has('ArrowRight') || keys.has('KeyD')) roll += 1;
      if (keys.has('ShiftLeft') || keys.has('ShiftRight')) throttle += 1;
      if (keys.has('ControlLeft') || keys.has('ControlRight')) throttle -= 1;
      return {
        pitch: Math.max(-1, Math.min(1, pitch)),
        roll: Math.max(-1, Math.min(1, roll)),
        throttle,
      };
    },
  };
}
