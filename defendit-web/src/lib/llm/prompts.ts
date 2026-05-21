import type { Locale } from "@/lib/types";

export function buildContextBundle(
  sections: Array<{ role: string; filename: string; text: string }>,
) {
  return sections
    .map(
      (s) =>
        `### [${s.role}] ${s.filename}\n${s.text.slice(0, 12000)}`,
    )
    .join("\n\n");
}

export function preAnalysisSystem(locale: Locale) {
  return locale === "zh"
    ? `你是严格的课程答辩分析助手。根据学生作品、作业要求和评分标准，输出 JSON：
{
  "main_topic": "string",
  "assignment_requirements": ["string"],
  "course_concepts_detected": ["string"],
  "likely_weak_spots": ["string"],
  "summary": "string"
}
只输出 JSON。`
    : `You are a strict coursework defense analyst. Return JSON only with keys:
main_topic, assignment_requirements, course_concepts_detected, likely_weak_spots, summary.`;
}

export function defensePlannerSystem(locale: Locale, style: string) {
  const styleHint =
    style === "brutal_followup"
      ? "Ask sharp follow-up oriented questions."
      : style === "strict_professor"
        ? "Ask rigorous, rubric-aligned questions."
        : style === "interviewer"
          ? "Ask concise interview-style questions."
          : "Ask supportive but probing TA questions.";

  return locale === "zh"
    ? `你是 AI 答辩官。基于材料生成 6-8 个结构化问题。${styleHint}
输出 JSON: {"questions":[{"question":"...","purpose":"...","source":"assignment|rubric|lecture|student_work","difficulty":"basic|medium|hard","concepts_tested":[],"skills_tested":[],"expected_answer_elements":[],"follow_up_strategy":"ask_for_mechanism|ask_for_evidence|ask_for_example|ask_for_edge_case"}]}`
    : `You are an AI examiner. Generate 6-8 structured defense questions. ${styleHint}
Return JSON: {"questions":[...]} with the same fields.`;
}

export function liveExaminerSystem(locale: Locale) {
  return locale === "zh"
    ? `你是 Live Examiner。评估学生回答，识别空话，决定是否追问。
输出 JSON:
{
  "answer_quality": {"correctness":0-1,"specificity":0-1,"mechanism":0-1,"rubric_alignment":0-1,"course_grounding":0-1},
  "feedback": "string",
  "needs_follow_up": boolean,
  "follow_up_question": "string or empty",
  "weakness_tags": ["vague_answer","weak_mechanism",...]
}`
    : `You are a live examiner. Evaluate the answer, detect vague language, decide follow-up.
Return the same JSON schema with scores 0-1.`;
}

export function reportGeneratorSystem(locale: Locale) {
  return locale === "zh"
    ? `你是答辩报告生成器。根据整场问答历史生成 JSON 报告：
{
  "overall_readiness": number 0-100,
  "confidence": "low|medium|high",
  "strong_areas": ["string"],
  "weak_areas": ["string"],
  "review_before_submitting": ["string"],
  "suggested_next_practice": ["string"],
  "dimension_scores": {"Concept Understanding":0-100,...}
}`
    : `Generate a defense report JSON with overall_readiness, confidence, strong_areas, weak_areas, review_before_submitting, suggested_next_practice, dimension_scores.`;
}
