import { CONFIG } from "../config.js";

export class FeedbackSystem {
  constructor() {
    this.shakeUntil = 0;
    this.shakeIntensity = 0;
    this.flashUntil = 0;
    this.flashStartedAt = 0;
    this.flashOpacity = 0;
    this.damageFlashUntil = 0;
  }

  shake(now, intensity = CONFIG.screenShakeIntensity, duration = CONFIG.screenShakeDuration) {
    this.shakeUntil = now + duration;
    this.shakeIntensity = intensity;
  }

  flash(now, duration, opacity = CONFIG.screenFlashOpacity) {
    this.flashStartedAt = now;
    this.flashUntil = now + duration;
    this.flashOpacity = opacity;
  }

  playerHit(now) {
    this.damageFlashUntil = now + CONFIG.playerHitFlashDuration;
  }

  offset(now) {
    if (now >= this.shakeUntil) return { x: 0, y: 0 };
    const progress = (this.shakeUntil - now) / CONFIG.screenShakeDuration;
    const amount = this.shakeIntensity * progress;
    return { x: (Math.random() - 0.5) * amount * 2, y: (Math.random() - 0.5) * amount * 2 };
  }

  drawOverlay(ctx, now, width, height) {
    if (now < this.flashUntil) {
      const pulseAge = (now - this.flashStartedAt) % CONFIG.screenFlashPulseInterval;
      if (pulseAge < CONFIG.screenFlashPulseDuration) {
        const fade = 1 - pulseAge / CONFIG.screenFlashPulseDuration;
        ctx.save();
        ctx.globalAlpha = this.flashOpacity * CONFIG.screenFlashPulseOpacityFactor * fade;
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }
    }
    if (now < this.damageFlashUntil) {
      const progress = (this.damageFlashUntil - now) / CONFIG.playerHitFlashDuration;
      ctx.save();
      ctx.globalAlpha = progress * 0.32;
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
  }
}
