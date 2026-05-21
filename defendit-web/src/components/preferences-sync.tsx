"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "@/components/theme-provider";

/** Sync theme from server profile once after login. */
export function PreferencesSync() {
  const { setTheme } = useTheme();
  const synced = useRef(false);

  useEffect(() => {
    if (synced.current) return;
    synced.current = true;
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data.theme === "light" || data.theme === "dark") {
          setTheme(data.theme);
        }
      })
      .catch(() => {});
  }, [setTheme]);

  return null;
}
