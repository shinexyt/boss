import { CONFIG } from "../config.js";
import { Player } from "../entities/Player.js";
import { Boss } from "../entities/Boss.js";
import { BossRenderer } from "../render/BossRenderer.js";
import { CollisionSystem } from "../systems/CollisionSystem.js";
import { FeedbackSystem } from "../systems/FeedbackSystem.js";
import { SkillSystem } from "../systems/SkillSystem.js";

export class GameLoop {
  constructor({ canvas, input, hud, screens, onRequestBoss }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.input = input;
    this.hud = hud;
    this.screens = screens;
    this.onRequestBoss = onRequestBoss;
    this.width = CONFIG.canvasWidth;
    this.height = CONFIG.canvasHeight;
    this.bossRadius = CONFIG.bossRadius;
    this.state = "menu";
    this.bullets = [];
    this.minions = [];
    this.damageIndicators = [];
    this.effects = { shrinkUntil: 0 };
    this.feedback = new FeedbackSystem();
    this.skillSystem = new SkillSystem();
    this.stars = Array.from({ length: CONFIG.backgroundStars }, () => ({
      x: Math.random() * this.width, y: Math.random() * this.height, size: Math.random() * 1.8 + 0.4
    }));
    this.lastTime = performance.now();
    requestAnimationFrame((time) => this.frame(time));
  }

  start(bossData) {
    this.state = "combat";
    this.bossData = bossData;
    this.player = new Player(this.width, this.height);
    this.boss = new Boss(bossData, this.width);
    this.bossRenderer = new BossRenderer(bossData);
    this.bullets = [];
    this.minions = [];
    this.effects = { shrinkUntil: 0 };
    this.dialogueQueue = [];
    this.dialogue = { text: bossData.entry_line, until: performance.now() + CONFIG.dialogueDuration };
    this.startedAt = performance.now();
    this.finishedAt = 0;
    this.hud.show();
    this.screens.hide();
  }

  frame(now) {
    const rawDelta = Math.min(2, (now - this.lastTime) / (1000 / 60));
    this.lastTime = now;
    const slowMotion = this.state === "dying" ? CONFIG.victorySlowMotion : 1;
    if (this.state === "combat" || this.state === "dying") this.update(rawDelta * slowMotion, now);
    this.draw(now);
    requestAnimationFrame((time) => this.frame(time));
  }

  update(delta, now) {
    if (this.state === "combat") {
      const bounds = this.playerBounds(now);
      this.player.update(delta, now, this.input, bounds);
      const bullet = this.player.fire();
      if (bullet) this.bullets.push(bullet);
      this.boss.update(delta, now);
      if (this.boss.canCast()) this.castSkill(now);
      for (const bulletItem of this.bullets) bulletItem.update(delta);
      for (const minion of this.minions) minion.update(delta);
      CollisionSystem.resolve(this, now);
      this.bullets = this.bullets.filter((bulletItem) => bulletItem.active && !bulletItem.isOutside(this.width, this.height));
      this.minions = this.minions.filter((minion) => minion.active && minion.y < this.height + minion.radius);
      this.damageIndicators = this.damageIndicators.filter((indicator) => indicator.until > now);
      if (this.player.hp <= 0) this.finish(false, now);
      if (this.boss.isDead) {
        this.state = "dying";
        this.finishedAt = now;
        this.dialogueQueue = [];
        this.dialogue = { text: this.boss.data.death_line, until: now + CONFIG.deathLineDisplayTime };
        this.feedback.shake(now, CONFIG.screenShakeIntensity * 1.7, CONFIG.bossDeathDuration);
      }
    } else if (this.state === "dying" && now - this.finishedAt >= CONFIG.deathLineDisplayTime) {
      this.finish(true, now);
    }
    this.updateDialogue(now);
    if (this.player && this.boss) this.hud.update(this.player, this.boss, now - this.startedAt);
  }

  playerBounds(now) {
    const reduced = now < this.effects.shrinkUntil;
    const width = this.width * (reduced ? CONFIG.shrinkSpaceRatio : 1);
    const horizontalInset = (this.width - width) / 2 + CONFIG.combatPadding;
    return {
      left: horizontalInset,
      right: this.width - horizontalInset,
      top: this.height - CONFIG.playerBottomOffset - CONFIG.playerMoveVerticalRange,
      bottom: this.height - CONFIG.combatPadding
    };
  }

  castSkill(now) {
    const skill = this.boss.selectSkill();
    this.skillSystem.cast(this, skill, now);
    this.boss.resetSkillCooldown(now);
    this.queueDialogue(skill.cast_line || skill.skill_name, now);
  }

  queueDialogue(text, now) {
    if (!this.dialogue || now >= this.dialogue.until) {
      this.dialogue = { text, until: now + CONFIG.dialogueDuration };
      return;
    }
    if (this.dialogueQueue.length < CONFIG.dialogueQueueLimit) this.dialogueQueue.push(text);
  }

