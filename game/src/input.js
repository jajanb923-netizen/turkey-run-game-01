// Keyboard and mouse input, kept apart from the game rules so the
// world only ever sees a plain object: which directions are held,
// which actions were just pressed, and where the mouse clicked.
import { KEYS } from './config.js';

function matches(list, code) {
  return list.indexOf(code) !== -1;
}

export class Input {
  constructor(canvas) {
    this.held = new Set();
    this.pressed = new Set();
    this.mouseX = 0;
    this.mouseY = 0;
    this.clicked = false;
    this.canvas = canvas;
    this.onFirstGesture = null;

    window.addEventListener('keydown', (event) => {
      if (matches(KEYS.jump, event.code) || matches(KEYS.left, event.code) || matches(KEYS.right, event.code)) {
        event.preventDefault();
      }
      if (!event.repeat) this.pressed.add(event.code);
      this.held.add(event.code);
      if (this.onFirstGesture) this.onFirstGesture();
    });
    window.addEventListener('keyup', (event) => {
      this.held.delete(event.code);
    });
    window.addEventListener('blur', () => {
      this.held.clear();
    });
    canvas.addEventListener('mousemove', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
      this.mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
    });
    canvas.addEventListener('mousedown', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
      this.mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
      this.clicked = true;
      if (this.onFirstGesture) this.onFirstGesture();
    });
  }

  isHeld(list) {
    return list.some((code) => this.held.has(code));
  }

  wasPressed(list) {
    return list.some((code) => this.pressed.has(code));
  }

  /** Snapshot the frame's input for the world, then clear one-shot state. */
  snapshot() {
    const state = {
      left: this.isHeld(KEYS.left),
      right: this.isHeld(KEYS.right),
      jump: this.wasPressed(KEYS.jump),
      hide: this.isHeld(KEYS.hide),
      dash: this.wasPressed(KEYS.dash),
      mute: this.wasPressed(['KeyM']),
      anyKey: this.pressed.size > 0,
      clicked: this.clicked,
      mouseX: this.mouseX,
      mouseY: this.mouseY,
    };
    this.pressed.clear();
    this.clicked = false;
    return state;
  }

  /** True when the mouse is over a rectangle, used for menu buttons. */
  mouseOver(rect) {
    return (
      this.mouseX >= rect.x &&
      this.mouseX <= rect.x + rect.width &&
      this.mouseY >= rect.y &&
      this.mouseY <= rect.y + rect.height
    );
  }
}
