"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Globe,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  Shield,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { PreferencesSync } from "@/components/preferences-sync";
import { useLocale } from "@/components/locale-provider";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { PageTransition } from "@/components/motion/fade-in";

const NAV = [
  { href: "/dashboard", labelKey: "dashboard" as const, icon: LayoutDashboard },
  { href: "/sessions/new", labelKey: "newSession" as const, icon: Plus },
  { href: "/settings", labelKey: "settings" as const, icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { locale, setLocale, t } = useLocale();

  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen bg-background">
      <PreferencesSync />
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <div className="flex h-16 items-center gap-3 px-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card">
            <Shield className="h-4 w-4 text-foreground" strokeWidth={1.75} />
          </div>
          <div>
            <p className="font-serif text-base font-medium leading-none">
              {t("appName")}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">Defense Engine</p>
          </div>
        </div>

        <Separator className="bg-sidebar-border" />

        <nav className="flex-1 space-y-1 p-4">
          {NAV.map(({ href, labelKey, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors",
                  active
                    ? "bg-sidebar-accent text-foreground"
                    : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4" strokeWidth={1.75} />
                {t(labelKey)}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-sidebar-border p-4">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-muted-foreground"
            onClick={() => setLocale(locale === "zh" ? "en" : "zh")}
          >
            <Globe className="h-4 w-4" />
            {locale === "zh" ? "中文" : "English"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-muted-foreground"
            onClick={logout}
          >
            <LogOut className="h-4 w-4" />
            {t("logout")}
          </Button>
        </div>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur-sm lg:hidden">
          <p className="font-serif text-lg">{t("appName")}</p>
          <div className="flex items-center gap-1">
            {NAV.map(({ href, icon: Icon }) => (
              <Link key={href} href={href}>
                <Button variant="ghost" size="icon">
                  <Icon className="h-4 w-4" />
                </Button>
              </Link>
            ))}
          </div>
        </header>

        <main className="flex-1 px-4 py-8 md:px-8 lg:px-10 lg:py-10">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
    </div>
  );
}
