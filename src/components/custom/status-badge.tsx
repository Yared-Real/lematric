import type { ContentStatus, LessonType, QuestionStatus } from "@/config";
import { cn } from "@/lib/utils";
import { AlertTriangle, Check, Clock, FlaskConical } from "lucide-react";

type StatusBadgeVariant =
  | ContentStatus
  | QuestionStatus
  | "sample"
  | LessonType;

type StatusBadgeProps = {
  status: StatusBadgeVariant;
  className?: string;
};

const statusConfig: Record<
  StatusBadgeVariant,
  {
    label: string;
    className: string;
    icon?: "check" | "flag" | "clock" | "sample";
  }
> = {
  draft: {
    label: "Draft",
    className: "bg-quiet-mist text-soft-moss",
  },
  needs_review: {
    label: "Needs review",
    className:
      "border border-amber-300/80 bg-amber-100/80 text-amber-950",
    icon: "flag",
  },
  published: {
    label: "Published",
    className: "bg-soft-moss text-white",
    icon: "check",
  },
  sample: {
    label: "Dev / staging",
    className: "bg-quiet-mist text-soft-moss",
    icon: "sample",
  },
  practice: {
    label: "Practice",
    className: "bg-quiet-mist text-exam-ink",
  },
  quiz: {
    label: "Quiz",
    className: "border border-soft-moss/30 bg-soft-moss/10 text-soft-moss",
    icon: "clock",
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={cn(
        "inline-flex min-h-7 items-center gap-1.5 rounded-md px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        config.className,
        className,
      )}
    >
      {config.icon === "check" ? (
        <Check aria-hidden="true" className="size-3.5" />
      ) : config.icon === "flag" ? (
        <AlertTriangle aria-hidden="true" className="size-3.5" />
      ) : config.icon === "sample" ? (
        <FlaskConical aria-hidden="true" className="size-3.5" />
      ) : config.icon === "clock" ? (
        <Clock aria-hidden="true" className="size-3.5" />
      ) : null}
      {config.label}
    </span>
  );
}
