import { createAdminClient } from "@/lib/supabase/admin";
import { chunkText, countWords, extractTextFromFile } from "@/lib/documents/parse";
import { chatJson } from "@/lib/llm/client";
import {
  buildContextBundle,
  defensePlannerSystem,
  liveExaminerSystem,
  preAnalysisSystem,
  reportGeneratorSystem,
} from "@/lib/llm/prompts";
import { getUserLlmConfig } from "@/lib/settings";
import type {
  AnswerEvaluation,
  DefenseReport,
  Locale,
  PlannedQuestion,
  PreAnalysis,
} from "@/lib/types";
import { createLlmClient } from "@/lib/llm/client";

async function getSessionContext(sessionId: string, userId: string) {
  const admin = createAdminClient();
  const { data: docs } = await admin
    .from("documents")
    .select("filename, document_role, storage_path, file_type")
    .eq("session_id", sessionId)
    .eq("user_id", userId);

  const sections: Array<{ role: string; filename: string; text: string }> = [];

  for (const doc of docs ?? []) {
    const { data: blob, error } = await admin.storage
      .from("documents")
      .download(doc.storage_path);
    if (error || !blob) continue;
    const buffer = Buffer.from(await blob.arrayBuffer());
    const { text } = await extractTextFromFile(
      buffer,
      doc.file_type,
      doc.filename,
    );
    sections.push({
      role: doc.document_role,
      filename: doc.filename,
      text,
    });
  }

  return { sections, bundle: buildContextBundle(sections) };
}

export async function processUploadedDocument(
  documentId: string,
  userId: string,
) {
  const admin = createAdminClient();
  const { data: doc } = await admin
    .from("documents")
    .select("*")
    .eq("id", documentId)
    .eq("user_id", userId)
    .single();

  if (!doc) throw new Error("Document not found");

  const { data: blob, error } = await admin.storage
    .from("documents")
    .download(doc.storage_path);
  if (error || !blob) throw new Error("Failed to download file");

  const buffer = Buffer.from(await blob.arrayBuffer());
  const { text, pageCount } = await extractTextFromFile(
    buffer,
    doc.file_type,
    doc.filename,
  );
  const chunks = chunkText(text);

  await admin
    .from("documents")
    .update({
      status: "complete",
      word_count: countWords(text),
      page_count: pageCount,
      chunk_count: chunks.length,
      updated_at: new Date().toISOString(),
    })
    .eq("id", documentId);

  if (chunks.length) {
    await admin.from("document_chunks").delete().eq("document_id", documentId);
    await admin.from("document_chunks").insert(
      chunks.map((chunk_text, index) => ({
        document_id: documentId,
        chunk_index: index,
        chunk_text,
        metadata: { page_number: pageCount ? Math.min(pageCount, index + 1) : null },
      })),
    );
  }
}

export async function analyzeSession(
  sessionId: string,
  userId: string,
  locale: Locale,
) {
  const admin = createAdminClient();
  const llm = createLlmClient(await getUserLlmConfig(userId));

  await admin
    .from("sessions")
    .update({ status: "analyzing", updated_at: new Date().toISOString() })
    .eq("id", sessionId)
    .eq("user_id", userId);

  const { data: session } = await admin
    .from("sessions")
    .select("*")
    .eq("id", sessionId)
    .single();

  if (!session) throw new Error("Session not found");

  const { sections, bundle } = await getSessionContext(sessionId, userId);

  if (sections.length === 0) {
    throw new Error("NO_DOCUMENTS");
  }

  if (!bundle.trim()) {
    throw new Error("EMPTY_DOCUMENT_TEXT");
  }

  const llmConfig = await getUserLlmConfig(userId);

  const preAnalysis = await chatJson<PreAnalysis>(
    llm,
    llmConfig.model,
    preAnalysisSystem(locale),
    bundle,
  );

  await admin
    .from("session_analysis_results")
    .delete()
    .eq("session_id", sessionId)
    .eq("phase_name", "pre_defense")
    .eq("result_type", "pre_analysis");

  await admin.from("session_analysis_results").insert({
    session_id: sessionId,
    phase_name: "pre_defense",
    result_type: "pre_analysis",
    content: preAnalysis,
    model_used: llmConfig.model,
  });

  const plan = await chatJson<{ questions: PlannedQuestion[] }>(
    llm,
    llmConfig.model,
    defensePlannerSystem(locale, session.defense_style),
    `${bundle}\n\nPre-analysis:\n${JSON.stringify(preAnalysis)}`,
  );

  if (!plan.questions?.length) {
    throw new Error("NO_QUESTIONS_GENERATED");
  }

  await admin
    .from("session_analysis_results")
    .delete()
    .eq("session_id", sessionId)
    .eq("phase_name", "defense_plan")
    .eq("result_type", "questions");

  await admin.from("session_analysis_results").insert({
    session_id: sessionId,
    phase_name: "defense_plan",
    result_type: "questions",
    content: { questions: plan.questions },
    model_used: llmConfig.model,
  });

  await admin
    .from("sessions")
    .update({
      status: "ready",
      current_question_index: 0,
      updated_at: new Date().toISOString(),
    })
    .eq("id", sessionId);

  return { preAnalysis, questions: plan.questions };
}

