import { CONFIG } from "../config.js";

const overlaps = (first, second) => {
  const x = first.x - second.x;
  const y = first.y - second.y;
  const combinedRadius = first.radius + second.radius;
  return x * x + y * y < combinedRadius * combinedRadius;
};

export class CollisionSystem {
  static resolve(game, now) {
    const { player, boss, bullets, minions } = game;
    for (const bullet of bullets) {
      if (!bullet.active) continue;
      if (bullet.faction === "player" && !boss.isDead && overlaps(bullet, { ...boss, radius: game.bossRadius })) {
        bullet.active = false;
        if (boss.damage(bullet.damage, now)) game.onBossHit(now);
      }
      if (bullet.faction === "enemy" && overlaps(bullet, {
        ...player,
        radius: CONFIG.playerHitboxRadius + CONFIG.enemyHitboxPadding
      })) {
        bullet.active = false;
        game.damagePlayer(bullet.damage, now);
      }
    }
    for (const minion of minions) {
      if (!minion.active) continue;
      if (overlaps(minion, { ...player, radius: CONFIG.playerHitboxRadius })) {
        minion.active = false;
        game.damagePlayer(minion.damagePlayer(), now);
      }
      for (const bullet of bullets) {
        if (bullet.active && bullet.faction === "player" && overlaps(bullet, minion)) {
          bullet.active = false;
          minion.hp -= bullet.damage;
          if (minion.hp <= 0) minion.active = false;
        }
      }
    }
  }
}
