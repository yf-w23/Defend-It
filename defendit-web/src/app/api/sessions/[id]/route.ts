import { NextResponse } from "next/server";
import {
  getPreAnalysis,
  getSessionPlan,
  getSessionReport,
} from "@/lib/defense/service";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: session, error } = await supabase
    .from("sessions")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error || !session) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { data: documents } = await supabase
    .from("documents")
    .select("*")
    .eq("session_id", id);

  const { data: answers } = await supabase
    .from("defense_answers")
    .select("*")
    .eq("session_id", id)
    .order("created_at", { ascending: true });

  const [preAnalysis, questions, report] = await Promise.all([
    getPreAnalysis(id),
    getSessionPlan(id),
    getSessionReport(id),
  ]);

  return NextResponse.json({
    session,
    documents: documents ?? [],
    answers: answers ?? [],
    preAnalysis,
    questions,
    report,
  });
}
