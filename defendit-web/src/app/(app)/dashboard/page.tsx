"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useLocale } from "@/components/locale-provider";
import { FadeIn } from "@/components/motion/fade-in";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/layout/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { formatPercent } from "@/lib/utils";
import { sessionStatusVariant } from "@/lib/ui/status";
import type { Session } from "@/lib/types";

export default function DashboardPage() {
  const { t } = useLocale();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [weakSpots, setWeakSpots] = useState<
    Array<{ weakness_tag: string; count: number }>
  >([]);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/sessions")
      .then((r) => r.json())
      .then((data) => {
        setSessions(data.sessions ?? []);
        setWeakSpots(data.weakSpots ?? []);
        setRecommendations(data.recommendations ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  const scored = sessions.filter((s) => s.readiness_score != null);
  const avgReadiness =
    scored.length > 0
      ? scored.reduce((sum, s) => sum + (s.readiness_score ?? 0), 0) / scored.length
      : null;
  const inProgress = sessions.filter(
    (s) => s.status === "ready" || s.status === "in_progress",
  ).length;
  const completed = sessions.filter((s) => s.status === "completed").length;

  return (
    <div className="mx-auto max-w-7xl space-y-10">
      <FadeIn>
        <PageHeader
          title={t("welcomeBack")}
          description={t("tagline")}
          action={
            <Button asChild size="lg">
              <Link href="/sessions/new">{t("newSession")}</Link>
            </Button>
          }
        />
      </FadeIn>

      <FadeIn delay={0.05} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t("overallReadiness")}
          value={formatPercent(avgReadiness)}
          footer={<Progress value={avgReadiness ?? 0} className="mt-1" />}
        />
        <StatCard label={t("recentSessions")} value={sessions.length} />
        <StatCard
          label={t("inProgress")}
          value={inProgress}
        />
        <StatCard
          label={t("completed")}
          value={completed}
        />
      </FadeIn>

      <div className="grid gap-6 xl:grid-cols-12">
        <FadeIn delay={0.1} className="xl:col-span-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>{t("recentSessions")}</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/sessions/new">{t("newSession")}</Link>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <p className="px-6 pb-6 text-sm text-muted-foreground">Loading…</p>
              ) : sessions.length === 0 ? (
                <div className="px-6 pb-8 pt-2">
                  <p className="text-sm text-muted-foreground">{t("noSessions")}</p>
                  <Button className="mt-4" asChild>
                    <Link href="/sessions/new">{t("createDefense")}</Link>
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border text-left text-muted-foreground">
                        <th className="px-6 py-3 font-medium">Title</th>
                        <th className="px-4 py-3 font-medium">{t("status")}</th>
                        <th className="px-4 py-3 font-medium">{t("readiness")}</th>
                        <th className="px-6 py-3 font-medium" />
                      </tr>
                    </thead>
                    <tbody>
                      {sessions.map((session) => (
                        <tr
                          key={session.id}
                          className="border-b border-border/60 transition-colors last:border-0 hover:bg-accent/30"
                        >
                          <td className="px-6 py-4">
                            <p className="font-medium">{session.title}</p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {new Date(session.updated_at).toLocaleDateString()}
                            </p>
                          </td>
                          <td className="px-4 py-4">
                            <Badge variant={sessionStatusVariant(session.status)}>
                              {session.status.replaceAll("_", " ")}
                            </Badge>
                          </td>
                          <td className="px-4 py-4 tabular-nums">
                            {formatPercent(session.readiness_score)}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <Button variant="ghost" size="sm" asChild>
                              <Link href={`/sessions/${session.id}`}>
                                Open
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </Link>
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </FadeIn>

        <FadeIn delay={0.15} className="space-y-6 xl:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("recommendations")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {(recommendations.length ? recommendations : [t("noSessions")]).map(
                (item) => (
                  <div
                    key={item}
                    className="rounded-md border border-border bg-background px-3 py-2.5 text-sm leading-relaxed"
                  >
                    {item}
                  </div>
                ),
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("weakSpots")}</CardTitle>
            </CardHeader>
            <CardContent>
              {weakSpots.length === 0 ? (
                <p className="text-sm text-muted-foreground">—</p>
              ) : (
                <ul className="space-y-2">
                  {weakSpots.map((spot) => (
                    <li
                      key={spot.weakness_tag}
                      className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm"
                    >
                      <span className="text-muted-foreground">
                        {spot.weakness_tag.replaceAll("_", " ")}
                      </span>
                      <span className="tabular-nums font-medium">{spot.count}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </FadeIn>
      </div>
    </div>
  );
}
