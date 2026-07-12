import { SERVER_CONFIG } from "./config.js";

const BLOCKED_TERMS = ["自残", "仇恨", "极端主义"];

export class InputValidationError extends Error {}

const stripControlCharacters = (value) => String(value ?? "")
  .replace(/[\u0000-\u001F\u007F]/g, "")
  .trim();

export const normalizeInput = (value) => stripControlCharacters(value).slice(0, SERVER_CONFIG.inputMaxLength);

export const validateInput = (value) => {
  const input = normalizeInput(value);
  if (!input) throw new InputValidationError("输入一个词来召唤 Boss 吧~");
  if (BLOCKED_TERMS.some((term) => input.includes(term))) {
    throw new InputValidationError("换个词试试~");
  }
  return input;
};

export const sanitizeGeneratedText = (value, maxLength, fallback) => {
  const text = stripControlCharacters(value).replace(/[<>{}[\]`]/g, "").slice(0, maxLength);
  if (!text || BLOCKED_TERMS.some((term) => text.includes(term))) return fallback;
  return text;
};
