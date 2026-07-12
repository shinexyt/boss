import { sanitizeGeneratedText } from "./inputFilter.js";

const EFFECT_RULES = {
  bullet_spread: { defaults: { count: 4, speed: "mid" }, fields: { count: [3, 8], speed: ["low", "mid", "high"] } },
  bullet_aimed: { defaults: { count: 2 }, fields: { count: [1, 5] } },
  shrink_space: { defaults: { duration: 2 }, fields: { duration: [2, 4] } },
  slow_player: { defaults: { duration: 2 }, fields: { duration: [2, 4] } },
  speed_up_self: { defaults: { duration: 2 }, fields: { duration: [2, 4] } },
  summon_minion: { defaults: { count: 1 }, fields: { count: [1, 3] } },
  heal_self: { defaults: { amount: 80 }, fields: { amount: [50, 150] } },
  screen_flash: { defaults: { duration: 1 }, fields: { duration: [1, 2] } }
};

const DEFAULT_SKILLS = [
  { skill_name: "摸鱼弹幕", effect_id: "bullet_spread", params: { count: 4, speed: "mid" }, cast_line: "别划走！" },
  { skill_name: "精准催促", effect_id: "bullet_aimed", params: { count: 2 }, cast_line: "看到消息回一下。" }
];
const PROJECTILE_EFFECT_IDS = new Set(["bullet_spread", "bullet_aimed"]);

const clampInteger = (value, minimum, maximum, fallback) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(maximum, Math.max(minimum, Math.round(number))) : fallback;
};

const text = (value, maxLength, fallback) => sanitizeGeneratedText(value, maxLength, fallback);

const validateParams = (effectId, value) => {
  const rule = EFFECT_RULES[effectId];
  const params = value && typeof value === "object" ? value : {};
  return Object.fromEntries(Object.entries(rule.fields).map(([key, constraint]) => {
    if (Array.isArray(constraint) && typeof constraint[0] === "string") {
      return [key, constraint.includes(params[key]) ? params[key] : rule.defaults[key]];
    }
    return [key, clampInteger(params[key], constraint[0], constraint[1], rule.defaults[key])];
  }));
};

const validateSkill = (skill, index) => {
  const source = skill && typeof skill === "object" ? skill : {};
  const fallback = DEFAULT_SKILLS[index % DEFAULT_SKILLS.length];
  const effectId = EFFECT_RULES[source.effect_id] ? source.effect_id : fallback.effect_id;
  return {
    skill_name: text(source.skill_name, 15, fallback.skill_name),
    effect_id: effectId,
    params: validateParams(effectId, source.params),
    cast_line: text(source.cast_line, 20, fallback.cast_line)
  };
};

export const extractJsonObject = (content) => {
  const textContent = String(content ?? "").trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "");
  const start = textContent.indexOf("{");
  const end = textContent.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("AI response did not include a JSON object");
  return JSON.parse(textContent.slice(start, end + 1));
};

export const validateBoss = (rawBoss, input = "") => {
  const source = rawBoss && typeof rawBoss === "object" ? rawBoss : {};
  const rawSkills = Array.isArray(source.skills) ? source.skills.slice(0, 3) : [];
  const skills = rawSkills.map(validateSkill);
  while (skills.length < 2) skills.push(validateSkill(null, skills.length));
  if (!skills.some((skill) => PROJECTILE_EFFECT_IDS.has(skill.effect_id))) {
    skills[skills.length - 1] = validateSkill(DEFAULT_SKILLS[0], skills.length - 1);
  }
  const fallbackName = input ? `神秘的${input}` : "神秘加班怪";
  const color = typeof source.color_theme === "string" && /^#[0-9a-fA-F]{6}$/.test(source.color_theme)
    ? source.color_theme.toUpperCase()
    : "#4F5F8C";
  return {
    boss_name: text(source.boss_name, 15, fallbackName),
    appearance: text(source.appearance, 20, "会漂浮的圆形加班怪"),
    color_theme: color,
    hp: clampInteger(source.hp, 500, 2000, 1200),
    skills,
    entry_line: text(source.entry_line, 25, "今天也别想轻松下班。"),
    death_line: text(source.death_line, 25, "这次算你赢，下次再催。"),
    difficulty_tag: text(source.difficulty_tag, 10, "挑战级")
  };
};

export { EFFECT_RULES };
