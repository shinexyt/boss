import { CONFIG } from "../config.js";

const percentage = (value, max) => `${Math.max(0, Math.min(100, value / max * 100))}%`;

export class HUD {
  constructor(element) {
    this.element = element;
  }

  show() {
    this.element.classList.add("active");
  }

  hide() {
    this.element.classList.remove("active");
  }

  update(player, boss, elapsed) {
    this.element.innerHTML = `
      <div class="hud-top"><strong class="hud-label">${boss.data.boss_name}</strong><span>${this.formatTime(elapsed)}</span></div>
      <div class="bar"><div class="bar-fill boss-fill" style="width:${percentage(boss.hp, boss.maxHp)}"></div></div>
      <div class="hud-top"><strong class="hud-label">PLAYER HP</strong><span>${Math.ceil(player.hp)} / ${CONFIG.playerMaxHP}</span></div>
      <div class="bar"><div class="bar-fill player-fill" style="width:${percentage(player.hp, CONFIG.playerMaxHP)}"></div></div>
    `;
  }

  formatTime(milliseconds) {
    const seconds = milliseconds / 1000;
    return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
  }
}
