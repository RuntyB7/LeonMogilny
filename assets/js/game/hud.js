// Everything the player reads: star counter, play toggle, controls help and screen-reader status.
export class Hud {
  constructor({ stars, toggle, help, status }) {
    this.stars = stars;
    this.toggle = toggle;
    this.help = help;
    this.status = status;
    // Total is rendered by Jekyll (home star + one per featured project), see _includes/header.html.
    this.total = Number(stars.dataset.total) || 0;
  }

  setStars(count) {
    const shown = Math.min(this.total, count);
    this.stars.textContent = '★'.repeat(shown) + '☆'.repeat(this.total - shown);
    this.stars.setAttribute('aria-label', `${shown} of ${this.total} stars collected`);
  }

  setAvailable(available) { this.toggle.disabled = !available; }

  setPlaying(playing) {
    document.body.classList.toggle('playing', playing);
    this.help.hidden = !playing;
    this.toggle.textContent = playing ? '■ Exit game' : '▶ Play';
    this.toggle.setAttribute('aria-pressed', String(playing));
  }

  announce(message) { this.status.textContent = message; }
}
