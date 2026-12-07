"use client";

import Dropdown from "@/components/custom/dropdown";
import { RichContent } from "@/components/custom/rich-content";
import { StatusBadge } from "@/components/custom/status-badge";
import { VideoEmbed } from "@/components/custom/video-embed";
import Button from "@/components/custom/custom-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Lesson, Question, QuestionGroup, QuestionOption, QuestionStatus } from "@/config";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useConfirmationModal } from "@/store/confirmation-modal";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, type FormEvent } from "react";
import { useContentReviewMutations } from "../hooks";
import {
  countWords,
  createQuestionSchema,
  formatOptionLetter,
  questionDifficultyOptions,
  stripMarkdownPreview,
  updateQuestionSchema,
} from "../schema";

type EditorModuleInfo = {
  id: string;
  programId: string;
  year: number;
  title: string;
  status: string;
  programTitle: string;
};

type QuestionEditorFormProps = {
  mode: "edit" | "create";
  moduleInfo: EditorModuleInfo;
  lessons: Lesson[];
  groups: QuestionGroup[];
  initialQuestion?: Question;
  initialLessonId?: string | null;
  defaultOrder?: number;
  defaultSourceNumber?: number;
  navigation?: {
    currentIndex: number;
    totalCount: number;
    prevQuestionId: string | null;
    nextQuestionId: string | null;
  };
};

const statusSelectOptions = [
  { label: "Draft", value: "draft" },
  { label: "Needs review", value: "needs_review" },
  { label: "Published", value: "published" },
];

const DEFAULT_OPTIONS: QuestionOption[] = [
  { id: "a", text_md: "" },
  { id: "b", text_md: "" },
  { id: "c", text_md: "" },
  { id: "d", text_md: "" },
];

