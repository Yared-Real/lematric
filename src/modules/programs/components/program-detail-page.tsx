"use client";

import Dropdown from "@/components/custom/dropdown";
import { StatusBadge } from "@/components/custom/status-badge";
import Button from "@/components/custom/custom-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { ContentStatus } from "@/config";
import { routes } from "@/lib/routes";
import { useConfirmationModal } from "@/store/confirmation-modal";
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Eye,
  FileEdit,
  Plus,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useProgram, useProgramMutations } from "../hooks";
import {
  slugifyTitle,
  updateProgramSchema,
  type AdminProgramLessonSummary,
  type AdminProgramModuleDetail,
} from "../schema";
import { LessonFormDialog } from "./lesson-form-dialog";
import { ModuleFormDialog } from "./module-form-dialog";

type ProgramDetailPageProps = {
  programId: string;
};

const programStatusOptions = [
  { label: "Draft", value: "draft" },
  { label: "Published", value: "published" },
];

type ProgramMetadataFormProps = {
  program: {
    id: string;
    title: string;
    slug: string;
    description: string | null;
    status: ContentStatus;
    isSample: boolean;
    order: number;
  };
};

function ProgramMetadataForm({ program }: ProgramMetadataFormProps) {
  const { updateProgram } = useProgramMutations(program.id);

  const [title, setTitle] = useState(program.title);
  const [slug, setSlug] = useState(program.slug);
  const [description, setDescription] = useState(program.description ?? "");
  const [status, setStatus] = useState<ContentStatus>(program.status);
  const [isSample, setIsSample] = useState(program.isSample);
  const [order, setOrder] = useState(String(program.order));
  const [formError, setFormError] = useState<string | null>(null);

  const isDirty =
    title !== program.title ||
    slug !== program.slug ||
    description !== (program.description ?? "") ||
    status !== program.status ||
    isSample !== program.isSample ||
    Number(order) !== program.order;

  const handleSaveProgram = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const parsed = updateProgramSchema.safeParse({
      id: program.id,
      title,
      slug,
      description: description || null,
      status,
      isSample,
      order: Number(order),
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Check your input.");
      return;
    }

    try {
      await updateProgram.mutateAsync(parsed.data);
    } catch (error) {
      if (error instanceof Error) setFormError(error.message);
    }
  };

  return (
    <form
      onSubmit={handleSaveProgram}
      className="mb-8 rounded-xl border border-divider bg-study-paper p-5 md:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-divider pb-4">
        <div>
          <h2 className="font-heading text-xl font-bold">Program details</h2>
          <p className="text-sm text-muted-text">
            Published programs are visible to students (unless marked as
            sample).
          </p>
        </div>
        <Button
          type="submit"
          disabled={!isDirty}
          isPending={updateProgram.isPending}
          className="h-11 px-5 font-semibold"
        >
          {updateProgram.isPending ? "Saving…" : "Save program"}
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="edit-program-title">Title</Label>
          <Input
            id="edit-program-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="h-11 border-divider bg-study-paper"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="edit-program-slug">Slug</Label>
          <Input
            id="edit-program-slug"
            value={slug}
            onChange={(event) => setSlug(slugifyTitle(event.target.value))}
            className="h-11 border-divider bg-study-paper font-mono text-sm"
            required
          />
        </div>

        <div className="space-y-1.5 md:col-span-2">
          <Label htmlFor="edit-program-description">Description</Label>
          <Textarea
            id="edit-program-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={2}
            placeholder="Short description shown on the student dashboard..."
            className="border-divider bg-study-paper"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Dropdown
            label="Publication status"
            options={programStatusOptions}
            value={status}
            onChange={(value) => setStatus(value as ContentStatus)}
            className="h-11"
          />

          <div className="space-y-1.5">
            <Label htmlFor="edit-program-order">Display order</Label>
            <Input
              id="edit-program-order"
              type="number"
              min={0}
              value={order}
              onChange={(event) => setOrder(event.target.value)}
              className="h-11 border-divider bg-study-paper"
            />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-divider bg-quiet-mist/50 px-4 py-3">
          <div>
            <Label
              htmlFor="edit-program-sample"
              className="font-semibold text-exam-ink"
            >
              Dev / staging sample flag
            </Label>
            <p className="text-xs text-muted-text">
              Marks this program as internal mock/staging content.
            </p>
          </div>
          <Switch
            id="edit-program-sample"
            checked={isSample}
            onCheckedChange={setIsSample}
          />
        </div>
      </div>

      {formError ? (
        <p className="mt-3 text-sm text-destructive" role="alert">
          {formError}
        </p>
      ) : null}
    </form>
  );
}

