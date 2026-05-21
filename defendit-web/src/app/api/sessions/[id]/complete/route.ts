import { NextResponse } from "next/server";
import { completeSession } from "@/lib/defense/service";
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

  try {
    const report = await completeSession(
      id,
      user.id,
      session.locale === "en" ? "en" : "zh",
    );
    return NextResponse.json(report);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Complete failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
