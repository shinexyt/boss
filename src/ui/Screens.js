export class Screens {
  constructor(element, bosses) {
    this.element = element;
    this.bosses = bosses;
  }

  menu(onStart) {
    this.element.classList.remove("hidden");
    this.element.innerHTML = `
      <div class="panel">
        <div class="eyebrow">BULLET HELL BOSS FIGHT</div>
        <h1>万物皆可 Boss</h1>
        <p class="subtitle">躲开弹幕，自动开火。<br>今天，连周一也能被打败。</p>
        <select class="boss-picker" aria-label="选择 Boss">
          ${this.bosses.map((boss, index) => `<option value="${index}">${boss.boss_name} · ${boss.difficulty_tag}</option>`).join("")}
        </select>
        <div class="button-row">
          <button type="button" data-start="selected">开始战斗</button>
          <button type="button" class="secondary" data-start="random">随机 Boss</button>
        </div>
      </div>`;
    this.element.querySelectorAll("[data-start]").forEach((button) => {
      button.addEventListener("click", () => {
        const selected = Number(this.element.querySelector("select").value);
        const index = button.dataset.start === "random" ? Math.floor(Math.random() * this.bosses.length) : selected;
        onStart(this.bosses[index]);
      });
    });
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
