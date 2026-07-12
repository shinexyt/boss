export class Screens {
  constructor(element) {
    this.element = element;
  }

  menu(onStart) {
    this.element.classList.remove("hidden");
    this.element.innerHTML = `
      <div class="panel">
        <div class="eyebrow">BULLET HELL BOSS FIGHT</div>
        <h1>万物皆可 Boss</h1>
        <p class="subtitle">输入一个词，让 AI 为你召唤专属宿敌。</p>
        <div class="button-row">
          <button type="button" data-start>开始挑战</button>
        </div>
      </div>`;
    this.element.querySelector("[data-start]").addEventListener("click", onStart);
  }

  result({ victory, boss, elapsed, record }, onRestart, onMenu) {
    this.element.classList.remove("hidden");
    const time = `${(elapsed / 1000).toFixed(1)} 秒`;
    const recordText = record ? `最快通关：${(record / 1000).toFixed(1)} 秒` : "尚无胜利纪录";
    this.element.innerHTML = `
      <div class="panel">
        <div class="eyebrow">${victory ? "BOSS DEFEATED" : "MISSION FAILED"}</div>
        <h2>${victory ? "胜利！" : "挑战失败"}</h2>
        <p class="result-line">${boss.boss_name}<br>${victory ? `用时 ${time}` : "再试一次，弹幕终会散去。"}</p>
        <blockquote class="quote">“${victory ? boss.death_line : boss.entry_line}”</blockquote>
        <p class="record">${recordText}</p>
        <div class="button-row">
          <button type="button" data-restart>再来一局</button>
          <button type="button" class="secondary" data-menu>返回菜单</button>
        </div>
      </div>`;
    this.element.querySelector("[data-restart]").addEventListener("click", onRestart);
    this.element.querySelector("[data-menu]").addEventListener("click", onMenu);
  }

  hide() {
    this.element.classList.add("hidden");
    this.element.innerHTML = "";
  }
}
