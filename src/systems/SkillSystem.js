import { CONFIG } from "../config.js";
import { Bullet } from "../entities/Bullet.js";
import { Minion } from "../entities/Minion.js";

const speedFor = (name) => ({
  low: CONFIG.enemyBulletSpeedLow,
  mid: CONFIG.enemyBulletSpeedMid,
  high: CONFIG.enemyBulletSpeedHigh
})[name] ?? CONFIG.enemyBulletSpeedMid;

export class SkillSystem {
  constructor() {
    this.effects = {
      bullet_spread: (game, params) => {
        const count = this.availableBulletCount(game, Math.max(3, Math.min(8, params.count)));
        if (count === 0) return;
        const speed = speedFor(params.speed);
        for (let index = 0; index < count; index += 1) {
          const progress = count === 1 ? 0.5 : index / (count - 1);
          // 偶数弹幕也保留一发中线弹，避免玩家静止在中心时永远安全。
          const angle = index === Math.floor(count / 2)
            ? Math.PI / 2
            : Math.PI / 2 - CONFIG.spreadAngle / 2 + CONFIG.spreadAngle * progress;
          game.bullets.push(this.enemyBullet(game.boss.x, game.boss.y, Math.cos(angle) * speed, Math.sin(angle) * speed));
        }
      },
      bullet_aimed: (game, params) => {
        const count = this.availableBulletCount(game, Math.max(1, Math.min(5, params.count)));
        if (count === 0) return;
        const dx = game.player.x - game.boss.x;
        const dy = game.player.y - game.boss.y;
        const length = Math.hypot(dx, dy) || 1;
        const speed = CONFIG.enemyBulletSpeedMid;
        for (let index = 0; index < count; index += 1) {
          const offset = (index - (count - 1) / 2) * CONFIG.aimedBulletSpacing;
          const cosine = Math.cos(offset);
          const sine = Math.sin(offset);
          game.bullets.push(this.enemyBullet(
            game.boss.x, game.boss.y,
            (dx / length * cosine - dy / length * sine) * speed,
            (dy / length * cosine + dx / length * sine) * speed
          ));
        }
      },
      shrink_space: (game, params, now) => {
        game.effects.shrinkUntil = now + params.duration * 1000;
      },
      slow_player: (game, params, now) => {
        game.player.slowUntil = Math.max(game.player.slowUntil, now + params.duration * 1000);
      },
      speed_up_self: (game, params, now) => {
        game.boss.speedUpUntil = Math.max(game.boss.speedUpUntil, now + params.duration * 1000);
      },
      summon_minion: (game, params) => {
        const allowed = Math.max(0, CONFIG.minionSpawnLimit - game.minions.length);
        const count = Math.min(params.count, allowed);
        for (let index = 0; index < count; index += 1) {
          const spacing = CONFIG.bossRadius * 1.15;
          game.minions.push(new Minion(game.boss.x + (index - (count - 1) / 2) * spacing, game.boss.y + CONFIG.bossRadius, index));
        }
      },
      heal_self: (game, params) => {
        game.boss.hp = Math.min(game.boss.maxHp, game.boss.hp + params.amount);
      },
      screen_flash: (game, params, now) => {
        game.feedback.flash(now, params.duration * 1000);
      }
    };
  }

  enemyBullet(x, y, vx, vy) {
    return new Bullet({
      x, y, vx, vy, damage: CONFIG.enemyBulletDamage, faction: "enemy",
      radius: CONFIG.enemyBulletRadius, color: "#fb7185"
    });
  }

  availableBulletCount(game, requestedCount) {
    const activeEnemyBullets = game.bullets.filter((bullet) => bullet.active && bullet.faction === "enemy").length;
    return Math.max(0, Math.min(requestedCount, CONFIG.enemyBulletLimit - activeEnemyBullets));
  }

  cast(game, skill, now) {
    const effect = this.effects[skill.effect_id];
    if (!effect) throw new Error(`Unknown skill effect: ${skill.effect_id}`);
    game.boss.castGlowUntil = now + CONFIG.skillEffectDuration;
    effect(game, skill.params, now);
  }
}
