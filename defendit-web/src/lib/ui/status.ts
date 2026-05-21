import type { SessionStatus } from "@/lib/types";
import type { BadgeProps } from "@/components/ui/badge";

export function sessionStatusVariant(
  status: SessionStatus | string,
): NonNullable<BadgeProps["variant"]> {
  switch (status) {
    case "completed":
      return "success";
    case "ready":
    case "in_progress":
      return "warning";
    case "failed":
      return "outline";
    default:
      return "muted";
  }
}
