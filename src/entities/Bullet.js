export class Bullet {
  constructor({ x, y, vx, vy, damage, faction, radius, color }) {
    Object.assign(this, { x, y, vx, vy, damage, faction, radius, color });
    this.active = true;
  }

  update(delta) {
    this.x += this.vx * delta;
    this.y += this.vy * delta;
  }

  isOutside(width, height) {
    const margin = this.radius * 3;
    return this.x < -margin || this.x > width + margin || this.y < -margin || this.y > height + margin;
  }

  draw(ctx) {
    ctx.save();
    ctx.fillStyle = this.color;
    ctx.shadowBlur = this.radius * 2;
    ctx.shadowColor = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
