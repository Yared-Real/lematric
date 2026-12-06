"use client";

import Logo from "@/components/custom/logo";
import { cn } from "@/lib/utils";
import { routes } from "@/lib/routes";
import {
  ArrowUpRight,
  FileText,
  Folder,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

const adminNavigation: {
  label: string;
  href: string;
  icon: LucideIcon;
}[] = [
  { label: "Users", href: routes.adminUsers, icon: Users },
  { label: "Programs", href: routes.adminPrograms, icon: Folder },
  {
    label: "Content review",
    href: routes.adminContentReview,
    icon: FileText,
  },
];

function AdminNavigationList({ activePathname }: { activePathname: string | null }) {
  return (
    <nav
      aria-label="Admin workspace"
      className="flex gap-2 overflow-x-auto md:flex-col"
    >
      {adminNavigation.map(({ href, icon: Icon, label }) => {
        const isActive =
          activePathname !== null &&
          (activePathname === href || activePathname.startsWith(`${href}/`));

        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "inline-flex min-h-12 shrink-0 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soft-moss md:w-full",
              isActive
                ? "bg-soft-moss text-white"
                : "text-exam-ink hover:bg-study-paper/80",
            )}
          >
            <Icon aria-hidden="true" className="size-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function AdminNavigation() {
  const pathname = usePathname();
  return <AdminNavigationList activePathname={pathname} />;
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-study-paper text-exam-ink">
      <header className="flex min-h-[4.625rem] items-center justify-between gap-4 bg-exam-ink px-5 py-3 text-study-paper md:px-7">
        <div className="flex min-w-0 items-center gap-4 md:gap-5">
          <Link href={routes.adminUsers} aria-label="Lematric admin workspace">
            <Logo text size="lg" className="w-32 md:w-36" />
          </Link>
          <span className="hidden border-l border-study-paper/25 pl-4 text-sm font-semibold text-study-paper/90 sm:block">
            Admin workspace
          </span>
        </div>
        <Link
          href={routes.dashboard}
          className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold transition-colors hover:text-step-lime focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-step-lime"
        >
          <span className="hidden sm:inline">Back to student view</span>
          <span className="sm:hidden">Student view</span>
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
      </header>

      <div className="flex flex-1 flex-col md:flex-row">
        <aside className="shrink-0 border-b border-divider bg-quiet-mist px-4 py-5 md:w-58 md:border-b-0 md:border-r md:px-4 md:py-7">
          <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wide text-soft-moss">
            Workspace
          </p>
          <Suspense fallback={<AdminNavigationList activePathname={null} />}>
            <AdminNavigation />
          </Suspense>
        </aside>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
