/**
 * End-to-end pipeline test (run from defendit-web):
 *   npx tsx scripts/test-pipeline.ts [user_id]
 *
 * Expects report1.pdf + homework1.pdf in repo root (../) or cwd.
 */
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";

config({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

function findPdf(name: string) {
  const candidates = [
    resolve(process.cwd(), name),
    resolve(process.cwd(), "..", name),
    resolve("d:/3-3/defendIt", name),
  ];
  return candidates.find((p) => existsSync(p));
}

async function main() {
  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const userId =
    process.argv[2] ??
    (
      await admin.from("sessions").select("user_id").limit(1).single()
    ).data?.user_id;

  if (!userId) {
    console.error("No user_id. Pass as first argument.");
    process.exit(1);
  }

  const reportPath = findPdf("report1.pdf");
  const homeworkPath = findPdf("homework1.pdf");

  if (!reportPath || !homeworkPath) {
    console.error("Missing PDFs. Place report1.pdf and homework1.pdf in repo root.");
    console.error("Checked:", { reportPath, homeworkPath });
    process.exit(1);
  }

  console.log("Using PDFs:", reportPath, homeworkPath);

  const { data: session, error: sessionError } = await admin
    .from("sessions")
    .insert({
      user_id: userId,
      title: "pipeline-test",
      defense_style: "friendly_ta",
      locale: "zh",
      status: "created",
    })
    .select("*")
    .single();

  if (sessionError || !session) {
    console.error("Session create failed:", sessionError);
    process.exit(1);
  }

  console.log("Session:", session.id);

  for (const [filePath, role, filename] of [
    [reportPath, "student_work", "report1.pdf"],
    [homeworkPath, "assignment_prompt", "homework1.pdf"],
  ] as const) {
    const buffer = readFileSync(filePath);
    const storagePath = `${userId}/${session.id}/${Date.now()}-${filename}`;

    const { error: uploadError } = await admin.storage
      .from("documents")
      .upload(storagePath, buffer, { contentType: "application/pdf" });

    if (uploadError) {
      console.error("Storage upload failed:", uploadError);
      process.exit(1);
    }

    const { data: doc, error: docError } = await admin
      .from("documents")
      .insert({
        user_id: userId,
        session_id: session.id,
        filename,
        storage_path: storagePath,
        file_size: buffer.length,
        file_type: "pdf",
        document_role: role,
        status: "uploaded",
      })
      .select("*")
      .single();

    if (docError || !doc) {
      console.error("Document insert failed:", docError);
      process.exit(1);
    }

    const { processUploadedDocument, analyzeSession } = await import(
      "../src/lib/defense/service"
    );
    await processUploadedDocument(doc.id, userId);
    console.log("Processed:", filename);
  }

  const { analyzeSession } = await import("../src/lib/defense/service");
  const result = await analyzeSession(session.id, userId, "zh");
  console.log("Pre-analysis summary:", result.preAnalysis.summary);
  console.log("Questions:", result.questions.length);
  console.log("OK — open /sessions/" + session.id);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
