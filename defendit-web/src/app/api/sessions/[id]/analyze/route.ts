import { NextResponse } from "next/server";
import { analyzeSession } from "@/lib/defense/service";
import { createClient } from "@/lib/supabase/server";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: session } = await supabase
    .from("sessions")
    .select("locale")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!session) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const locale = session.locale === "en" ? "en" : "zh";

  try {
    const result = await analyzeSession(id, user.id, locale);
    return NextResponse.json(result);
  } catch (e) {
    const code = e instanceof Error ? e.message : "Analysis failed";
    await supabase.from("sessions").update({ status: "failed" }).eq("id", id);

    const messages: Record<string, string> = {
      NO_DOCUMENTS:
        locale === "zh"
          ? "未找到上传文件，请重新创建答辩并上传材料"
          : "No uploaded files found. Create a new defense session.",
      EMPTY_DOCUMENT_TEXT:
        locale === "zh"
          ? "无法从 PDF 提取文字，请换用可选中文字的 PDF 或 TXT/MD"
          : "Could not extract text from files. Try text-based PDF or TXT/MD.",
      NO_QUESTIONS_GENERATED:
        locale === "zh"
          ? "未能生成答辩问题，请检查材料内容后重试"
          : "Could not generate defense questions. Check materials and retry.",
      NO_API_KEY:
        locale === "zh"
          ? "请先在设置中配置 API Key"
          : "Configure your API key in Settings first.",
    };

    return NextResponse.json(
      { error: messages[code] ?? code },
      { status: 500 },
    );
  }
}
