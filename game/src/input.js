// Mouse and keyboard input for the game: where the pointer is, what it
// hovers, what was clicked, and which keys were pressed this frame.
export function createInput(canvas) {
  const input = {
    mouseX: 640,
    mouseY: 360,
    mouseInside: false,
    clicked: null, // { x, y } of the last click, consumed once per frame
    keysPressed: new Set(),
    keyDown: new Set(),
  };

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const point = canvasPoint(event);
    input.mouseX = point.x;
    input.mouseY = point.y;
    input.mouseInside = true;
  });
  canvas.addEventListener('mouseleave', () => {
    input.mouseInside = false;
  });
  canvas.addEventListener('click', (event) => {
    const point = canvasPoint(event);
    input.clicked = { x: point.x, y: point.y };
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    input.keysPressed.add(event.key);
    input.keyDown.add(event.key);
  });
  window.addEventListener('keyup', (event) => {
    input.keyDown.delete(event.key);
  });
  return input;
}

/** True once for the frame in which the key was pressed. */
export function wasKeyPressed(input, key) {
  return input.keysPressed.has(key);
}

/** The click from this frame, or null when there was none. */
export function takeClick(input) {
  const click = input.clicked;
  input.clicked = null;
  return click;
}

/** Clear the per-frame key presses at the end of a frame. */
export function endFrameInput(input) {
  input.keysPressed.clear();
}

/** True when the point lies inside the rectangle. */
export function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}
