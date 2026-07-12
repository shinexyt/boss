import { sanitizeGeneratedText } from "./inputFilter.js";

const FALLBACK_BOSSES = [
  {
    boss_name: "摸鱼监工·扫描者",
    appearance: "戴领带的圆形摄像头怪",
    color_theme: "#365A78",
    hp: 1100,
    skills: [
      { skill_name: "工位扫描", effect_id: "bullet_spread", params: { count: 4, speed: "low" }, cast_line: "屏幕共享开一下？" },
      { skill_name: "已读不回", effect_id: "slow_player", params: { duration: 2 }, cast_line: "这个需求很简单。" }
    ],
    entry_line: "我只是随机抽查。",
    death_line: "这条消息我撤回不了。",
    difficulty_tag: "摸鱼级"
  },
  {
    boss_name: "截止日期·追债人",
    appearance: "长着日历牙齿的尖刺怪",
    color_theme: "#7D3D5A",
    hp: 1300,
    skills: [
      { skill_name: "倒计时弹幕", effect_id: "bullet_aimed", params: { count: 2 }, cast_line: "还剩五分钟！" },
      { skill_name: "附件召唤", effect_id: "summon_minion", params: { count: 1 }, cast_line: "请查收最终最终版。" }
    ],
    entry_line: "明天早上交，也算今天。",
    death_line: "延期申请已批准。",
    difficulty_tag: "加班级"
  },
  {
    boss_name: "WiFi·失联者",
    appearance: "断线信号组成的方形恶魔",
    color_theme: "#574B9B",
    hp: 900,
    skills: [
      { skill_name: "信号漂移", effect_id: "shrink_space", params: { duration: 2 }, cast_line: "正在重新连接……" },
      { skill_name: "加载转圈", effect_id: "screen_flash", params: { duration: 1 }, cast_line: "别急，快好了。" }
    ],
    entry_line: "满格，只是上不了网。",
    death_line: "原来是路由器没插电。",
    difficulty_tag: "网络级"
  }
];

export const getFallbackBoss = (input = "") => {
  const template = FALLBACK_BOSSES[Math.floor(Math.random() * FALLBACK_BOSSES.length)];
  const safeInput = sanitizeGeneratedText(input, 10, "");
  return {
    ...template,
    boss_name: safeInput ? `神秘的${safeInput}`.slice(0, 15) : template.boss_name,
    skills: template.skills.map((skill) => ({ ...skill, params: { ...skill.params } }))
  };
};
