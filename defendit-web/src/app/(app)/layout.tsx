import { AppShell } from "@/components/app-shell";
import { LocaleProvider } from "@/components/locale-provider";
import { getUserLocale } from "@/lib/settings";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getUserLocale();

  return (
    <LocaleProvider initialLocale={locale}>
      <AppShell>{children}</AppShell>
    </LocaleProvider>
  );
}
