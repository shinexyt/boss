import { CONFIG } from "../config.js";
import { Bullet } from "./Bullet.js";

export class Player {
  constructor(width, height) {
    this.x = width / 2;
    this.y = height - CONFIG.playerBottomOffset;
    this.hp = CONFIG.playerMaxHP;
    this.fireCooldown = 0;
    this.invincibleUntil = 0;
    this.hitUntil = 0;
    this.slowUntil = 0;
    this.targetX = this.x;
    this.targetY = this.y;
  }

  update(delta, now, input, bounds) {
    const speedMultiplier = now < this.slowUntil ? CONFIG.slowPlayerFactor : 1;
    const maxStep = CONFIG.playerMoveSpeed * speedMultiplier * delta;
    const keyboardX = input.horizontal * maxStep;
    const keyboardY = input.vertical * maxStep;
    if (input.hasPointer) {
      this.targetX = Math.min(bounds.right, Math.max(bounds.left, input.pointerX));
      this.targetY = Math.min(bounds.bottom, Math.max(bounds.top, input.pointerY));
      this.x += Math.max(-maxStep * 2, Math.min(maxStep * 2, this.targetX - this.x));
      this.y += Math.max(-maxStep * 2, Math.min(maxStep * 2, this.targetY - this.y));
    } else {
      this.x += keyboardX;
      this.y += keyboardY;
    }
    this.x = Math.min(bounds.right, Math.max(bounds.left, this.x));
    this.y = Math.min(bounds.bottom, Math.max(bounds.top, this.y));
    this.fireCooldown = Math.max(0, this.fireCooldown - delta * CONFIG.millisecondsPerFrame);
  }

  fire() {
    if (this.fireCooldown > 0) return null;
    this.fireCooldown = CONFIG.playerFireInterval;
    return new Bullet({
      x: this.x, y: this.y - CONFIG.playerVisualRadius, vx: 0, vy: -CONFIG.playerBulletSpeed,
      damage: CONFIG.playerBulletDamage, faction: "player", radius: CONFIG.playerBulletRadius, color: "#7dd3fc"
    });
  }

  damage(amount, now) {
    if (CONFIG.godMode || now < this.invincibleUntil) return false;
    this.hp = Math.max(0, this.hp - amount);
    this.invincibleUntil = now + CONFIG.playerInvincibleTime;
    this.hitUntil = now + CONFIG.playerHitFlashDuration;
    return true;
  }

  draw(ctx, now) {
    if (now < this.invincibleUntil && Math.floor(now / 80) % 2 === 0) return;
    ctx.save();
    ctx.translate(this.x, this.y);
    if (now < this.hitUntil) {
      ctx.strokeStyle = "#fecaca";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, CONFIG.playerVisualRadius * 1.45, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = "#22d3ee";
    ctx.shadowBlur = 18;
    ctx.shadowColor = "#22d3ee";
    ctx.beginPath();
    ctx.moveTo(0, -CONFIG.playerVisualRadius);
    ctx.lineTo(CONFIG.playerVisualRadius * 0.8, CONFIG.playerVisualRadius);
    ctx.lineTo(0, CONFIG.playerVisualRadius * 0.5);
    ctx.lineTo(-CONFIG.playerVisualRadius * 0.8, CONFIG.playerVisualRadius);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#e0f2fe";
    ctx.fillRect(-3, -8, 6, 13);
    if (CONFIG.showHitbox) {
      ctx.strokeStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(0, 0, CONFIG.playerHitboxRadius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}
