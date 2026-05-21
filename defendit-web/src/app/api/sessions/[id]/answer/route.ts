import { NextResponse } from "next/server";
import { getSessionPlan, submitAnswer } from "@/lib/defense/service";
import { createClient } from "@/lib/supabase/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const { data: session } = await supabase
    .from("sessions")
    .select("locale")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!session) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const questions = await getSessionPlan(id);
  const question = questions[body.question_index];
  if (!question) {
    return NextResponse.json({ error: "Invalid question" }, { status: 400 });
  }

  try {
    const result = await submitAnswer(
      id,
      user.id,
      session.locale === "en" ? "en" : "zh",
      body.question_index,
      body.answer_text,
      body.follow_up_round ?? 0,
      question,
    );
    return NextResponse.json(result);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Submit failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
