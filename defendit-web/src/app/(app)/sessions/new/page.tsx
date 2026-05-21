"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileUp } from "lucide-react";
import { useLocale } from "@/components/locale-provider";
import { getDefenseStyleLabel, getRoleLabel } from "@/lib/i18n/translations";
import { FadeIn } from "@/components/motion/fade-in";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { DefenseStyle, DocumentRole } from "@/lib/types";

const ROLES: DocumentRole[] = [
  "student_work",
  "assignment_prompt",
  "rubric",
  "course_material",
];

const STYLES: DefenseStyle[] = [
  "friendly_ta",
  "strict_professor",
  "interviewer",
  "brutal_followup",
];

function roleBadge(role: DocumentRole, t: (k: import("@/lib/i18n/translations").TranslationKey) => string) {
  if (role === "student_work") return { label: t("required"), variant: "default" as const };
  if (role === "course_material") return { label: t("optional"), variant: "muted" as const };
  return { label: t("recommended"), variant: "outline" as const };
}

export default function NewSessionPage() {
  const router = useRouter();
  const { locale, t } = useLocale();
  const [title, setTitle] = useState("");
  const [style, setStyle] = useState<DefenseStyle>("friendly_ta");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [uploads, setUploads] = useState<
    Partial<Record<DocumentRole, File | null>>
  >({
    student_work: null,
    assignment_prompt: null,
    rubric: null,
    course_material: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const uploadedCount = ROLES.filter((r) => uploads[r]).length;

  async function ensureSession() {
    if (sessionId) return sessionId;
    const res = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, defense_style: style, locale }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Failed");
    setSessionId(data.id);
    return data.id as string;
  }

  async function uploadRole(sessionId: string, role: DocumentRole, file: File) {
    const form = new FormData();
    form.append("file", file);
    form.append("session_id", sessionId);
    form.append("document_role", role);
    const res = await fetch("/api/upload", { method: "POST", body: form });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Upload failed");
  }

  async function startDefense() {
    setLoading(true);
    setError("");
    try {
      if (!uploads.student_work) {
        throw new Error(locale === "zh" ? "请上传学生作品" : "Upload student work");
      }
      const id = await ensureSession();
      for (const role of ROLES) {
        const file = uploads[role];
        if (file) await uploadRole(id, role, file);
      }
      const analyze = await fetch(`/api/sessions/${id}/analyze`, { method: "POST" });
      const analyzeData = await analyze.json();
      if (!analyze.ok) throw new Error(analyzeData.error ?? "Analyze failed");
      router.push(`/sessions/${id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-10">
      <FadeIn>
        <PageHeader
          title={t("createDefense")}
          description={t("uploadHint")}
        />
      </FadeIn>

      <div className="grid gap-8 xl:grid-cols-12">
        <div className="space-y-8 xl:col-span-8">
          <FadeIn delay={0.05}>
            <Card>
              <CardHeader>
                <CardTitle>{t("assignmentTitle")}</CardTitle>
                <CardDescription>
                  {locale === "zh"
                    ? "为这次答辩起一个清晰可识别的名称"
                    : "Give this defense a clear, recognizable name"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="CS 101 — Recursion Project"
                  className="max-w-xl"
                />
              </CardContent>
            </Card>
          </FadeIn>

          <FadeIn delay={0.08}>
            <Card>
              <CardHeader>
                <CardTitle>{t("defenseStyle")}</CardTitle>
                <CardDescription>
                  {locale === "zh"
                    ? "选择追问强度与语气"
                    : "Choose follow-up intensity and tone"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 sm:grid-cols-2">
                  {STYLES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStyle(s)}
                      className={cn(
                        "rounded-md border px-4 py-4 text-left text-sm transition-colors",
                        style === s
                          ? "border-foreground/30 bg-accent"
                          : "border-border hover:bg-accent/50",
                      )}
                    >
                      {getDefenseStyleLabel(locale, s)}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </FadeIn>

          <FadeIn delay={0.1}>
            <Card>
              <CardHeader>
                <CardTitle>Materials</CardTitle>
                <CardDescription>{t("uploadHint")}</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-6 md:grid-cols-2">
                {ROLES.map((role) => {
                  const badge = roleBadge(role, t);
                  return (
                    <div key={role} className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Label>{getRoleLabel(locale, role)}</Label>
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                      </div>
                      <label
                        className={cn(
                          "flex min-h-[120px] cursor-pointer flex-col justify-between rounded-md border border-dashed border-border p-4 transition-colors hover:bg-accent/40",
                          uploads[role] && "border-foreground/20 bg-accent/20",
                        )}
                      >
                        <FileUp className="h-4 w-4 text-muted-foreground" strokeWidth={1.75} />
                        <div className="mt-4 space-y-1">
                          <p className="text-sm font-medium">
                            {uploads[role]?.name ??
                              (locale === "zh" ? "选择文件" : "Choose file")}
                          </p>
                          <p className="text-xs text-muted-foreground">PDF · TXT · MD</p>
                        </div>
                        <input
                          type="file"
                          accept=".txt,.md,.pdf"
                          className="hidden"
                          onChange={(e) =>
                            setUploads((prev) => ({
                              ...prev,
                              [role]: e.target.files?.[0] ?? null,
                            }))
                          }
                        />
                      </label>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </FadeIn>
        </div>

        <FadeIn delay={0.12} className="xl:col-span-4">
          <div className="sticky top-8 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Summary</CardTitle>
                <CardDescription>
                  {locale === "zh" ? "提交前确认" : "Review before starting"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">{t("assignmentTitle")}</span>
                  <span className="text-right font-medium">{title || "—"}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">{t("defenseStyle")}</span>
                  <span className="text-right">{getDefenseStyleLabel(locale, style)}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Files</span>
                  <span className="tabular-nums">{uploadedCount} / {ROLES.length}</span>
                </div>
                <Separator />
                {error && (
                  <p className="text-sm text-destructive" role="alert">
                    {error}
                  </p>
                )}
                <Button
                  className="w-full"
                  size="lg"
                  onClick={startDefense}
                  disabled={loading || !uploads.student_work}
                >
                  {loading ? t("analyzing") : t("startDefense")}
                </Button>
              </CardContent>
            </Card>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
