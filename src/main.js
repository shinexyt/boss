import "./styles.css";
import { CONFIG } from "./config.js";
import { GameLoop } from "./core/GameLoop.js";
import { InputManager } from "./core/InputManager.js";
import { FAKE_BOSSES } from "./data/fakeBosses.js";
import { requestBoss, BossApiError } from "./services/bossApi.js";
import { HUD } from "./ui/HUD.js";
import { Screens } from "./ui/Screens.js";
import { InputScreen } from "./ui/InputScreen.js";
import { LoadingScreen } from "./ui/LoadingScreen.js";

const canvas = document.querySelector("#game-canvas");
const hud = new HUD(document.querySelector("#hud"));
const screenLayer = document.querySelector("#screen-layer");
const screens = new Screens(screenLayer);
const inputScreen = new InputScreen(screenLayer);
const loadingScreen = new LoadingScreen(screenLayer);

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

let remainingGenerations = CONFIG.dailyFreeGenerations;
let game;

const showInput = (error = "", value = "") => {
  loadingScreen.hide();
  inputScreen.show({
    remaining: remainingGenerations,
    error,
    value,
    onSubmit: async (input) => {
      loadingScreen.show();
      try {
        const result = await requestBoss(input);
        remainingGenerations = result.remainingGenerations;
        game.start(result.boss);
      } catch (error) {
        if (error instanceof BossApiError) {
          showInput(error.message, input);
          return;
        }
        const localFallback = { ...FAKE_BOSSES[0], boss_name: `神秘的${input || "Boss"}`.slice(0, 15) };
        game.start(localFallback);
      }
    }
  });
};

game = new GameLoop({ canvas, input, hud, screens, onRequestBoss: () => showInput() });
screens.menu(() => showInput());