export function QuestionEditorForm({
  mode,
  moduleInfo,
  lessons,
  groups,
  initialQuestion,
  initialLessonId = null,
  defaultOrder = 1,
  defaultSourceNumber = 1,
  navigation,
}: QuestionEditorFormProps) {
  const router = useRouter();
  const openConfirm = useConfirmationModal((state) => state.open);
  const {
    createQuestion,
    updateQuestion,
    clearReviewFlag,
    deleteQuestion,
    createGroup,
  } = useContentReviewMutations(initialQuestion?.id);

  const [sourceLabel, setSourceLabel] = useState(
    initialQuestion?.sourceLabel ?? `From ${moduleInfo.year} UEE`,
  );
  const [sourceNumber, setSourceNumber] = useState(
    String(initialQuestion?.sourceNumber ?? defaultSourceNumber),
  );
  const [topic, setTopic] = useState(initialQuestion?.topic ?? "");
  const [difficulty, setDifficulty] = useState(
    initialQuestion?.difficulty ?? "foundational",
  );
  const [lessonId, setLessonId] = useState<string>(
    initialQuestion?.lessonId ?? initialLessonId ?? "unassigned",
  );
  const [order, setOrder] = useState(
    String(initialQuestion?.order ?? defaultOrder),
  );
  const [groupId, setGroupId] = useState<string>(
    initialQuestion?.groupId ?? "none",
  );
  const [groupStimulusMd, setGroupStimulusMd] = useState<string>(() => {
    if (!initialQuestion?.groupId) return "";
    return (
      groups.find((g) => g.id === initialQuestion.groupId)?.stimulusMd ?? ""
    );
  });
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [newStimulusMd, setNewStimulusMd] = useState(
    ":::passage{numbered}\nFirst paragraph...\n\nSecond paragraph...\n:::",
  );

  const [bodyMd, setBodyMd] = useState(initialQuestion?.bodyMd ?? "");
  const [options, setOptions] = useState<QuestionOption[]>(
    initialQuestion?.options?.length
      ? initialQuestion.options
      : DEFAULT_OPTIONS,
  );
  const [correctOptionId, setCorrectOptionId] = useState(
    initialQuestion?.correctOptionId ??
      initialQuestion?.options?.[0]?.id ??
      "a",
  );
  const [explanationMd, setExplanationMd] = useState(
    initialQuestion?.explanationMd ?? "",
  );
  const [videoUrl, setVideoUrl] = useState(initialQuestion?.videoUrl ?? "");
  const [status, setStatus] = useState<QuestionStatus>(
    initialQuestion?.status ?? "draft",
  );

  const [formError, setFormError] = useState<string | null>(null);
  const [previewSelectedId, setPreviewSelectedId] = useState<string | null>(
    null,
  );
  const [previewStimulusOpen, setPreviewStimulusOpen] = useState(true);

  const bodyTextareaRef = useRef<HTMLTextAreaElement>(null);
  const explanationTextareaRef = useRef<HTMLTextAreaElement>(null);

  const resolvedLessonId = lessonId === "unassigned" ? null : lessonId;
  const resolvedGroupId = groupId === "none" ? null : groupId;

  const lessonOptions = useMemo(
    () => [
      { label: "Unassigned lesson", value: "unassigned" },
      ...lessons.map((lesson, idx) => ({
        label: `${idx + 1}. ${lesson.title} (${lesson.type})`,
        value: lesson.id,
      })),
    ],
    [lessons],
  );

  const groupOptions = useMemo(
    () => [
      { label: "None (standalone question)", value: "none" },
      ...groups.map((group, idx) => ({
        label: `Group ${idx + 1} · ${stripMarkdownPreview(group.stimulusMd, 38)}`,
        value: group.id,
      })),
    ],
    [groups],
  );

  const difficultySelectOptions = useMemo(() => {
    const known = new Set<string>(
      questionDifficultyOptions.map((item) => item.value),
    );
    if (difficulty && !known.has(difficulty)) {
      return [
        ...questionDifficultyOptions,
        { label: difficulty, value: difficulty },
      ];
    }
    return [...questionDifficultyOptions];
  }, [difficulty]);

  const explanationWordCount = useMemo(
    () => countWords(explanationMd),
    [explanationMd],
  );

  const activeCorrectOptionIndex = options.findIndex(
    (opt) => opt.id === correctOptionId,
  );
  const activeCorrectOption =
    activeCorrectOptionIndex >= 0 ? options[activeCorrectOptionIndex] : null;
  const previewChoiceToHighlight = previewSelectedId ?? correctOptionId;
  const previewIsCorrect =
    previewSelectedId === null || previewSelectedId === correctOptionId;

  const insertSnippet = (
    target: "body" | "explanation",
    snippet: string,
    wrapSelection?: [string, string],
  ) => {
    const ref =
      target === "body" ? bodyTextareaRef.current : explanationTextareaRef.current;
    const currentValue = target === "body" ? bodyMd : explanationMd;
    const setter = target === "body" ? setBodyMd : setExplanationMd;

    if (!ref) {
      setter(currentValue ? `${currentValue}\n${snippet}` : snippet);
      return;
    }

    const start = ref.selectionStart ?? currentValue.length;
    const end = ref.selectionEnd ?? currentValue.length;
    const selected = currentValue.slice(start, end);

    const insertion = wrapSelection
      ? `${wrapSelection[0]}${selected || snippet}${wrapSelection[1]}`
      : snippet;

    const nextValue =
      currentValue.slice(0, start) + insertion + currentValue.slice(end);
    setter(nextValue);

    requestAnimationFrame(() => {
      ref.focus();
      const cursorPos = start + insertion.length;
      ref.setSelectionRange(cursorPos, cursorPos);
    });
  };

  const handleInsertExplanationTemplate = () => {
    const letter =
      activeCorrectOptionIndex >= 0
        ? formatOptionLetter(activeCorrectOptionIndex)
        : "A";
    const choiceText = activeCorrectOption?.text_md || "correct choice";
    const template = `**Answer:** ${letter}. ${choiceText}

**Step by step**

Start by identifying what the question is testing.

Next, connect the clues in the question to the correct rule or relationship.

**Concept**

Explain the underlying rule, formula, or definition in plain language with a brief example.

**Why the other choices are wrong**

${options
  .map((opt, idx) =>
    opt.id !== correctOptionId
      ? `- **${formatOptionLetter(idx)}. ${opt.text_md || "..."}** is incorrect because ...`
      : null,
  )
  .filter(Boolean)
  .join("\n")}`;

    setExplanationMd((prev) =>
      prev.trim() ? `${prev.trim()}\n\n${template}` : template,
    );
  };

  const handleOptionChange = (index: number, value: string) => {
    setOptions((prev) =>
      prev.map((opt, idx) => (idx === index ? { ...opt, text_md: value } : opt)),
    );
  };

  const handleAddOption = () => {
    if (options.length >= 6) return;
    const nextLetter = formatOptionLetter(options.length).toLowerCase();
    const existingIds = new Set(options.map((o) => o.id));
    let candidateId = nextLetter;
    let counter = options.length + 1;
    while (existingIds.has(candidateId)) {
      candidateId = `opt_${counter}`;
      counter += 1;
    }
    setOptions((prev) => [...prev, { id: candidateId, text_md: "" }]);
  };

  const handleRemoveOption = (index: number) => {
    if (options.length <= 2) return;
    const removed = options[index];
    const remaining = options.filter((_, idx) => idx !== index);
    setOptions(remaining);
    if (removed && removed.id === correctOptionId && remaining[0]) {
      setCorrectOptionId(remaining[0].id);
    }
    if (removed && removed.id === previewSelectedId) {
      setPreviewSelectedId(null);
    }
  };

  const handleCreateGroup = async () => {
    if (!newStimulusMd.trim()) {
      setFormError("Enter shared stimulus markdown before creating the group.");
      return;
    }
    setFormError(null);
    const created = await createGroup.mutateAsync({
      moduleId: moduleInfo.id,
      lessonId: resolvedLessonId,
      stimulusMd: newStimulusMd.trim(),
    });
    setGroupId(created.id);
    setGroupStimulusMd(created.stimulusMd);
    setIsCreatingGroup(false);
  };

  const handleClearFlag = async () => {
    if (mode === "edit" && initialQuestion) {
      const updated = await clearReviewFlag.mutateAsync({
        id: initialQuestion.id,
      });
      setStatus(updated.status);
    } else {
      setStatus("draft");
    }
  };

  const handleDelete = () => {
    if (!initialQuestion) return;
    openConfirm({
      title: "Delete this question?",
      description:
        "This permanently removes the question and any student answer history tied to it.",
      confirmLabel: "Delete question",
      variant: "destructive",
      onConfirm: async () => {
        await deleteQuestion.mutateAsync({ id: initialQuestion.id });
        router.push(
          `${routes.adminContentReview}?programId=${moduleInfo.programId}&moduleId=${moduleInfo.id}`,
        );
      },
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const payload = {
      moduleId: moduleInfo.id,
      lessonId: resolvedLessonId,
      groupId: resolvedGroupId,
      sourceLabel,
      sourceNumber: Number(sourceNumber),
      topic,
      difficulty,
      bodyMd,
      options,
      correctOptionId,
      explanationMd,
      videoUrl: videoUrl.trim() || null,
      status,
      order: Number(order),
      ...(resolvedGroupId ? { groupStimulusMd } : {}),
    };

    if (mode === "edit" && initialQuestion) {
      const parsed = updateQuestionSchema.safeParse({
        id: initialQuestion.id,
        ...payload,
      });

      if (!parsed.success) {
        setFormError(parsed.error.issues[0]?.message ?? "Check your input.");
        return;
      }

      try {
        await updateQuestion.mutateAsync(parsed.data);
      } catch (error) {
        if (error instanceof Error) setFormError(error.message);
      }
    } else {
      const parsed = createQuestionSchema.safeParse(payload);

      if (!parsed.success) {
        setFormError(parsed.error.issues[0]?.message ?? "Check your input.");
        return;
      }

      try {
        const created = await createQuestion.mutateAsync(parsed.data);
        router.replace(routes.adminQuestionEdit(created.id));
      } catch (error) {
        if (error instanceof Error) setFormError(error.message);
      }
    }
  };

  const isSaving = createQuestion.isPending || updateQuestion.isPending;

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-7xl px-5 py-7 md:px-8 md:py-8"
    >
      {/* Back navigation */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          asChild
          className="-ml-2 gap-1.5 text-muted-text hover:text-exam-ink"
        >
          <Link
            href={`${routes.adminContentReview}?programId=${moduleInfo.programId}&moduleId=${moduleInfo.id}`}
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to content review
          </Link>
        </Button>

        {navigation ? (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-text">
              Question {navigation.currentIndex} of {navigation.totalCount}
            </span>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              disabled={!navigation.prevQuestionId}
              asChild={Boolean(navigation.prevQuestionId)}
              aria-label="Previous question"
            >
              {navigation.prevQuestionId ? (
                <Link href={routes.adminQuestionEdit(navigation.prevQuestionId)}>
                  <ChevronLeft aria-hidden="true" className="size-4" />
                </Link>
              ) : (
                <span>
                  <ChevronLeft aria-hidden="true" className="size-4" />
                </span>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              disabled={!navigation.nextQuestionId}
              asChild={Boolean(navigation.nextQuestionId)}
              aria-label="Next question"
            >
              {navigation.nextQuestionId ? (
                <Link href={routes.adminQuestionEdit(navigation.nextQuestionId)}>
                  <ChevronRight aria-hidden="true" className="size-4" />
                </Link>
              ) : (
                <span>
                  <ChevronRight aria-hidden="true" className="size-4" />
                </span>
              )}
            </Button>
          </div>
        ) : null}
      </div>

      {/* Header */}
      <div className="mb-5">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-soft-moss">
          Lematric V1&nbsp; / &nbsp;Content review
        </p>
        <h1 className="text-4xl leading-tight md:text-5xl">
          {mode === "edit" ? "Edit question" : "New question"}
        </h1>
        <p className="mt-1 text-base text-muted-text md:text-lg">
          Review the source, check the answer and preview the student
          experience.
        </p>
      </div>

      {/* Top status & action bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <StatusBadge status={status} className="min-h-10 px-3 text-sm" />

          {status === "needs_review" ? (
            <Button
              type="button"
              variant="outline"
              isPending={clearReviewFlag.isPending}
              onClick={handleClearFlag}
              className="h-11 rounded-lg border-divider bg-study-paper px-4 text-sm font-semibold"
            >
              {clearReviewFlag.isPending ? "Clearing…" : "Clear review flag"}
            </Button>
          ) : null}

          <Button
            type="submit"
            isPending={isSaving}
            className="h-11 rounded-lg px-5 text-sm font-semibold"
          >
            {isSaving
              ? "Saving…"
              : mode === "edit"
                ? "Save changes"
                : "Create question"}
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="w-40">
            <Dropdown
              options={statusSelectOptions}
              value={status}
              onChange={(value) => setStatus(value as QuestionStatus)}
              ariaLabel="Question status"
              className="h-11"
            />
          </div>

          {mode === "edit" ? (
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              className="h-11 gap-1.5 px-3.5"
            >
              <Trash2 aria-hidden="true" className="size-4" />
              Delete
            </Button>
          ) : null}
        </div>
      </div>

      {formError ? (
        <div
          className="mb-5 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm font-medium text-destructive"
          role="alert"
        >
          {formError}
        </div>
      ) : null}

      {/* Two-column Editor + Live Student Preview */}
      <div className="grid items-start gap-6 lg:grid-cols-[1.08fr_0.92fr]">
        {/* Left: Question content editor */}
        <section className="space-y-5 rounded-2xl border border-divider bg-study-paper p-5 md:p-6">
          <div>
            <h2 className="font-heading text-2xl font-bold text-exam-ink">
              Question content
            </h2>
            <p className="mt-0.5 text-xs text-muted-text">
              {moduleInfo.programTitle} · {moduleInfo.title} ({moduleInfo.year})
            </p>
          </div>

          {/* Source label & reference */}
          <div className="space-y-1.5">
            <Label className="text-sm font-semibold text-exam-ink">
              Source label and reference
            </Label>
            <div className="grid gap-2.5 sm:grid-cols-[1fr_7.5rem]">
              <Input
                value={sourceLabel}
                onChange={(event) => setSourceLabel(event.target.value)}
                placeholder="e.g. From 2017 UEE"
                aria-label="Source label"
                className="h-11 border-divider bg-study-paper"
                required
              />
              <Input
                type="number"
                min={1}
                value={sourceNumber}
                onChange={(event) => setSourceNumber(event.target.value)}
                placeholder="#"
                aria-label="Source question number"
                className="h-11 border-divider bg-study-paper"
                required
              />
            </div>
          </div>

          {/* Topic and difficulty */}
          <div className="space-y-1.5">
            <Label className="text-sm font-semibold text-exam-ink">
              Topic and difficulty
            </Label>
            <div className="grid gap-2.5 sm:grid-cols-[1fr_11rem]">
              <Input
                value={topic}
                onChange={(event) => setTopic(event.target.value)}
                placeholder="e.g. Grammar, Reading comprehension, Algebra"
                aria-label="Question topic"
                className="h-11 border-divider bg-study-paper"
                required
              />
              <Dropdown
                options={difficultySelectOptions}
                value={difficulty}
                onChange={setDifficulty}
                ariaLabel="Question difficulty"
                className="h-11"
              />
            </div>
          </div>

          {/* Lesson assignment & order */}
          <div className="grid gap-2.5 sm:grid-cols-[1fr_7.5rem]">
            <Dropdown
              label="Assigned lesson"
              options={lessonOptions}
              value={lessonId}
              onChange={setLessonId}
              className="h-11"
            />
            <div className="space-y-1.5">
              <Label htmlFor="question-order">Order</Label>
              <Input
                id="question-order"
                type="number"
                min={0}
                value={order}
                onChange={(event) => setOrder(event.target.value)}
                className="h-11 border-divider bg-study-paper"
              />
            </div>
          </div>

          {/* Shared stimulus group */}
          <div className="space-y-2.5 rounded-xl border border-divider bg-quiet-mist/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label className="text-sm font-semibold text-exam-ink">
                Shared stimulus (passage or table)
              </Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsCreatingGroup((prev) => !prev)}
                className="h-8 gap-1 bg-study-paper text-xs"
              >
                <Plus aria-hidden="true" className="size-3.5" />
                {isCreatingGroup ? "Cancel new group" : "New shared stimulus"}
              </Button>
            </div>

            {isCreatingGroup ? (
              <div className="space-y-2.5 rounded-lg border border-divider bg-study-paper p-3">
                <Label
                  htmlFor="new-group-stimulus"
                  className="text-xs font-semibold text-muted-text"
                >
                  New stimulus Markdown (use :::passage&#123;numbered&#125; or
                  GFM tables)
                </Label>
                <Textarea
                  id="new-group-stimulus"
                  rows={5}
                  value={newStimulusMd}
                  onChange={(event) => setNewStimulusMd(event.target.value)}
                  className="border-divider bg-study-paper font-mono text-sm"
                />
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    size="sm"
                    isPending={createGroup.isPending}
                    onClick={handleCreateGroup}
                    className="font-semibold"
                  >
                    {createGroup.isPending
                      ? "Creating…"
                      : "Attach new shared stimulus"}
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <Dropdown
                  options={groupOptions}
                  value={groupId}
                  onChange={(nextId) => {
                    setGroupId(nextId);
                    const found = groups.find((g) => g.id === nextId);
                    setGroupStimulusMd(found?.stimulusMd ?? "");
                  }}
                  ariaLabel="Shared stimulus group"
                  className="h-11 bg-study-paper"
                />

                {resolvedGroupId ? (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between gap-2">
                      <Label
                        htmlFor="edit-group-stimulus"
                        className="text-xs font-semibold text-muted-text"
                      >
                        Edit shared stimulus Markdown (updates all questions in
                        this group)
                      </Label>
                    </div>
                    <Textarea
                      id="edit-group-stimulus"
                      rows={5}
                      value={groupStimulusMd}
                      onChange={(event) =>
                        setGroupStimulusMd(event.target.value)
                      }
                      className="border-divider bg-study-paper font-mono text-sm"
                    />
                  </div>
                ) : null}
              </>
            )}
          </div>

          {/* Body */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label
                htmlFor="question-body"
                className="text-sm font-semibold text-exam-ink"
              >
                Body · Markdown + LaTeX
              </Label>
              <div className="flex flex-wrap gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => insertSnippet("body", "bold", ["**", "**"])}
                >
                  Bold
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => insertSnippet("body", "word", ["++", "++"])}
                >
                  ++Underline++
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => insertSnippet("body", " _____ ")}
                >
                  Blank
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => insertSnippet("body", "x^2", ["$", "$"])}
                >
                  $Math$
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() =>
                    insertSnippet("body", ":::analogy\nA : B :: C : ?\n:::")
                  }
                >
                  Analogy
                </Button>
              </div>
            </div>
            <Textarea
              ref={bodyTextareaRef}
              id="question-body"
              rows={4}
              value={bodyMd}
              onChange={(event) => setBodyMd(event.target.value)}
              placeholder="Write the question statement using Markdown, ++underlined++, _____ blanks, $LaTeX$, or :::analogy..."
              className="border-divider bg-study-paper text-sm leading-relaxed"
              required
            />
          </div>

          {/* Choices */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label className="text-sm font-semibold text-exam-ink">
                Choices · one correct answer
              </Label>
              {options.length < 6 ? (
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={handleAddOption}
                  className="gap-1"
                >
                  <Plus aria-hidden="true" className="size-3" />
                  Add choice
                </Button>
              ) : null}
            </div>

            <div className="space-y-2">
              {options.map((option, index) => {
                const letter = formatOptionLetter(index);
                const isCorrect = option.id === correctOptionId;

                return (
                  <div
                    key={option.id}
                    className={cn(
                      "flex items-center gap-2 rounded-xl border p-2 transition-colors",
                      isCorrect
                        ? "border-soft-moss bg-quiet-mist/60"
                        : "border-divider bg-study-paper",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setCorrectOptionId(option.id)}
                      aria-label={`Mark choice ${letter} as correct answer`}
                      aria-pressed={isCorrect}
                      className={cn(
                        "flex h-9 min-w-9 shrink-0 items-center justify-center gap-1 rounded-lg px-2 font-heading text-xs font-bold transition-colors",
                        isCorrect
                          ? "bg-soft-moss text-white"
                          : "bg-quiet-mist text-exam-ink hover:bg-soft-moss/20",
                      )}
                    >
                      {letter}
                      {isCorrect ? (
                        <Check aria-hidden="true" className="size-3.5" />
                      ) : null}
                    </button>

                    <Input
                      value={option.text_md}
                      onChange={(event) =>
                        handleOptionChange(index, event.target.value)
                      }
                      placeholder={`Choice ${letter} (Markdown or $LaTeX$)`}
                      aria-label={`Choice ${letter} text`}
                      className="h-9 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0"
                      required
                    />

                    {options.length > 2 ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        aria-label={`Remove choice ${letter}`}
                        onClick={() => handleRemoveOption(index)}
                        className="text-muted-text hover:text-destructive"
                      >
                        <X aria-hidden="true" className="size-3.5" />
                      </Button>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Explanation */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label
                htmlFor="question-explanation"
                className="text-sm font-semibold text-exam-ink"
              >
                Explanation · Markdown + LaTeX
              </Label>
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold",
                    explanationWordCount >= 100
                      ? "bg-quiet-mist text-soft-moss"
                      : "bg-amber-100/80 text-amber-950",
                  )}
                >
                  {explanationWordCount < 100 ? (
                    <AlertTriangle aria-hidden="true" className="size-3" />
                  ) : null}
                  {explanationWordCount} words
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={handleInsertExplanationTemplate}
                  className="gap-1"
                >
                  <Sparkles aria-hidden="true" className="size-3" />
                  Template
                </Button>
              </div>
            </div>
            <Textarea
              ref={explanationTextareaRef}
              id="question-explanation"
              rows={8}
              value={explanationMd}
              onChange={(event) => setExplanationMd(event.target.value)}
              placeholder="**Answer:** B. is&#10;&#10;**Step by step**&#10;..."
              className="border-divider bg-study-paper text-sm leading-relaxed"
            />
            <p className="text-xs text-muted-text">
              Aim for 120–250 words for English (paragraphs, not numbered lists)
              and full numbered working in LaTeX for maths.
            </p>
          </div>

          {/* Video URL */}
          <div className="space-y-1.5">
            <Label
              htmlFor="question-video-url"
              className="text-sm font-semibold text-exam-ink"
            >
              Video URL · optional
            </Label>
            <Input
              id="question-video-url"
              type="url"
              value={videoUrl}
              onChange={(event) => setVideoUrl(event.target.value)}
              placeholder="No video attached (paste a YouTube URL to attach)"
              className="h-11 border-divider bg-study-paper"
            />
          </div>
        </section>

        {/* Right: Live Student Preview */}
        <aside className="lg:sticky lg:top-6">
          <div className="rounded-2xl border border-divider/70 bg-quiet-mist p-5 md:p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-soft-moss">
                Student preview
              </p>
              <div className="flex items-center gap-2">
                {previewSelectedId !== null ? (
                  <button
                    type="button"
                    onClick={() => setPreviewSelectedId(null)}
                    className="text-xs font-semibold text-soft-moss underline underline-offset-2"
                  >
                    Show answer key
                  </button>
                ) : null}
                <span className="rounded bg-study-paper px-2 py-0.5 text-xs font-medium text-muted-text">
                  {sourceLabel || "Source"}{" "}
                  {sourceNumber ? `· #${sourceNumber}` : ""}
                </span>
              </div>
            </div>

            {/* Shared stimulus preview */}
            {resolvedGroupId && groupStimulusMd.trim() ? (
              <div className="mb-4 rounded-xl border border-divider bg-study-paper">
                <button
                  type="button"
                  onClick={() => setPreviewStimulusOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-soft-moss"
                >
                  <span>Shared passage / stimulus</span>
                  {previewStimulusOpen ? (
                    <ChevronUp aria-hidden="true" className="size-4" />
                  ) : (
                    <ChevronDown aria-hidden="true" className="size-4" />
                  )}
                </button>
                {previewStimulusOpen ? (
                  <div className="border-t border-divider px-4 py-3">
                    <RichContent content={groupStimulusMd} />
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* Question body */}
            <div className="mb-4">
              {bodyMd.trim() ? (
                <RichContent content={bodyMd} className="font-heading [&_.lematric-rich-content]:font-sans" />
              ) : (
                <p className="text-base italic text-muted-text">
                  Question body preview will appear here…
                </p>
              )}
            </div>

            {/* Choices */}
            <div className="space-y-2.5">
              {options.map((option, index) => {
                const letter = formatOptionLetter(index);
                const isSelected = previewChoiceToHighlight === option.id;
                const isOptionCorrect = option.id === correctOptionId;

                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setPreviewSelectedId(option.id)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors",
                      isSelected && isOptionCorrect
                        ? "border-2 border-soft-moss bg-study-paper font-semibold"
                        : isSelected && !isOptionCorrect
                          ? "border-2 border-destructive bg-study-paper"
                          : "border-divider bg-study-paper hover:border-soft-moss/60",
                    )}
                  >
                    <div className="flex min-w-0 items-baseline gap-3">
                      <span className="font-heading text-sm font-bold text-exam-ink">
                        {letter}
                      </span>
                      <div className="min-w-0 flex-1">
                        {option.text_md.trim() ? (
                          <RichContent
                            content={option.text_md}
                            variant="choice"
                          />
                        ) : (
                          <span className="text-sm italic text-muted-text">
                            Empty choice
                          </span>
                        )}
                      </div>
                    </div>

                    {isSelected && isOptionCorrect ? (
                      <Check
                        aria-hidden="true"
                        className="size-4 shrink-0 text-soft-moss"
                      />
                    ) : isSelected && !isOptionCorrect ? (
                      <X
                        aria-hidden="true"
                        className="size-4 shrink-0 text-destructive"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {/* Explanation preview panel */}
            <div className="mt-5 border-t border-divider pt-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
                {previewIsCorrect ? (
                  <>
                    <Check
                      aria-hidden="true"
                      className="size-4 text-soft-moss"
                    />
                    <span className="text-exam-ink">
                      Correct ·{" "}
                      {activeCorrectOptionIndex >= 0
                        ? `${formatOptionLetter(activeCorrectOptionIndex)}. `
                        : ""}
                    </span>
                    {activeCorrectOption?.text_md ? (
                      <RichContent
                        content={activeCorrectOption.text_md}
                        variant="choice"
                      />
                    ) : null}
                  </>
                ) : (
                  <>
                    <X
                      aria-hidden="true"
                      className="size-4 text-destructive"
                    />
                    <span className="text-destructive">
                      Not quite · Correct answer is{" "}
                      {activeCorrectOptionIndex >= 0
                        ? formatOptionLetter(activeCorrectOptionIndex)
                        : ""}
                    </span>
                  </>
                )}
              </div>

              {explanationMd.trim() ? (
                <RichContent
                  content={explanationMd}
                  variant="compact"
                  className="text-exam-ink"
                />
              ) : (
                <p className="text-sm italic text-muted-text">
                  Add a teaching explanation to help students learn the concept.
                </p>
              )}

              {videoUrl.trim() ? (
                <div className="mt-4">
                  <VideoEmbed url={videoUrl} />
                </div>
              ) : null}
            </div>
          </div>
        </aside>
      </div>
    </form>
  );
}
