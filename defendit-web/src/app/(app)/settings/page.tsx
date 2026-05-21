"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/components/locale-provider";
import { useTheme } from "@/components/theme-provider";
import { FadeIn } from "@/components/motion/fade-in";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { DEFAULT_LLM_MODEL } from "@/lib/llm/client";
import type { ApiKeySettings } from "@/lib/types";

export default function SettingsPage() {
  const { locale, setLocale, t } = useLocale();
  const { theme, setTheme } = useTheme();
  const [settings, setSettings] = useState<ApiKeySettings | null>(null);
  const [baseUrl, setBaseUrl] = useState("https://api.deepseek.com");
  const [model, setModel] = useState(DEFAULT_LLM_MODEL);
  const [apiKey, setApiKey] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data: ApiKeySettings) => {
        setSettings(data);
        setBaseUrl(data.llm_base_url);
        setModel(data.llm_model);
        if (data.theme === "light" || data.theme === "dark") {
          setTheme(data.theme);
        }
      });
  }, [setTheme]);

  async function save() {
    setLoading(true);
    setSaved(false);
    await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        llm_base_url: baseUrl,
        llm_model: model,
        api_key: apiKey || undefined,
        locale,
        theme,
      }),
    });
    setLoading(false);
    setSaved(true);
    setApiKey("");
    const refreshed = await fetch("/api/settings").then((r) => r.json());
    setSettings(refreshed);
  }

  function selectTheme(next: "light" | "dark") {
    setTheme(next);
    void fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ theme: next, locale }),
    });
  }

  return (
    <div className="mx-auto max-w-7xl space-y-10">
      <FadeIn>
        <PageHeader title={t("settings")} description={t("apiKeyHint")} />
      </FadeIn>

      <div className="grid gap-8 lg:grid-cols-12">
        <FadeIn delay={0.05} className="lg:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle>{t("llmSettings")}</CardTitle>
              <CardDescription>OpenAI-compatible endpoint configuration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label>{t("baseUrl")}</Label>
                <Input value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>{t("model")}</Label>
                <Input value={model} onChange={(e) => setModel(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>{t("apiKey")}</Label>
                <Input
                  type="password"
                  placeholder={settings?.masked_key ?? "sk-…"}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                />
              </div>
              <Separator />
              <div className="flex items-center gap-3">
                <Button onClick={save} disabled={loading}>
                  {loading ? "…" : t("saveSettings")}
                </Button>
                {saved && (
                  <span className="text-sm text-muted-foreground">{t("settingsSaved")}</span>
                )}
              </div>
            </CardContent>
          </Card>
        </FadeIn>

        <div className="space-y-8 lg:col-span-5">
          <FadeIn delay={0.08}>
            <Card>
              <CardHeader>
                <CardTitle>{t("appearance")}</CardTitle>
                <CardDescription>{t("themeHint")}</CardDescription>
              </CardHeader>
              <CardContent className="flex gap-2">
                <Button
                  variant={theme === "dark" ? "default" : "outline"}
                  onClick={() => selectTheme("dark")}
                >
                  {t("themeDark")}
                </Button>
                <Button
                  variant={theme === "light" ? "default" : "outline"}
                  onClick={() => selectTheme("light")}
                >
                  {t("themeLight")}
                </Button>
              </CardContent>
            </Card>
          </FadeIn>

          <FadeIn delay={0.1}>
            <Card>
              <CardHeader>
                <CardTitle>{t("language")}</CardTitle>
                <CardDescription>Interface language preference</CardDescription>
              </CardHeader>
              <CardContent className="flex gap-2">
                <Button
                  variant={locale === "zh" ? "default" : "outline"}
                  onClick={() => setLocale("zh")}
                >
                  中文
                </Button>
                <Button
                  variant={locale === "en" ? "default" : "outline"}
                  onClick={() => setLocale("en")}
                >
                  English
                </Button>
              </CardContent>
            </Card>
          </FadeIn>
        </div>
      </div>
    </div>
  );
}
