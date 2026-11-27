const GROQ_URL =
  process.env.GROQ_API_URL ||
  "https://api.groq.com/openai/v1/chat/completions";

// Parse "try again in Xs" from a Groq 429 message -> milliseconds to wait.
function parseRetryMs(message) {
  const match = /try again in ([\d.]+)s/i.exec(message || "");

  if (match) {
    return Math.ceil(Number(match[1]) * 1000) + 300;
  }

  return null;
}

// Remove surrounding ```json / ``` markdown fences from model output.
function stripFences(content) {
  return content
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
}

// Parse JSON, tolerating fences or extra prose by extracting the first object.
function parseJSONLoose(content) {
  const cleaned = stripFences(content);

  try {
    return JSON.parse(cleaned);
  } catch {
    // Fall back to the first balanced JSON object in the text.
  }

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");

  if (start !== -1 && end > start) {
    return JSON.parse(cleaned.slice(start, end + 1));
  }

  throw new Error("LLM returned invalid JSON");
}

// Call Groq chat completions and return parsed JSON; retries on rate limits.
async function groqJSON({ messages, maxTokens, retries = 4 }) {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not configured");
  }

  const model = process.env.GROQ_MODEL || "openai/gpt-oss-20b";

  // Reasoning models (gpt-oss, o1/o3, qwen) can spend the entire token
  // budget on reasoning and return empty content. Lower the effort so the
  // answer fits alongside the reasoning within the TPM limit.
  const isReasoning = /gpt-oss|o1|o3|reasoning|qwen/i.test(model);

  const maxTokensValue = Number(
    maxTokens || process.env.GROQ_MAX_TOKENS || 6000,
  );

  let attempt = 0;

  while (true) {
    const response = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0,
        max_tokens: maxTokensValue,
        ...(isReasoning ? { reasoning_effort: "low" } : {}),
      }),
    });

    const data = await response.json().catch(() => null);

    if (response.ok) {
      const message = data?.choices?.[0]?.message;

      // Prefer normal content, fall back to reasoning_content if present.
      const content =
        (typeof message?.content === "string" && message.content) ||
        (typeof message?.reasoning_content === "string" &&
          message.reasoning_content) ||
        null;

      if (!content) {
        const finishReason = data?.choices?.[0]?.finish_reason || "unknown";

        throw new Error(
          `LLM returned an empty response (finish_reason=${finishReason}, ` +
            `usage=${JSON.stringify(data?.usage || null)})`,
        );
      }

      let result;

      try {
        result = parseJSONLoose(content);
      } catch {
        throw new Error(
          `LLM returned invalid JSON: ${content.slice(0, 400)}`,
        );
      }

      return {
        model: data.model || model,
        usage: data.usage || null,
        result,
      };
    }

    const message =
      data?.error?.message || `Groq request failed (${response.status})`;

    // Retry on rate limits, waiting the time Groq asks for.
    if (response.status === 429 && attempt < retries) {
      const waitMs = parseRetryMs(message) || 1000 * (attempt + 1);

      attempt += 1;

      await new Promise((resolve) => setTimeout(resolve, waitMs));

      continue;
    }

    const failed =
      data?.failed_generation || data?.error?.failed_generation || null;

    const detail = failed
      ? ` | failed_generation: ${JSON.stringify(failed).slice(0, 500)}`
      : "";

    throw new Error(`Groq API error: ${message}${detail}`);
  }
}

export { groqJSON };