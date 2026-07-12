export class BossApiError extends Error {}

export const requestBoss = async (input) => {
  let response;
  try {
    response = await fetch("/api/bosses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ input })
    });
  } catch {
    throw new BossApiError("连接 Boss 孵化器失败，请稍后再试。");
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new BossApiError(body.message || "这个词暂时不能召唤 Boss。");
  if (!body.boss) throw new BossApiError("Boss 数据没有成功孵化。");
  return body;
};
