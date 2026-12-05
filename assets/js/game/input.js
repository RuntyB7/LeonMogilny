// Keyboard state for play mode. Held keys drive movement; presses (jump, drop, interact) are latched
// until the simulation consumes them so short taps between frames are not lost.
export const KEYMAP = Object.freeze({
  a: 'left', arrowleft: 'left',
  d: 'right', arrowright: 'right',
  ' ': 'jump', w: 'jump', arrowup: 'jump',
  s: 'drop', arrowdown: 'drop',
  e: 'interact',
});

export class Input {
  held = new Set();
  pressed = new Set();

  constructor({ isActive, onExit, target = window, doc = document }) {
    target.addEventListener('keydown', (event) => {
      if (!isActive()) return;
      if (event.key === 'Escape' && !doc.querySelector('dialog[open]')) { onExit(); return; }
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      // Leave keys alone while the user is operating real controls.
      if (event.target.closest?.('input,textarea,select,button,a,[contenteditable],dialog')) return;
      const action = KEYMAP[event.key.toLowerCase()];
      if (!action) return;
      event.preventDefault();
      if (!this.held.has(action)) this.pressed.add(action);
      this.held.add(action);
    });
    target.addEventListener('keyup', (event) => {
      const action = KEYMAP[event.key.toLowerCase()];
      if (action) this.held.delete(action);
    });
    target.addEventListener('blur', () => this.clear());
    doc.addEventListener('visibilitychange', () => this.clear());
  }

  consume(action) {
    const had = this.pressed.has(action);
    this.pressed.delete(action);
    return had;
  }

  /** The player's intent for one simulation step. */
  intent() {
    return {
      direction: Number(this.held.has('right')) - Number(this.held.has('left')),
      jump: this.consume('jump'),
      interact: this.consume('interact'),
      drop: this.consume('drop'),
    };
  }

  clear() { this.held.clear(); this.pressed.clear(); }
}