export async function getSessionPlan(sessionId: string) {
  const admin = createAdminClient();
  const { data } = await admin
    .from("session_analysis_results")
    .select("content")
    .eq("session_id", sessionId)
    .eq("phase_name", "defense_plan")
    .eq("result_type", "questions")
    .maybeSingle();

  return (data?.content as { questions: PlannedQuestion[] } | null)?.questions ?? [];
}

export async function getPreAnalysis(sessionId: string) {
  const admin = createAdminClient();
  const { data } = await admin
    .from("session_analysis_results")
    .select("content")
    .eq("session_id", sessionId)
    .eq("phase_name", "pre_defense")
    .eq("result_type", "pre_analysis")
    .maybeSingle();

  return (data?.content as PreAnalysis | null) ?? null;
}

export async function submitAnswer(
  sessionId: string,
  userId: string,
  locale: Locale,
  questionIndex: number,
  answerText: string,
  followUpRound: number,
  question: PlannedQuestion,
) {
  const admin = createAdminClient();
  const llm = createLlmClient(await getUserLlmConfig(userId));
  const { bundle } = await getSessionContext(sessionId, userId);

  const evaluation = await chatJson<AnswerEvaluation>(
    llm,
    (await getUserLlmConfig(userId)).model,
    liveExaminerSystem(locale),
    JSON.stringify({
      materials: bundle,
      question,
      answer: answerText,
      follow_up_round: followUpRound,
    }),
  );

  const { data: answerRow } = await admin
    .from("defense_answers")
    .insert({
      session_id: sessionId,
      question_index: questionIndex,
      follow_up_round: followUpRound,
      answer_text: answerText,
      evaluation,
    })
    .select("id")
    .single();

  if (evaluation.weakness_tags?.length) {
    for (const tag of evaluation.weakness_tags) {
      const { data: existing } = await admin
        .from("user_weak_spots")
        .select("id, count, evidence_examples")
        .eq("user_id", userId)
        .eq("weakness_tag", tag)
        .maybeSingle();

      if (existing) {
        const examples = [
          ...(Array.isArray(existing.evidence_examples)
            ? existing.evidence_examples
            : []),
          { session_id: sessionId, answer: answerText.slice(0, 200) },
        ].slice(-5);
        await admin
          .from("user_weak_spots")
          .update({
            count: existing.count + 1,
            last_seen_at: new Date().toISOString(),
            evidence_examples: examples,
          })
          .eq("id", existing.id);
      } else {
        await admin.from("user_weak_spots").insert({
          user_id: userId,
          weakness_tag: tag,
          evidence_examples: [
            { session_id: sessionId, answer: answerText.slice(0, 200) },
          ],
        });
      }
    }
  }

  await admin
    .from("sessions")
    .update({ status: "in_progress", updated_at: new Date().toISOString() })
    .eq("id", sessionId);

  return { evaluation, answerId: answerRow?.id };
}

export async function completeSession(
  sessionId: string,
  userId: string,
  locale: Locale,
) {
  const admin = createAdminClient();
  const llm = createLlmClient(await getUserLlmConfig(userId));

  const { data: answers } = await admin
    .from("defense_answers")
    .select("*")
    .eq("session_id", sessionId)
    .order("created_at", { ascending: true });

  const report = await chatJson<DefenseReport>(
    llm,
    (await getUserLlmConfig(userId)).model,
    reportGeneratorSystem(locale),
    JSON.stringify({ answers }),
  );

  await admin
    .from("session_analysis_results")
    .delete()
    .eq("session_id", sessionId)
    .eq("phase_name", "report")
    .eq("result_type", "defense_report");

  await admin.from("session_analysis_results").insert({
    session_id: sessionId,
    phase_name: "report",
    result_type: "defense_report",
    content: report,
    model_used: (await getUserLlmConfig(userId)).model,
  });

  await admin
    .from("sessions")
    .update({
      status: "completed",
      readiness_score: report.overall_readiness,
      confidence_level: report.confidence,
      updated_at: new Date().toISOString(),
    })
    .eq("id", sessionId);

  return report;
}

export async function getSessionReport(sessionId: string) {
  const admin = createAdminClient();
  const { data } = await admin
    .from("session_analysis_results")
    .select("content")
    .eq("session_id", sessionId)
    .eq("phase_name", "report")
    .eq("result_type", "defense_report")
    .maybeSingle();

  return (data?.content as DefenseReport | null) ?? null;
}

export async function getDashboardData(userId: string) {
  const admin = createAdminClient();
  const { data: sessions } = await admin
    .from("sessions")
    .select("*, documents(id)")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false })
    .limit(20);

  const visibleSessions =
    sessions?.filter((session) => {
      const docs = (session as { documents?: { id: string }[] }).documents ?? [];
      return docs.length > 0;
    }) ?? [];

  const { data: weakSpots } = await admin
    .from("user_weak_spots")
    .select("weakness_tag, count, last_seen_at")
    .eq("user_id", userId)
    .order("count", { ascending: false })
    .limit(8);

  const recommendations =
    weakSpots?.slice(0, 3).map((w) => `Review: ${w.weakness_tag.replaceAll("_", " ")}`) ?? [];

  const incomplete = visibleSessions.find(
    (s) => s.status === "ready" || s.status === "in_progress",
  );
  if (incomplete) {
    recommendations.unshift(`Continue: ${incomplete.title}`);
  }

  return {
    sessions: visibleSessions.slice(0, 12),
    weakSpots: weakSpots ?? [],
    recommendations,
  };
}
