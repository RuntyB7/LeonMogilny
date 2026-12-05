// Draws the game state onto the page: the player sprite, the interaction hint and the camera.
import { CAMERA } from './config.js';

export class Renderer {
  facing = 'right';

  constructor({ sprite, hint }) {
    this.sprite = sprite;
    this.hint = hint;
  }

  show(visible) {
    this.sprite.hidden = !visible;
    if (!visible) this.hint.hidden = true;
  }

  render(body, pose, direction) {
    if (direction) this.facing = direction > 0 ? 'right' : 'left';
    this.sprite.style.transform = `translate(${body.x}px, ${body.y}px)`;
    // Hooks for sprite animation in CSS: #player[data-pose="run"][data-facing="left"] …
    this.sprite.dataset.pose = pose;
    this.sprite.dataset.facing = this.facing;

    const canInteract = Boolean(body.support?.interactable);
    this.hint.hidden = !canInteract;
    if (canInteract) this.hint.style.transform = `translate(${Math.max(0, body.x - 25)}px, ${Math.max(0, body.y - 28)}px)`;

    this.follow(body);
  }

  // Scroll only when the player nears the viewport edge, so normal reading scroll is undisturbed.
  follow(body) {
    const top = body.y - scrollY;
    if (top < CAMERA.margin || top > innerHeight - CAMERA.margin) {
      window.scrollTo(scrollX, Math.max(0, body.y - innerHeight * CAMERA.anchor));
    }
  }
}