export function ProgramDetailPage({ programId }: ProgramDetailPageProps) {
  const router = useRouter();
  const openConfirm = useConfirmationModal((state) => state.open);
  const { program, isLoading, isError, refetch } = useProgram(programId);
  const {
    deleteProgram,
    setModuleStatus,
    deleteModule,
    reorderLesson,
    deleteLesson,
  } = useProgramMutations(programId);

  const [moduleDialogOpen, setModuleDialogOpen] = useState(false);
  const [editingModule, setEditingModule] =
    useState<AdminProgramModuleDetail | null>(null);

  const [lessonDialogOpen, setLessonDialogOpen] = useState(false);
  const [lessonTargetModuleId, setLessonTargetModuleId] = useState<
    string | null
  >(null);
  const [editingLesson, setEditingLesson] =
    useState<AdminProgramLessonSummary | null>(null);

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-7xl px-5 py-7 md:px-8 md:py-8">
        <div
          className="flex min-h-64 items-center justify-center rounded-xl border border-divider bg-study-paper text-sm text-muted-text"
          role="status"
        >
          Loading program details…
        </div>
      </div>
    );
  }

  if (isError || !program) {
    return (
      <div className="mx-auto w-full max-w-7xl px-5 py-7 md:px-8 md:py-8">
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-divider bg-study-paper p-6 text-center">
          <p className="font-semibold">Program could not be loaded.</p>
          <p className="text-sm text-muted-text">
            It may have been removed or your session expired.
          </p>
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href={routes.adminPrograms}>Back to programs</Link>
            </Button>
            <Button type="button" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const handleDeleteProgram = () => {
    openConfirm({
      title: `Delete "${program.title}"?`,
      description:
        "This permanently deletes the program along with all its modules, lessons, stimulus groups, and questions.",
      confirmLabel: "Delete program",
      variant: "destructive",
      onConfirm: async () => {
        await deleteProgram.mutateAsync({ id: program.id });
        router.push(routes.adminPrograms);
      },
    });
  };

  const handleDeleteModule = (mod: AdminProgramModuleDetail) => {
    openConfirm({
      title: `Delete module "${mod.title}"?`,
      description:
        "This permanently deletes all lessons, stimulus groups, and questions inside this module.",
      confirmLabel: "Delete module",
      variant: "destructive",
      onConfirm: async () => {
        await deleteModule.mutateAsync({ id: mod.id });
      },
    });
  };

  const handleDeleteLesson = (lesson: AdminProgramLessonSummary) => {
    openConfirm({
      title: `Delete lesson "${lesson.title}"?`,
      description:
        "Questions in this lesson will remain in the module as unassigned so no question content is lost.",
      confirmLabel: "Delete lesson",
      variant: "destructive",
      onConfirm: async () => {
        await deleteLesson.mutateAsync({ id: lesson.id });
      },
    });
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-7 md:px-8 md:py-8">
      <div className="mb-4">
        <Button
          variant="ghost"
          size="sm"
          asChild
          className="-ml-2 gap-1.5 text-muted-text hover:text-exam-ink"
        >
          <Link href={routes.adminPrograms}>
            <ArrowLeft aria-hidden="true" className="size-4" />
            All programs
          </Link>
        </Button>
      </div>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-soft-moss">
            Lematric V1&nbsp; / &nbsp;Programs&nbsp; / &nbsp;{program.slug}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl leading-tight md:text-4xl">
              {program.title}
            </h1>
            <StatusBadge
              status={program.isSample ? "sample" : program.status}
            />
          </div>
          <p className="mt-1 text-base text-muted-text">
            Configure program metadata, paper-year modules, lessons, and
            publication readiness.
          </p>
        </div>

        <Button
          type="button"
          variant="destructive"
          onClick={handleDeleteProgram}
          className="gap-1.5"
        >
          <Trash2 aria-hidden="true" className="size-4" />
          Delete program
        </Button>
      </div>

      <ProgramMetadataForm
        key={`${program.id}-${program.title}-${program.slug}-${program.status}-${program.isSample}-${program.order}-${program.description ?? ""}`}
        program={program}
      />

      {/* Modules & lessons */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-2xl font-bold">
            Modules &amp; lessons
          </h2>
          <p className="text-sm text-muted-text">
            Modules unlock sequentially for students (oldest year first). Admins
            can preview any module without locks.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => {
            setEditingModule(null);
            setModuleDialogOpen(true);
          }}
          className="h-11 gap-2 px-4 font-semibold"
        >
          <Plus aria-hidden="true" className="size-4" />
          Add module
        </Button>
      </div>

      {program.modules.length === 0 ? (
        <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-xl border border-divider bg-study-paper p-8 text-center">
          <BookOpen aria-hidden="true" className="size-7 text-soft-moss" />
          <div>
            <p className="font-semibold">No modules yet</p>
            <p className="mt-1 text-sm text-muted-text">
              Add a module for each past paper year (2015–2018).
            </p>
          </div>
          <Button
            type="button"
            onClick={() => {
              setEditingModule(null);
              setModuleDialogOpen(true);
            }}
            className="gap-1.5 font-semibold"
          >
            <Plus aria-hidden="true" className="size-4" />
            Add module
          </Button>
        </div>
      ) : (
        <div className="space-y-5">
          {program.modules.map((mod) => {
            const canPublish =
              mod.status === "draft" &&
              mod.questionCount > 0 &&
              mod.needsReviewCount === 0;

            return (
              <section
                key={mod.id}
                className="overflow-hidden rounded-xl border border-divider bg-study-paper"
              >
                {/* Module header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-divider bg-quiet-mist/60 px-5 py-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="rounded bg-exam-ink px-2 py-0.5 font-heading text-xs font-bold text-step-lime">
                        {mod.year}
                      </span>
                      <h3 className="font-heading text-lg font-bold text-exam-ink">
                        {mod.title}
                      </h3>
                      <StatusBadge status={mod.status} />
                    </div>
                    <p className="text-xs text-muted-text">
                      {mod.lessons.length}{" "}
                      {mod.lessons.length === 1 ? "lesson" : "lessons"} ·{" "}
                      {mod.questionCount}{" "}
                      {mod.questionCount === 1 ? "question" : "questions"} ·{" "}
                      {mod.groupCount}{" "}
                      {mod.groupCount === 1 ? "shared group" : "shared groups"}
                      {mod.needsReviewCount > 0 ? (
                        <span className="ml-2 inline-flex items-center gap-1 font-semibold text-amber-900">
                          <AlertTriangle
                            aria-hidden="true"
                            className="size-3.5"
                          />
                          {mod.needsReviewCount} flagged for review
                        </span>
                      ) : null}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      asChild
                      className="gap-1.5 bg-study-paper"
                    >
                      <Link href={routes.adminModulePreview(mod.id)}>
                        <Eye aria-hidden="true" className="size-3.5" />
                        Preview module
                      </Link>
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      asChild
                      className="gap-1.5 bg-study-paper"
                    >
                      <Link
                        href={`${routes.adminContentReview}?programId=${program.id}&moduleId=${mod.id}`}
                      >
                        <FileEdit aria-hidden="true" className="size-3.5" />
                        Review questions
                      </Link>
                    </Button>

                    {mod.status === "draft" ? (
                      <Button
                        type="button"
                        size="sm"
                        disabled={!canPublish}
                        isPending={setModuleStatus.isPending}
                        onClick={() =>
                          setModuleStatus.mutate({
                            id: mod.id,
                            status: "published",
                          })
                        }
                        className="gap-1.5 font-semibold"
                        title={
                          mod.questionCount === 0
                            ? "Add at least one question before publishing."
                            : mod.needsReviewCount > 0
                              ? "Clear all review flags before publishing."
                              : "Publish this module"
                        }
                      >
                        <CheckCircle2 aria-hidden="true" className="size-3.5" />
                        Publish
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        isPending={setModuleStatus.isPending}
                        onClick={() =>
                          setModuleStatus.mutate({
                            id: mod.id,
                            status: "draft",
                          })
                        }
                        className="bg-study-paper"
                      >
                        Move to draft
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditingModule(mod);
                        setModuleDialogOpen(true);
                      }}
                    >
                      Edit
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Delete module ${mod.title}`}
                      onClick={() => handleDeleteModule(mod)}
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                    </Button>
                  </div>
                </div>

                {/* Lessons inside module */}
                <div className="p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-soft-moss">
                      Lessons sequence
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        asChild
                        className="gap-1.5"
                      >
                        <Link href={routes.adminQuestionNew(mod.id)}>
                          <Plus aria-hidden="true" className="size-3.5" />
                          Add question
                        </Link>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setLessonTargetModuleId(mod.id);
                          setEditingLesson(null);
                          setLessonDialogOpen(true);
                        }}
                        className="gap-1.5"
                      >
                        <Plus aria-hidden="true" className="size-3.5" />
                        Add lesson
                      </Button>
                    </div>
                  </div>

                  {mod.lessons.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-divider px-4 py-5 text-center text-sm text-muted-text">
                      No lessons in this module yet. Add lessons to organize
                      questions by topic and finish with a quiz.
                    </p>
                  ) : (
                    <div className="divide-y divide-divider rounded-lg border border-divider">
                      {mod.lessons.map((lesson, lessonIndex) => (
                        <div
                          key={lesson.id}
                          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 hover:bg-quiet-mist/30"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-quiet-mist font-heading text-xs font-bold text-soft-moss">
                              {lessonIndex + 1}
                            </span>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-semibold text-exam-ink">
                                  {lesson.title}
                                </span>
                                <StatusBadge status={lesson.type} />
                              </div>
                              <p className="text-xs text-muted-text">
                                Topic: {lesson.topic} · {lesson.questionCount}{" "}
                                {lesson.questionCount === 1
                                  ? "question"
                                  : "questions"}
                                {lesson.needsReviewCount > 0 ? (
                                  <span className="ml-2 font-semibold text-amber-900">
                                    ({lesson.needsReviewCount} flagged)
                                  </span>
                                ) : null}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Move ${lesson.title} up`}
                              disabled={
                                lessonIndex === 0 || reorderLesson.isPending
                              }
                              onClick={() =>
                                reorderLesson.mutate({
                                  moduleId: mod.id,
                                  lessonId: lesson.id,
                                  direction: "up",
                                })
                              }
                            >
                              <ArrowUp aria-hidden="true" className="size-3.5" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Move ${lesson.title} down`}
                              disabled={
                                lessonIndex === mod.lessons.length - 1 ||
                                reorderLesson.isPending
                              }
                              onClick={() =>
                                reorderLesson.mutate({
                                  moduleId: mod.id,
                                  lessonId: lesson.id,
                                  direction: "down",
                                })
                              }
                            >
                              <ArrowDown
                                aria-hidden="true"
                                className="size-3.5"
                              />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              asChild
                              className="text-xs"
                            >
                              <Link
                                href={routes.adminQuestionNew(mod.id, lesson.id)}
                              >
                                + Question
                              </Link>
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setLessonTargetModuleId(mod.id);
                                setEditingLesson(lesson);
                                setLessonDialogOpen(true);
                              }}
                            >
                              Edit
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Delete lesson ${lesson.title}`}
                              onClick={() => handleDeleteLesson(lesson)}
                              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            >
                              <Trash2 aria-hidden="true" className="size-3.5" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      <ModuleFormDialog
        programId={program.id}
        module={editingModule}
        open={moduleDialogOpen}
        onOpenChange={setModuleDialogOpen}
      />

      <LessonFormDialog
        programId={program.id}
        moduleId={lessonTargetModuleId}
        lesson={editingLesson}
        open={lessonDialogOpen}
        onOpenChange={setLessonDialogOpen}
      />
    </div>
  );
}
