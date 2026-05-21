import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  getSettings,
  saveApiKeySettings,
  saveUserLocale,
  saveUserTheme,
} from "@/lib/settings";
import type { Theme } from "@/lib/types";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const settings = await getSettings(user.id);
  return NextResponse.json(settings);
}

export async function PUT(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();

  if (body.llm_base_url != null && body.llm_model != null) {
    await saveApiKeySettings(user.id, {
      llm_base_url: body.llm_base_url,
      llm_model: body.llm_model,
      api_key: body.api_key,
    });
  }

  if (body.locale === "zh" || body.locale === "en") {
    await saveUserLocale(user.id, body.locale);
  }

  if (body.theme === "light" || body.theme === "dark") {
    await saveUserTheme(user.id, body.theme as Theme);
  }

  return NextResponse.json({ ok: true });
}
