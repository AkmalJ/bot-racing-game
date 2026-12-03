// input.js — keyboard state for the player car: arrows or WASD to drive,
// Space or Shift as the handbrake, Enter to start and restart.

export function createInput() {
  const input = { up: false, down: false, left: false, right: false, handbrake: false, confirm: false };
  const down = (code, value) => {
    if (code === 'ArrowUp' || code === 'KeyW') input.up = value;
    else if (code === 'ArrowDown' || code === 'KeyS') input.down = value;
    else if (code === 'ArrowLeft' || code === 'KeyA') input.left = value;
    else if (code === 'ArrowRight' || code === 'KeyD') input.right = value;
    else if (code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight') input.handbrake = value;
    else if (code === 'Enter') input.confirm = value;
  };
  window.addEventListener('keydown', (e) => {
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
    down(e.code, true);
  });
  window.addEventListener('keyup', (e) => down(e.code, false));
  return input;
}
