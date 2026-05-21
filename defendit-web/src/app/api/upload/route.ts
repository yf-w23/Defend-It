import { NextResponse } from "next/server";
import { processUploadedDocument } from "@/lib/defense/service";
import { normalizeDocumentFileType } from "@/lib/documents/parse";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await request.formData();
  const file = form.get("file") as File | null;
  const sessionId = form.get("session_id") as string;
  const documentRole = form.get("document_role") as string;

  if (!file || !sessionId || !documentRole) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const { data: session, error: sessionError } = await supabase
    .from("sessions")
    .select("id")
    .eq("id", sessionId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (sessionError || !session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  const ext = file.name.split(".").pop()?.toLowerCase();
  const allowedExt = ["txt", "md", "pdf"];
  if (!ext || !allowedExt.includes(ext)) {
    return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });
  }

  const fileType = normalizeDocumentFileType(file.name, file.type);

  const path = `${user.id}/${sessionId}/${Date.now()}-${file.name}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await supabase.storage
    .from("documents")
    .upload(path, buffer, { contentType: file.type || "application/octet-stream" });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 400 });
  }

  const { data: doc, error } = await supabase
    .from("documents")
    .insert({
      user_id: user.id,
      session_id: sessionId,
      filename: file.name,
      storage_path: path,
      file_size: file.size,
      file_type: fileType,
      document_role: documentRole,
      status: "uploaded",
    })
    .select("*")
    .single();

  if (error || !doc) {
    return NextResponse.json({ error: error?.message ?? "Insert failed" }, { status: 400 });
  }

  try {
    await processUploadedDocument(doc.id, user.id);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Parse failed";
    return NextResponse.json({ error: message, document: doc }, { status: 500 });
  }

  return NextResponse.json(doc);
}
