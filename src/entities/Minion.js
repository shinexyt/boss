import { CONFIG } from "../config.js";

export class Minion {
  constructor(x, y, direction) {
    this.x = x;
    this.y = y;
    this.direction = direction;
    this.hp = CONFIG.minionHP;
    this.radius = CONFIG.minionRadius;
    this.damage = CONFIG.minionDamage;
    this.active = true;
    this.phase = Math.random() * Math.PI * 2;
  }

  update(delta) {
    this.y += CONFIG.minionSpeed * delta;
    this.x += Math.sin(this.y * 0.035 + this.phase) * 0.7 * delta;
  }

  damagePlayer() {
    return this.damage;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.y * 0.02);
    ctx.fillStyle = "#f59e0b";
    ctx.strokeStyle = "#ffedd5";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let index = 0; index < 6; index += 1) {
      const angle = -Math.PI / 2 + index * Math.PI / 3;
      const radius = index % 2 === 0 ? this.radius : this.radius * 0.55;
      const pointX = Math.cos(angle) * radius;
      const pointY = Math.sin(angle) * radius;
      index === 0 ? ctx.moveTo(pointX, pointY) : ctx.lineTo(pointX, pointY);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
