"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LocaleProvider, useLocale } from "@/components/locale-provider";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

function LoginForm() {
  const router = useRouter();
  const { t } = useLocale();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const supabase = createClient();

    const result =
      mode === "signIn"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });

    setLoading(false);

    if (result.error) {
      setError(result.error.message);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <FadeIn className="relative hidden flex-col justify-between border-r border-border bg-card p-12 lg:flex">
        <div>
          <p className="font-serif text-2xl">DefendIt</p>
          <p className="mt-1 text-sm text-muted-foreground">Course Defense Engine</p>
        </div>
        <div className="max-w-md space-y-6">
          <h1 className="font-serif text-5xl font-normal leading-[1.1] tracking-tight">
            {t("tagline")}
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            {t("loginSubtitle")}
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          Upload work. Face the questions. Know if you&apos;re ready.
        </p>
      </FadeIn>

      <div className="flex items-center justify-center px-6 py-16">
        <FadeIn delay={0.08} className="w-full max-w-md space-y-8">
          <div className="space-y-2 lg:hidden">
            <p className="font-serif text-3xl">DefendIt</p>
            <p className="text-sm text-muted-foreground">{t("loginSubtitle")}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">{t("email")}</Label>
              <Input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">{t("password")}</Label>
              <Input
                id="password"
                type="password"
                required
                minLength={6}
                autoComplete={mode === "signIn" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? "…" : t(mode === "signIn" ? "signIn" : "signUp")}
            </Button>
          </form>

          <Separator />

          <p className="text-center text-sm text-muted-foreground">
            {mode === "signIn" ? t("signUp") : t("signIn")}{" "}
            <button
              type="button"
              className="font-medium text-foreground underline-offset-4 hover:underline"
              onClick={() => setMode(mode === "signIn" ? "signUp" : "signIn")}
            >
              {mode === "signIn" ? t("signUp") : t("signIn")}
            </button>
          </p>
        </FadeIn>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <LocaleProvider>
      <LoginForm />
    </LocaleProvider>
  );
}
