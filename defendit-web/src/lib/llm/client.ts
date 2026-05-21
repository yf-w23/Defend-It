import OpenAI from "openai";

export interface LlmConfig {
  baseURL: string;
  apiKey: string;
  model: string;
}

export function createLlmClient(config: LlmConfig) {
  return new OpenAI({
    apiKey: config.apiKey,
    baseURL: config.baseURL.replace(/\/$/, ""),
  });
}

export async function chatJson<T>(
  client: OpenAI,
  model: string,
  system: string,
  user: string,
): Promise<T> {
  const response = await client.chat.completions.create({
    model,
    temperature: 0.4,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error("Empty LLM response");
  return JSON.parse(content) as T;
}

export async function chatText(
  client: OpenAI,
  model: string,
  system: string,
  user: string,
) {
  const response = await client.chat.completions.create({
    model,
    temperature: 0.5,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
  });
  return response.choices[0]?.message?.content ?? "";
}

export const DEFAULT_LLM_BASE_URL = "https://api.deepseek.com";
export const DEFAULT_LLM_MODEL = "deepseek-v4-flash";

export function resolveDefaultLlmConfig(): LlmConfig {
  return {
    baseURL: process.env.DEFAULT_LLM_BASE_URL ?? DEFAULT_LLM_BASE_URL,
    apiKey: process.env.DEFAULT_LLM_API_KEY ?? "",
    model: process.env.DEFAULT_LLM_MODEL ?? DEFAULT_LLM_MODEL,
  };
}
