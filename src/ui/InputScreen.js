import { CONFIG } from "../config.js";

const EXAMPLES = ["周一", "我的老板", "高数", "外卖", "前任", "电量1%"];

export class InputScreen {
  constructor(element) {
    this.element = element;
  }

  show({ onSubmit, remaining = CONFIG.dailyFreeGenerations, error = "", value = "" }) {
    this.element.classList.remove("hidden");
    this.element.innerHTML = `
      <div class="panel input-panel">
        <div class="eyebrow">NAME YOUR NEMESIS</div>
        <h2>谁该成为 Boss？</h2>
        <p class="subtitle">输入一个词，AI 会把它变成你的专属宿敌。</p>
        <form class="boss-form">
          <input class="boss-input" maxlength="${CONFIG.inputMaxLength}" placeholder="例如：周一" aria-label="Boss 主题词" />
          <button type="submit">生成我的 Boss</button>
        </form>
        <button type="button" class="secondary random-word">随机词</button>
        <p class="example-words">试试：${EXAMPLES.join(" / ")}</p>
        <p class="generation-count">今日 AI 孵化剩余：${remaining} 次</p>
        <p class="form-error" role="alert">${error}</p>
      </div>`;
    const input = this.element.querySelector(".boss-input");
    input.value = value;
    this.element.querySelector(".boss-form").addEventListener("submit", (event) => {
      event.preventDefault();
      onSubmit(input.value);
    });
    this.element.querySelector(".random-word").addEventListener("click", () => {
      input.value = EXAMPLES[Math.floor(Math.random() * EXAMPLES.length)];
      input.focus();
    });
    input.focus();
  }
}
