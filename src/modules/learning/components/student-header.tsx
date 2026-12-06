import Logo from "@/components/custom/logo";
import { Button } from "@/components/ui/button";
import { UserButton } from "@/modules/auth/components/user-button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

type StudentHeaderProps = {
  backHref?: string;
  backLabel?: string;
  title?: string;
  rightLabel?: string;
};

export function StudentHeader({
  backHref,
  backLabel = "My programs",
  title,
  rightLabel,
}: StudentHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-divider bg-study-paper/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[60px] w-full max-w-5xl items-center justify-between px-5">
        {backHref ? (
          <Button
            variant="ghost"
            asChild
            className="-ml-2 h-10 gap-2 px-2 text-left text-base font-semibold text-exam-ink"
          >
            <Link href={backHref}>
              <ArrowLeft aria-hidden="true" className="size-4" />
              <span>{title ?? backLabel}</span>
            </Link>
          </Button>
        ) : (
          <Link href="/dashboard" aria-label="Lematric dashboard">
            <Logo text black size="md" className="w-32" />
          </Link>
        )}
        {rightLabel ? (
          <span className="text-xs font-semibold uppercase tracking-wide text-soft-moss">
            {rightLabel}
          </span>
        ) : (
          <div className="flex items-center gap-2 text-sm font-semibold text-soft-moss">
            <span className="hidden sm:inline">Account</span>
            <UserButton />
          </div>
        )}
      </div>
    </header>
  );
}
