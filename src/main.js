import "./styles.css";
import { CONFIG } from "./config.js";
import { GameLoop } from "./core/GameLoop.js";
import { InputManager } from "./core/InputManager.js";
import { FAKE_BOSSES } from "./data/fakeBosses.js";
import { HUD } from "./ui/HUD.js";
import { Screens } from "./ui/Screens.js";

const canvas = document.querySelector("#game-canvas");
const hud = new HUD(document.querySelector("#hud"));
const screens = new Screens(document.querySelector("#screen-layer"), FAKE_BOSSES);

const resizeCanvas = () => {
  const rect = canvas.getBoundingClientRect();
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(CONFIG.canvasWidth * pixelRatio);
  canvas.height = Math.round(CONFIG.canvasHeight * pixelRatio);
  canvas.style.aspectRatio = `${CONFIG.canvasWidth} / ${CONFIG.canvasHeight}`;
  if (rect.width === 0) canvas.style.width = "100%";
};
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

const input = new InputManager(canvas, (event) => {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * CONFIG.canvasWidth,
    y: (event.clientY - rect.top) / rect.height * CONFIG.canvasHeight
  };
});

const game = new GameLoop({ canvas, input, hud, screens });
screens.menu((bossData) => game.start(bossData));