  updateDialogue(now) {
    if (this.dialogue && now >= this.dialogue.until && this.dialogueQueue.length > 0) {
      this.dialogue = { text: this.dialogueQueue.shift(), until: now + CONFIG.dialogueDuration };
    }
  }

  onBossHit(now) {
    this.feedback.shake(now, 2, CONFIG.hitFlashDuration);
  }

  damagePlayer(damage, now) {
    if (this.player.damage(damage, now)) {
      this.feedback.shake(now);
      this.feedback.playerHit(now);
      this.damageIndicators.push({
        x: this.player.x,
        y: this.player.y - CONFIG.playerVisualRadius,
        amount: damage,
        until: now + CONFIG.damageIndicatorDuration
      });
    }
  }

  drawDamageIndicators(ctx, now) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = "bold 22px sans-serif";
    for (const indicator of this.damageIndicators) {
      const progress = 1 - (indicator.until - now) / CONFIG.damageIndicatorDuration;
      ctx.globalAlpha = 1 - progress;
      ctx.fillStyle = "#fecaca";
      ctx.strokeStyle = "#7f1d1d";
      ctx.lineWidth = 4;
      const y = indicator.y - progress * 32;
      ctx.strokeText(`-${indicator.amount}`, indicator.x, y);
      ctx.fillText(`-${indicator.amount}`, indicator.x, y);
    }
    ctx.restore();
  }

  finish(victory, now) {
    if (this.state === "result") return;
    this.state = "result";
    this.hud.hide();
    const elapsed = now - this.startedAt;
    const record = victory ? this.saveRecord(elapsed) : this.loadRecord();
    this.screens.result({ victory, boss: this.boss.data, elapsed, record }, this.onRequestBoss, () => {
      this.state = "menu";
      this.screens.menu(this.onRequestBoss);
    });
  }

  loadRecord() {
    const saved = Number(localStorage.getItem(CONFIG.recordStorageKey));
    return Number.isFinite(saved) && saved > 0 ? saved : null;
  }

  saveRecord(elapsed) {
    const current = this.loadRecord();
    if (!current || elapsed < current) localStorage.setItem(CONFIG.recordStorageKey, String(Math.round(elapsed)));
    return this.loadRecord();
  }

  draw(now) {
    const ctx = this.ctx;
    const scale = this.canvas.width / this.width;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    this.drawBackground(ctx, now);
    if (this.state === "combat" || this.state === "dying" || this.state === "result") {
      const offset = this.feedback.offset(now);
      ctx.save();
      ctx.translate(offset.x, offset.y);
      this.drawArena(ctx, now);
      if (this.boss) this.bossRenderer.draw(ctx, this.boss, now);
      for (const minion of this.minions) minion.draw(ctx);
      for (const bullet of this.bullets) bullet.draw(ctx);
      if (this.player) this.player.draw(ctx, now);
      this.drawDamageIndicators(ctx, now);
      this.drawDialogue(ctx, now);
      ctx.restore();
      this.feedback.drawOverlay(ctx, now, this.width, this.height);
    }
  }

  drawBackground(ctx, now) {
    ctx.clearRect(0, 0, this.width, this.height);
    const gradient = ctx.createLinearGradient(0, 0, 0, this.height);
    gradient.addColorStop(0, "#17113a");
    gradient.addColorStop(0.55, "#101b35");
    gradient.addColorStop(1, "#071525");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.fillStyle = "#c4b5fd";
    for (const star of this.stars) {
      const alpha = 0.3 + Math.sin(now * 0.002 + star.x) * 0.2;
      ctx.globalAlpha = alpha;
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }
    ctx.globalAlpha = 1;
  }

  drawArena(ctx, now) {
    const bounds = this.playerBounds(now);
    if (now < this.effects.shrinkUntil) {
      ctx.save();
      ctx.strokeStyle = "#fbbf24";
      ctx.setLineDash([7, 6]);
      ctx.lineWidth = 2;
      ctx.strokeRect(bounds.left, bounds.top, bounds.right - bounds.left, bounds.bottom - bounds.top);
      ctx.restore();
    }
  }

  drawDialogue(ctx, now) {
    if (!this.dialogue || now >= this.dialogue.until) return;
    const text = this.dialogue.text;
    ctx.save();
    ctx.font = "bold 15px Microsoft YaHei, sans-serif";
    const width = Math.min(this.width - 36, ctx.measureText(text).width + 30);
    const x = (this.width - width) / 2;
    const y = CONFIG.bossTopOffset + CONFIG.bossRadius + 34;
    ctx.fillStyle = "#020617d9";
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, width, 39, 12);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#f8fafc";
    ctx.textAlign = "center";
    ctx.fillText(text, this.width / 2, y + 25);
    ctx.restore();
  }
}
