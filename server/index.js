import "dotenv/config";
import express from "express";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { SERVER_CONFIG } from "./config.js";
import { validateInput, InputValidationError } from "./inputFilter.js";
import { getFallbackBoss } from "./fallbackBosses.js";
import { extractJsonObject, validateBoss } from "./bossValidator.js";
import { generateBossContent } from "./aiService.js";
import { cacheBoss, getCachedBoss, useGeneration } from "./generationStore.js";

const app = express();
const directory = dirname(fileURLToPath(import.meta.url));
app.use(express.json({ limit: "8kb" }));

app.post("/api/bosses", async (request, response) => {
  let input;
  try {
    input = validateInput(request.body?.input);
  } catch (error) {
    const message = error instanceof InputValidationError ? error.message : "输入格式不正确。";
    return response.status(400).json({ message });
  }

  const cached = getCachedBoss(input);
  if (cached) return response.json({ boss: cached, source: "cache", remainingGenerations: SERVER_CONFIG.dailyFreeGenerations });

  const quota = useGeneration(request.ip);
  if (!quota.allowed) {
    return response.json({
      boss: getFallbackBoss(input),
      source: "quota-fallback",
      remainingGenerations: 0,
      notice: "今日免费次数已用完，先和神秘 Boss 过过招吧。"
    });
  }

  try {
    const rawBoss = extractJsonObject(await generateBossContent(input));
    const boss = validateBoss(rawBoss, input);
    cacheBoss(input, boss);
    return response.json({ boss, source: "ai", remainingGenerations: quota.remaining });
  } catch {
    return response.json({
      boss: getFallbackBoss(input),
      source: "fallback",
      remainingGenerations: quota.remaining
    });
  }
});

const distDirectory = join(directory, "..", "dist");
app.use(express.static(distDirectory));
app.get("*", (_request, response) => response.sendFile(join(distDirectory, "index.html")));

const port = Number(process.env.AI_PORT) || 3001;
app.listen(port, () => {
  console.log(`Boss API (${SERVER_CONFIG.aiProvider}) listening on http://localhost:${port}`);
});
