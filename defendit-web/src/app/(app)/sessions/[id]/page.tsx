"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { useLocale } from "@/components/locale-provider";
import { FadeIn } from "@/components/motion/fade-in";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { sessionStatusVariant } from "@/lib/ui/status";
import { formatPercent } from "@/lib/utils";
import type {
  AnswerEvaluation,
  DefenseReport,
  PlannedQuestion,
  PreAnalysis,
  Session,
} from "@/lib/types";

export default function SessionPage() {
  const params = useParams<{ id: string }>();
  const { t } = useLocale();
  const [session, setSession] = useState<Session | null>(null);
  const [preAnalysis, setPreAnalysis] = useState<PreAnalysis | null>(null);
  const [questions, setQuestions] = useState<PlannedQuestion[]>([]);
  const [report, setReport] = useState<DefenseReport | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [followUpRound, setFollowUpRound] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<PlannedQuestion | null>(null);
  const [answer, setAnswer] = useState("");
  const [evaluation, setEvaluation] = useState<AnswerEvaluation | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const activeQuestion = useMemo(
    () => currentQuestion ?? questions[questionIndex] ?? null,
    [currentQuestion, questionIndex, questions],
  );

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/sessions/${params.id}`);
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Failed");
      setLoading(false);
      return;
    }
    setSession(data.session);
    setPreAnalysis(data.preAnalysis);
    setQuestions(data.questions ?? []);
    setReport(data.report);
    setQuestionIndex(data.session.current_question_index ?? 0);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [params.id]);

  async function submitAnswer() {
    if (!activeQuestion) return;
    setSubmitting(true);
    setError("");
    const res = await fetch(`/api/sessions/${params.id}/answer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question_index: questionIndex,
        follow_up_round: followUpRound,
        answer_text: answer,
      }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      setError(data.error ?? "Failed");
      return;
    }
    setEvaluation(data.evaluation);
    if (data.evaluation.needs_follow_up && data.evaluation.follow_up_question) {
      setCurrentQuestion({
        ...activeQuestion,
        question: data.evaluation.follow_up_question,
        purpose: t("followUp"),
      });
      setFollowUpRound((r) => r + 1);
    }
    setAnswer("");
  }

  function nextQuestion() {
    setEvaluation(null);
    setCurrentQuestion(null);
    setFollowUpRound(0);
    setQuestionIndex((i) => i + 1);
  }

  async function retryAnalyze() {
    setSubmitting(true);
    setError("");
    const res = await fetch(`/api/sessions/${params.id}/analyze`, { method: "POST" });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      setError(data.error ?? "Failed");
      return;
    }
    await load();
  }

  async function finish() {
    setSubmitting(true);
    const res = await fetch(`/api/sessions/${params.id}/complete`, { method: "POST" });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      setError(data.error ?? "Failed");
      return;
    }
    setReport(data);
    await load();
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  if (!session) {
    return <p className="text-sm text-destructive">{error || "Not found"}</p>;
  }

  if (session.status === "completed" && report) {
    return (
      <div className="mx-auto max-w-7xl space-y-10">
        <FadeIn>
          <PageHeader title={t("report")} description={session.title} />
        </FadeIn>

        <FadeIn delay={0.05} className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle>{t("readiness")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="font-serif text-5xl tabular-nums">
                {formatPercent(report.overall_readiness)}
              </p>
              <Progress value={report.overall_readiness} />
              <p className="text-sm text-muted-foreground">
                {t("confidence")}: {report.confidence}
              </p>
            </CardContent>
          </Card>

          <div className="grid gap-6 md:grid-cols-2 lg:col-span-8">
            <Card>
              <CardHeader>
                <CardTitle>{t("strongAreas")}</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground">
                  {report.strong_areas.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>{t("weakAreas")}</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground">
                  {report.weak_areas.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </FadeIn>

        <FadeIn delay={0.1}>
          <Card>
            <CardHeader>
              <CardTitle>{t("nextPractice")}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground">
                {report.suggested_next_practice.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </FadeIn>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-10">
      <FadeIn>
        <PageHeader
          title={session.title}
          description={session.status.replaceAll("_", " ")}
          action={
            <Badge variant={sessionStatusVariant(session.status)}>
              {session.status.replaceAll("_", " ")}
            </Badge>
          }
        />
      </FadeIn>

      <div className="grid gap-8 xl:grid-cols-12">
        <FadeIn delay={0.05} className="space-y-6 xl:col-span-4">
          {preAnalysis && (
            <Card>
              <CardHeader>
                <CardTitle>{t("preAnalysis")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm leading-relaxed text-muted-foreground">
                <p>{preAnalysis.summary}</p>
                {preAnalysis.likely_weak_spots.length > 0 && (
                  <>
                    <Separator />
                    <ul className="space-y-2">
                      {preAnalysis.likely_weak_spots.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Progress</CardTitle>
              <CardDescription>
                {questions.length > 0
                  ? `${Math.min(questionIndex + 1, questions.length)} / ${questions.length}`
                  : "—"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {questions.length > 0 && (
                <Progress
                  value={(questionIndex / questions.length) * 100}
                  className="mt-1"
                />
              )}
            </CardContent>
          </Card>
        </FadeIn>

        <FadeIn delay={0.08} className="xl:col-span-8">
          {activeQuestion ? (
            <Card>
              <CardHeader>
                <CardDescription>
                  {t("question")} {questionIndex + 1} / {questions.length}
                </CardDescription>
                <CardTitle className="text-xl leading-snug">
                  {activeQuestion.question}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {t("purpose")}: {activeQuestion.purpose}
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder={t("yourAnswer")}
                  className="min-h-[180px]"
                />
                {evaluation && (
                  <div className="rounded-md border border-border bg-muted/30 p-4 text-sm">
                    <p className="font-medium text-foreground">{t("feedback")}</p>
                    <p className="mt-2 leading-relaxed text-muted-foreground">
                      {evaluation.feedback}
                    </p>
                  </div>
                )}
                {error && (
                  <p className="text-sm text-destructive" role="alert">
                    {error}
                  </p>
                )}
                <div className="flex flex-wrap gap-2 pt-2">
                  {!evaluation && (
                    <Button onClick={submitAnswer} disabled={submitting || !answer.trim()}>
                      {submitting ? "…" : t("submitAnswer")}
                    </Button>
                  )}
                  {evaluation && !evaluation.needs_follow_up && (
                    <Button onClick={nextQuestion}>{t("nextQuestion")}</Button>
                  )}
                  {evaluation && evaluation.needs_follow_up && (
                    <Button onClick={submitAnswer} disabled={submitting || !answer.trim()}>
                      {t("submitAnswer")}
                    </Button>
                  )}
                  <Button variant="outline" onClick={finish} disabled={submitting}>
                    {t("finishDefense")}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>
                  {questions.length === 0 ? t("noQuestions") : t("viewReport")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {questions.length === 0 && (
                  <Button onClick={retryAnalyze} disabled={submitting}>
                    {submitting ? t("analyzing") : t("retryAnalyze")}
                  </Button>
                )}
                {error && (
                  <p className="text-sm text-destructive" role="alert">
                    {error}
                  </p>
                )}
                {questions.length > 0 && (
                  <Button onClick={finish} disabled={submitting}>
                    {t("finishDefense")}
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </FadeIn>
      </div>
    </div>
  );
}
