import { SERVER_CONFIG } from "./config.js";

const cache = new Map();
const dailyUsage = new Map();
const today = () => new Date().toISOString().slice(0, 10);

export const getCachedBoss = (input) => SERVER_CONFIG.enableCache ? cache.get(input) : undefined;
export const cacheBoss = (input, boss) => {
  if (SERVER_CONFIG.enableCache) cache.set(input, boss);
};

export const useGeneration = (clientKey) => {
  const key = `${today()}:${clientKey}`;
  const used = dailyUsage.get(key) ?? 0;
  if (used >= SERVER_CONFIG.dailyFreeGenerations) {
    return { allowed: false, remaining: 0 };
  }
  dailyUsage.set(key, used + 1);
  return { allowed: true, remaining: SERVER_CONFIG.dailyFreeGenerations - used - 1 };
};
