import Button from "@/components/custom/custom-button";
import { StatusBadge } from "@/components/custom/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { routes } from "@/lib/routes";
import Link from "next/link";
import {
  formatPaperYears,
  type AdminProgramSummary,
} from "../schema";

type ProgramsTableProps = {
  programs: AdminProgramSummary[];
};

export function ProgramsTable({ programs }: ProgramsTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-divider bg-study-paper">
      <Table className="min-w-[40rem]">
        <caption className="sr-only">Lematric programs and paper years</caption>
        <TableHeader>
          <TableRow className="bg-quiet-mist/70 hover:bg-quiet-mist/70">
            <TableHead className="w-[42%] px-5 py-3.5 text-xs font-semibold text-muted-text">
              Program
            </TableHead>
            <TableHead className="w-[22%] px-4 py-3.5 text-xs font-semibold text-muted-text">
              Paper years
            </TableHead>
            <TableHead className="w-[20%] px-4 py-3.5 text-xs font-semibold text-muted-text">
              Status
            </TableHead>
            <TableHead className="px-4 py-3.5 text-xs font-semibold text-muted-text">
              Action
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {programs.map((program) => {
            const paperYears = formatPaperYears({
              isSample: program.isSample,
              moduleCount: program.moduleCount,
              minYear: program.minYear,
              maxYear: program.maxYear,
            });

            return (
              <TableRow key={program.id} className="hover:bg-quiet-mist/35">
                <TableCell className="whitespace-normal px-5 py-4">
                  <div className="font-semibold text-exam-ink">
                    {program.title}
                  </div>
                  {program.needsReviewCount > 0 ? (
                    <p className="mt-0.5 text-xs text-muted-text">
                      {program.needsReviewCount} question
                      {program.needsReviewCount === 1 ? "" : "s"} flagged for
                      review
                    </p>
                  ) : null}
                </TableCell>
                <TableCell className="px-4 py-4 text-exam-ink">
                  {paperYears}
                </TableCell>
                <TableCell className="px-4 py-4">
                  <StatusBadge
                    status={program.isSample ? "sample" : program.status}
                  />
                </TableCell>
                <TableCell className="px-4 py-4">
                  <Button
                    variant="ghost"
                    asChild
                    className="h-auto px-0 py-1 font-normal text-foreground hover:bg-transparent hover:underline"
                  >
                    <Link href={routes.adminProgramDetail(program.id)}>
                      Manage
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
