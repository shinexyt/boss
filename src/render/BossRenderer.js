import { CONFIG } from "../config.js";
import { mapAppearance } from "./appearanceMapper.js";

export class BossRenderer {
  constructor(data) {
    this.appearance = mapAppearance(data);
  }

  draw(ctx, boss, now) {
    const config = this.appearance;
    const rage = boss.isRaging;
    const dying = boss.isDead;
    const deathProgress = dying ? Math.min(1, (now - boss.deathStartedAt) / CONFIG.bossDeathDuration) : 0;
    const breathe = 1 + Math.sin(now * 0.004) * 0.035;
    const jitter = rage ? (Math.random() - 0.5) * 6 : 0;
    ctx.save();
    ctx.translate(boss.x + jitter, boss.y + jitter);
    ctx.scale(breathe * (1 - deathProgress * 0.7), breathe * (1 - deathProgress * 0.7));
    ctx.globalAlpha = 1 - deathProgress;
    ctx.shadowBlur = boss.castGlowUntil > now ? 30 : 12;
    ctx.shadowColor = rage ? "#ef4444" : config.bodyColor;
    this.drawBody(ctx, config, boss.hitFlashUntil > now);
    this.drawFace(ctx, config);
    if (rage) this.drawRageMarks(ctx);
    ctx.restore();
  }

  drawBody(ctx, appearance, hit) {
    const radius = CONFIG.bossRadius;
    ctx.fillStyle = hit ? "#fff" : appearance.bodyColor;
    ctx.strokeStyle = appearance.outlineColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    if (appearance.bodyShape === "roundedRect") {
      ctx.roundRect(-radius, -radius * 0.8, radius * 2, radius * 1.6, 18);
    } else if (appearance.bodyShape === "spiky") {
      for (let index = 0; index < 12; index += 1) {
        const angle = -Math.PI / 2 + index * Math.PI / 6;
        const size = index % 2 === 0 ? radius : radius * 0.7;
        const x = Math.cos(angle) * size;
        const y = Math.sin(angle) * size;
        index === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.closePath();
    } else {
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();
  }

  drawFace(ctx, appearance) {
    const style = appearance.eyeStyle;
    ctx.fillStyle = "#f8fafc";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 3;
    for (const x of [-24, 24]) {
      ctx.beginPath();
      if (style === "tired") ctx.ellipse(x, -10, 13, 6, 0, 0, Math.PI * 2);
      else ctx.arc(x, -10, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#111827";
      ctx.beginPath();
      ctx.arc(x + (style === "angry" ? (x < 0 ? 3 : -3) : 0), -9, 4, 0, Math.PI * 2);
      ctx.fill();
      if (style === "tired") {
        ctx.strokeStyle = "#1e293b";
        ctx.beginPath(); ctx.arc(x, 3, 12, 0, Math.PI); ctx.stroke();
      }
      ctx.fillStyle = "#f8fafc";
    }
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    if (style === "angry") {
      ctx.moveTo(-22, 22); ctx.lineTo(-11, 15); ctx.lineTo(0, 23); ctx.lineTo(11, 15); ctx.lineTo(22, 22);
    } else {
      ctx.arc(0, 15, 17, 0.1, Math.PI - 0.1);
    }
    ctx.stroke();
  }

  drawRageMarks(ctx) {
    ctx.strokeStyle = "#fecaca";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-46, -40); ctx.lineTo(-30, -52);
    ctx.moveTo(46, -40); ctx.lineTo(30, -52);
    ctx.stroke();
  }
}
