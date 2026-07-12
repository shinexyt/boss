# 万物皆可 Boss（阶段一）

一个使用原生 JavaScript 与 HTML5 Canvas 制作的移动端优先弹幕 Boss 战小游戏。当前版本仅使用本地假 Boss 数据，不包含 AI、后端或网络请求。

## 运行

需要 Node.js 18 或更高版本。

```bash
npm install
npm run dev
```

`npm run dev` 会同时启动 Vite 前端与本地 Boss API。默认没有配置 API Key 时，后端会自动使用兜底 Boss，方便完整体验和本地开发。

### 配置 AI

复制 `.env.example` 为 `.env`，填入 OpenAI 兼容供应商的配置：

```bash
AI_PROVIDER=deepseek
AI_BASE_URL=https://api.deepseek.com/v1
AI_MODEL=deepseek-chat
AI_API_KEY=your-api-key
```

API Key 只由 `server/` 读取，永远不会发送到浏览器。DeepSeek、通义、豆包、Claude 或 GPT 等兼容 Chat Completions 的服务可通过更换 `AI_BASE_URL`、模型和 Key 接入。

后端会限制每个 IP 的每日免费生成次数（默认 3 次），缓存相同输入，且在超时、网络错误、无效 JSON 或无效字段时自动返回本地兜底 Boss。

构建生产文件：

```bash
npm run build
```

运行校验与过滤测试：

```bash
npm test
```

触屏设备按住战场拖动飞船；桌面端可移动鼠标，或使用方向键 / WASD。飞船会自动向上射击。

## 目录说明

- `src/config.js`：全部可调战斗和表现数值。
- `src/data/fakeBosses.js`：本地 Boss 数据，结构与后续 AI 输出保持一致。
- `src/entities/`：玩家、Boss、子弹和小怪。
- `src/systems/SkillSystem.js`：技能效果注册表。
- `src/render/`：根据 Boss 外观描述生成几何风外形。
- `src/ui/`：HUD、菜单与结算覆盖层。
- `src/services/bossApi.js`：前端到本地 Boss API 的请求封装。
- `server/`：AI 代理、输入过滤、Boss 数据校验、缓存、每日次数与兜底数据。

## 调参

只修改 `src/config.js`。例如：

- `playerFireInterval` 调整自动射击频率。
- `bossSkillCastInterval` 调整 Boss 的常态施法节奏。
- `enemyBulletSpeedLow`、`Mid`、`High` 调整三档弹速。
- `godMode` 设为 `true` 可用于录制和调试。

## 添加技能

1. 在 `src/systems/SkillSystem.js` 的 `this.effects` 中注册一个 `effect_id` 对应的函数。
2. 函数签名为 `(game, params, now)`，可通过 `game.bullets`、`game.minions`、`game.player` 与 `game.boss` 操作战斗状态。
3. 在 Boss 的 `skills` 中增加 `{ skill_name, effect_id, params, cast_line }`。

现有注册效果：`bullet_spread`、`bullet_aimed`、`shrink_space`、`slow_player`、`speed_up_self`、`summon_minion`、`heal_self`、`screen_flash`。

## 添加假 Boss

在 `src/data/fakeBosses.js` 的 `FAKE_BOSSES` 数组追加对象：

```js
{
  boss_name: "示例 Boss",
  appearance: "带尖角的机械恶魔",
  color_theme: "#8B2E2E",
  hp: 1600,
  skills: [
    {
      skill_name: "扇形攻击",
      effect_id: "bullet_spread",
      params: { count: 6, speed: "mid" },
      cast_line: "接招！"
    }
  ],
  entry_line: "新的挑战开始。",
  death_line: "这次算你赢。",
  difficulty_tag: "挑战级"
}
```

`appearance` 会根据“闹钟 / 圆 / 蛋”、“方 / 机械”、“凶 / 尖 / 恶魔”等关键词映射为不同的身体形状和表情；不匹配时使用默认圆形怪物。
