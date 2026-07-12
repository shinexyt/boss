const LINES = [
  "AI 正在给你的宿敌注入灵魂……",
  "正在给技能名加一点离谱……",
  "正在校准弹幕的报复心……",
  "正在挑选最欠揍的台词……"
];

export class LoadingScreen {
  constructor(element) {
    this.element = element;
    this.timer = null;
  }

  show() {
    this.hide();
    this.element.classList.remove("hidden");
    this.element.innerHTML = `
      <div class="panel loading-panel">
        <div class="spinner" aria-hidden="true"></div>
        <div class="eyebrow">BOSS INCUBATING</div>
        <h2>AI 正在孵化 Boss</h2>
        <p class="subtitle loading-line">${LINES[0]}</p>
      </div>`;
    let index = 0;
    this.timer = window.setInterval(() => {
      index = (index + 1) % LINES.length;
      const line = this.element.querySelector(".loading-line");
      if (line) line.textContent = LINES[index];
    }, 1100);
  }

  hide() {
    if (this.timer) window.clearInterval(this.timer);
    this.timer = null;
  }
}
