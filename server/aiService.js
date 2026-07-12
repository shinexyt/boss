import { SERVER_CONFIG } from "./config.js";
import { SYSTEM_PROMPT, createUserPrompt } from "./prompts.js";

const requestCompletion = async (input) => {
  if (!SERVER_CONFIG.aiApiKey) throw new Error("AI_API_KEY is not configured");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), SERVER_CONFIG.aiTimeout);
  try {
    const response = await fetch(`${SERVER_CONFIG.aiBaseUrl}/chat/completions`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${SERVER_CONFIG.aiApiKey}`
      },
      body: JSON.stringify({
        model: SERVER_CONFIG.aiModel,
        temperature: SERVER_CONFIG.aiTemperature,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: createUserPrompt(input) }
        ]
      })
    });
    if (!response.ok) throw new Error(`AI provider returned ${response.status}`);
    const body = await response.json();
    const content = body.choices?.[0]?.message?.content;
    if (typeof content !== "string") throw new Error("AI provider returned no message content");
    return content;
  } finally {
    clearTimeout(timeout);
  }
};

export const generateBossContent = async (input) => {
  let lastError;
  for (let attempt = 0; attempt <= SERVER_CONFIG.aiMaxRetry; attempt += 1) {
    try {
      return await requestCompletion(input);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
};
