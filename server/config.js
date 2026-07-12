const numberFromEnv = (name, fallback) => {
  const value = Number(process.env[name]);
  return Number.isFinite(value) ? value : fallback;
};

export const SERVER_CONFIG = Object.freeze({
  aiProvider: process.env.AI_PROVIDER || "deepseek",
  aiBaseUrl: (process.env.AI_BASE_URL || "https://api.deepseek.com/v1").replace(/\/$/, ""),
  aiModel: process.env.AI_MODEL || "deepseek-chat",
  aiApiKey: process.env.AI_API_KEY || "",
  aiTimeout: numberFromEnv("AI_TIMEOUT_MS", 8000),
  aiMaxRetry: numberFromEnv("AI_MAX_RETRY", 1),
  aiTemperature: numberFromEnv("AI_TEMPERATURE", 0.9),
  inputMaxLength: 10,
  dailyFreeGenerations: numberFromEnv("DAILY_FREE_GENERATIONS", 3),
  enableCache: process.env.ENABLE_CACHE !== "false"
});
