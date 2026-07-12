import test from "node:test";
import assert from "node:assert/strict";
import { extractJsonObject, validateBoss } from "./bossValidator.js";
import { InputValidationError, validateInput } from "./inputFilter.js";

test("extracts JSON wrapped in a Markdown fence", () => {
  assert.deepEqual(extractJsonObject("```json\n{\"hp\": 1000}\n```"), { hp: 1000 });
});

test("clamps invalid Boss values and produces a playable skill list", () => {
  const boss = validateBoss({
    boss_name: "这是一个超级超级超级超级长的名字",
    color_theme: "not-a-color",
    hp: 99999,
    skills: [
      { effect_id: "unknown", params: {}, skill_name: "", cast_line: "" },
      { effect_id: "heal_self", params: { amount: -1 }, skill_name: "回血", cast_line: "再来" },
      { effect_id: "screen_flash", params: { duration: 99 }, skill_name: "闪", cast_line: "闪" },
      { effect_id: "bullet_aimed", params: { count: 5 } }
    ]
  }, "老板");

  assert.equal(boss.hp, 2000);
  assert.equal(boss.color_theme, "#4F5F8C");
  assert.equal(boss.skills.length, 3);
  assert.equal(boss.skills[0].effect_id, "bullet_spread");
  assert.deepEqual(boss.skills[1].params, { amount: 50 });
  assert.deepEqual(boss.skills[2].params, { duration: 2 });
  assert.ok(boss.boss_name.length <= 15);
});

test("fills missing skills with safe defaults", () => {
  const boss = validateBoss({ hp: "not-a-number", skills: [] }, "周一");
  assert.equal(boss.hp, 1200);
  assert.equal(boss.skills.length, 2);
  assert.equal(boss.skills[0].effect_id, "bullet_spread");
});

test("adds a projectile skill when AI selects only status effects", () => {
  const boss = validateBoss({
    skills: [
      { effect_id: "slow_player", params: { duration: 2 } },
      { effect_id: "screen_flash", params: { duration: 1 } }
    ]
  });
  assert.ok(boss.skills.some((skill) => ["bullet_spread", "bullet_aimed"].includes(skill.effect_id)));
});

test("rejects empty and blocked player input", () => {
  assert.throws(() => validateInput("   "), InputValidationError);
  assert.throws(() => validateInput("仇恨"), InputValidationError);
  assert.equal(validateInput("  我的老板真的很厉害很厉害  "), "我的老板真的很厉害很");
});
