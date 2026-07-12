export const FAKE_BOSSES = [
  {
    boss_name: "周一·灵魂收割者",
    appearance: "顶着黑眼圈的巨型闹钟怪，指针是镰刀",
    color_theme: "#3A4A6B",
    hp: 1500,
    skills: [
      { skill_name: "闹钟连响", effect_id: "bullet_spread", params: { count: 6, speed: "mid" }, cast_line: "起！床！起！床！" },
      { skill_name: "起床气减速", effect_id: "slow_player", params: { duration: 3 }, cast_line: "再睡五分钟…就五分钟…" },
      { skill_name: "周报召唤", effect_id: "summon_minion", params: { count: 2 }, cast_line: "上周的周报交了吗？" }
    ],
    entry_line: "又是我，你逃不掉的。",
    death_line: "不…下周一…我还会回来的…",
    difficulty_tag: "社畜级"
  },
  {
    boss_name: "高数期末·极限刁难者",
    appearance: "布满公式符号的方形恶魔，戴着方帽",
    color_theme: "#8B2E2E",
    hp: 1800,
    skills: [
      { skill_name: "夺命选择题", effect_id: "bullet_aimed", params: { count: 4 }, cast_line: "这题，你不会。" },
      { skill_name: "极限逼近", effect_id: "speed_up_self", params: { duration: 3 }, cast_line: "当x趋近于0……" },
      { skill_name: "卷面遮挡", effect_id: "screen_flash", params: { duration: 2 }, cast_line: "看不清？那是你没复习。" }
    ],
    entry_line: "请在90分钟内战胜我。",
    death_line: "这……不可能……你居然会做？",
    difficulty_tag: "噩梦级"
  }
];
