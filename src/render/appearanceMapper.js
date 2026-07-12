const darken = (hex, amount = 0.36) => {
  const channels = hex.replace("#", "").match(/.{2}/g).map((value) => parseInt(value, 16));
  return `#${channels.map((value) => Math.round(value * (1 - amount)).toString(16).padStart(2, "0")).join("")}`;
};

export const mapAppearance = ({ appearance, color_theme: colorTheme }) => {
  const text = appearance ?? "";
  const bodyShape = /闹钟|圆|蛋/.test(text) ? "circle" : /方|机械/.test(text) ? "roundedRect" : /凶|尖|恶魔/.test(text) ? "spiky" : "circle";
  const eyeStyle = /黑眼圈|困|闹钟/.test(text) ? "tired" : /凶|恶魔/.test(text) ? "angry" : "default";
  return {
    bodyShape, bodyColor: colorTheme || "#64748b", outlineColor: darken(colorTheme || "#64748b"),
    eyeStyle, mouthStyle: eyeStyle, size: 1
  };
};
