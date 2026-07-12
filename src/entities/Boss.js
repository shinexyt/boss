import { CONFIG } from "../config.js";

export class Boss {
  constructor(data, width) {
    this.data = data;
    this.maxHp = data.hp;
    this.hp = data.hp;
    this.x = width / 2;
    this.y = CONFIG.bossTopOffset;
    this.baseX = this.x;
    this.hitFlashUntil = 0;
    this.castGlowUntil = 0;
    this.speedUpUntil = 0;
    this.deathStartedAt = 0;
    this.skillCooldown = CONFIG.bossSkillCastInterval;
    this.lastSkillIndex = -1;
  }

  get isRaging() {
    return this.hp / this.maxHp < CONFIG.bossRageThreshold;
  }

  get isDead() { return this.hp <= 0; }

  update(delta, now) {
    const rageMultiplier = this.isRaging ? 1.55 : 1;
    this.x = this.baseX + Math.sin(now * CONFIG.bossMoveSpeed * rageMultiplier) * CONFIG.bossMoveAmplitude;
    this.y = CONFIG.bossTopOffset + Math.sin(now * 0.002) * CONFIG.bossFloatAmplitude;
    this.skillCooldown = Math.max(0, this.skillCooldown - delta * CONFIG.millisecondsPerFrame);
  }

  canCast() { return this.skillCooldown <= CONFIG.timerEpsilon && !this.isDead; }

  selectSkill() {
    const index = Math.floor(Math.random() * this.data.skills.length);
    this.lastSkillIndex = index;
    return this.data.skills[index];
  }

  resetSkillCooldown(now) {
    const multiplier = now < this.speedUpUntil ? CONFIG.speedUpSelfFactor : 1;
    const rageMultiplier = this.isRaging ? CONFIG.speedUpSelfFactor : 1;
    this.skillCooldown = CONFIG.bossSkillCastInterval * multiplier * rageMultiplier;
  }

  damage(amount, now) {
    if (this.isDead) return false;
    this.hp = Math.max(0, this.hp - amount);
    this.hitFlashUntil = now + CONFIG.bossHitFlashDuration;
    if (this.isDead) this.deathStartedAt = now;
    return true;
  }
}
