import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { decryptSecret, encryptSecret } from "@/lib/crypto";
import {
  createLlmClient,
  DEFAULT_LLM_MODEL,
  resolveDefaultLlmConfig,
  type LlmConfig,
} from "@/lib/llm/client";
import { maskApiKey } from "@/lib/utils";
import type { ApiKeySettings, Theme } from "@/lib/types";

export async function getSettings(userId: string): Promise<ApiKeySettings> {
  const [api, prefs] = await Promise.all([
    getApiKeySettings(userId),
    getUserPreferences(userId),
  ]);
  return { ...api, locale: prefs.locale, theme: prefs.theme };
}

export async function getUserLlmConfig(userId: string): Promise<LlmConfig> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("api_keys")
    .select("llm_base_url, llm_model, llm_api_key_encrypted, base_url")
    .eq("user_id", userId)
    .maybeSingle();

  const defaults = resolveDefaultLlmConfig();

  if (data?.llm_api_key_encrypted) {
    return {
      baseURL: data.llm_base_url ?? data.base_url ?? defaults.baseURL,
      apiKey: decryptSecret(data.llm_api_key_encrypted),
      model: normalizeModelName(data.llm_model, defaults.model),
    };
  }

  if (defaults.apiKey) {
    return defaults;
  }

  throw new Error("NO_API_KEY");
}

export async function getApiKeySettings(userId: string): Promise<ApiKeySettings> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("api_keys")
    .select("provider, llm_base_url, llm_model, llm_api_key_encrypted, base_url")
    .eq("user_id", userId)
    .maybeSingle();

  const defaults = resolveDefaultLlmConfig();
  const hasKey = Boolean(data?.llm_api_key_encrypted || defaults.apiKey);

  return {
    provider: data?.provider ?? "openai_compatible",
    llm_base_url: data?.llm_base_url ?? data?.base_url ?? defaults.baseURL,
    llm_model: normalizeModelName(data?.llm_model, defaults.model),
    has_key: hasKey,
    masked_key: data?.llm_api_key_encrypted
      ? maskApiKey(decryptSecret(data.llm_api_key_encrypted))
      : defaults.apiKey
        ? maskApiKey(defaults.apiKey)
        : undefined,
  };
}

export async function saveApiKeySettings(
  userId: string,
  input: {
    llm_base_url: string;
    llm_model: string;
    api_key?: string;
  },
) {
  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("api_keys")
    .select("id, llm_api_key_encrypted")
    .eq("user_id", userId)
    .maybeSingle();

  const payload: Record<string, unknown> = {
    user_id: userId,
    provider: "openai_compatible",
    llm_base_url: input.llm_base_url,
    base_url: input.llm_base_url,
    llm_model: input.llm_model,
    updated_at: new Date().toISOString(),
  };

  if (input.api_key?.trim()) {
    payload.llm_api_key_encrypted = encryptSecret(input.api_key.trim());
  } else if (existing?.llm_api_key_encrypted) {
    payload.llm_api_key_encrypted = existing.llm_api_key_encrypted;
  }

  if (existing?.id) {
    await admin.from("api_keys").update(payload).eq("id", existing.id);
  } else {
    await admin.from("api_keys").insert(payload);
  }
}

export async function getUserLocale(): Promise<"zh" | "en"> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return "zh";

  const { data } = await supabase
    .from("user_profiles")
    .select("locale")
    .eq("user_id", user.id)
    .maybeSingle();

  return data?.locale === "en" ? "en" : "zh";
}

export async function getUserTheme(): Promise<Theme> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return "dark";

  const { data } = await supabase
    .from("user_profiles")
    .select("theme")
    .eq("user_id", user.id)
    .maybeSingle();

  return data?.theme === "light" ? "light" : "dark";
}

export async function saveUserTheme(userId: string, theme: Theme) {
  const admin = createAdminClient();
  const prefs = await getUserPreferences(userId);
  await admin.from("user_profiles").upsert({
    user_id: userId,
    locale: prefs.locale,
    theme,
    updated_at: new Date().toISOString(),
  });
}

export async function getUserPreferences(userId: string) {
  const admin = createAdminClient();
  const { data } = await admin
    .from("user_profiles")
    .select("locale, theme")
    .eq("user_id", userId)
    .maybeSingle();

  return {
    locale: (data?.locale === "en" ? "en" : "zh") as "zh" | "en",
    theme: (data?.theme === "light" ? "light" : "dark") as Theme,
  };
}

export async function saveUserLocale(userId: string, locale: "zh" | "en") {
  const admin = createAdminClient();
  const prefs = await getUserPreferences(userId);
  await admin.from("user_profiles").upsert({
    user_id: userId,
    locale,
    theme: prefs.theme,
    updated_at: new Date().toISOString(),
  });
}

export async function assertLlmAvailable(userId: string) {
  const config = await getUserLlmConfig(userId);
  createLlmClient(config);
  return config;
}

/** Legacy placeholders from early schema — map to current default. */
function normalizeModelName(
  stored: string | null | undefined,
  fallback: string = DEFAULT_LLM_MODEL,
) {
  if (!stored || stored === "gpt-4o" || stored === "deepseek-chat") {
    return fallback;
  }
  return stored;
}
