"use client";

import { RichContent } from "@/components/custom/rich-content";
import { VideoEmbed } from "@/components/custom/video-embed";
import Button from "@/components/custom/custom-button";
import { routes } from "@/lib/routes";
import {
  useLearningMutations,
  useStudentLesson,
} from "@/modules/learning/hooks";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CircleAlert,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { StudentHeader } from "./student-header";

type AnswerFeedback = {
  selectedOptionId: string;
  isCorrect: boolean;
  correctOptionId: string;
};

function stripAnswerHeading(content: string) {
  return content.replace(
    /^\s*(?:\*\*Answer:\*\*|Answer:)\s*[^\r\n]*(?:\r?\n){0,2}/i,
    "",
  );
}

export function StudentLessonPage({ lessonId }: { lessonId: string }) {
  const { data, isLoading, isError, refetch } = useStudentLesson(lessonId);
  const { submitAnswer } = useLearningMutations();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [passageOpen, setPassageOpen] = useState(true);
  const [feedbackByQuestion, setFeedbackByQuestion] = useState<
    Record<string, AnswerFeedback>
  >({});
  const [selectedOptionByQuestion, setSelectedOptionByQuestion] = useState<
    Record<string, string>
  >({});
  const [answerError, setAnswerError] = useState("");

  const questions = data?.questions ?? [];
  const requestedQuestion = Number(searchParams.get("q"));
  const resumeIndex = data?.resumeQuestionId
    ? questions.findIndex((question) => question.id === data.resumeQuestionId)
    : -1;
  const firstUnansweredIndex = questions.findIndex(
    (item) => !item.savedAnswer && !feedbackByQuestion[item.id],
  );
  const defaultIndex =
    resumeIndex >= 0 ? resumeIndex : Math.max(0, firstUnansweredIndex);
  const requestedIndex =
    Number.isFinite(requestedQuestion) && requestedQuestion > 0
      ? Math.min(requestedQuestion - 1, Math.max(questions.length - 1, 0))
      : defaultIndex;
  const lastAvailableIndex =
    firstUnansweredIndex >= 0
      ? firstUnansweredIndex
      : Math.max(questions.length - 1, 0);
  const questionIndex = Math.min(requestedIndex, lastAvailableIndex);
  const question = questions[questionIndex] ?? null;
  const group = useMemo(
    () =>
      question?.groupId
        ? (data?.groups.find((item) => item.id === question.groupId) ?? null)
        : null,
    [data?.groups, question?.groupId],
  );
  const savedFeedback = question
    ? feedbackByQuestion[question.id]
      ? {
          selectedOptionId: feedbackByQuestion[question.id].selectedOptionId,
          isCorrect: feedbackByQuestion[question.id].isCorrect,
          correctOptionId: feedbackByQuestion[question.id].correctOptionId,
        }
      : question.savedAnswer
        ? {
            selectedOptionId: question.savedAnswer.selectedOptionId,
            isCorrect: question.savedAnswer.isCorrect,
            correctOptionId: question.correctOptionId ?? "",
          }
        : null
    : null;
  const feedback = savedFeedback;
  const selectedOptionId = question
    ? (feedback?.selectedOptionId ??
      selectedOptionByQuestion[question.id] ??
      null)
    : null;
  const isFinalQuestion = questionIndex >= questions.length - 1;
  const progressPercent = questions.length
    ? Math.round(((questionIndex + 1) / questions.length) * 100)
    : 0;

  function navigateToQuestion(nextIndex: number) {
    setPassageOpen(true);
    setAnswerError("");
    router.push(`${routes.studentLesson(lessonId)}?q=${nextIndex + 1}`);
  }

  function chooseAnswer(optionId: string) {
    if (
      !question ||
      feedback ||
      submitAnswer.isPending ||
      data?.enrollment.status !== "active"
    )
      return;
    setAnswerError("");
    setSelectedOptionByQuestion((current) => ({
      ...current,
      [question.id]: optionId,
    }));
  }

  async function checkAnswer() {
    if (
      !question ||
      !selectedOptionId ||
      feedback ||
      submitAnswer.isPending ||
      data?.enrollment.status !== "active"
    )
      return;
    setAnswerError("");
    try {
      const result = await submitAnswer.mutateAsync({
        lessonId,
        questionId: question.id,
        selectedOptionId,
      });
      setFeedbackByQuestion((current) => ({
        ...current,
        [question.id]: {
          selectedOptionId,
          isCorrect: result.isCorrect,
          correctOptionId: result.correctOptionId,
        },
      }));
    } catch (error) {
      setAnswerError(
        error instanceof Error
          ? error.message
          : "Your answer could not be saved.",
      );
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-study-paper">
        <StudentHeader backHref="/dashboard" title="Loading lesson…" />
        <main className="mx-auto max-w-2xl space-y-4 px-5 py-8">
          <div className="h-20 animate-pulse rounded bg-quiet-mist" />
          <div className="h-72 animate-pulse rounded-xl bg-quiet-mist" />
        </main>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="min-h-screen bg-study-paper">
        <StudentHeader backHref="/dashboard" title="Lesson unavailable" />
        <main className="mx-auto max-w-2xl px-5 py-12 text-center">
          <CircleAlert className="mx-auto size-8 text-soft-moss" />
          <h1 className="mt-3 text-2xl">This lesson could not be opened.</h1>
          <p className="mt-2 text-muted-text">
            Join the program first, or finish the previous module to unlock it.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <Button variant="outline" asChild>
              <Link href="/dashboard">My programs</Link>
            </Button>
            <Button onClick={() => refetch()}>Try again</Button>
          </div>
        </main>
      </div>
    );
  }

  const optionLetter = (index: number) => String.fromCharCode(65 + index);
  const correctOption = feedback
    ? question?.options.find((option) => option.id === feedback.correctOptionId)
    : null;
  const isAttemptComplete = data.enrollment.status === "completed";
  const explanationBody = question?.explanationMd
    ? stripAnswerHeading(question.explanationMd)
    : "";

  return (
    <div className="flex min-h-screen flex-col bg-study-paper">
      <StudentHeader
        backHref={routes.studentProgram(data.program.id)}
        title={data.lesson.title}
        rightLabel={data.lesson.type === "quiz" ? "Quiz" : "Practice"}
      />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 pb-8 pt-5 sm:px-8">
        {questions.length === 0 ? (
          <section className="rounded-xl border border-divider bg-quiet-mist p-6 text-center">
            <h1 className="text-xl">No questions are ready yet.</h1>
            <p className="mt-2 text-sm text-muted-text">
              Return to the program and choose another lesson.
            </p>
            <Button asChild className="mt-4">
              <Link href={routes.studentProgram(data.program.id)}>
                Back to program
              </Link>
            </Button>
          </section>
        ) : question ? (
          <>
            <div className="mb-4 space-y-2">
              <div className="flex items-center justify-between gap-3 text-sm font-semibold">
                <span>
                  Question {questionIndex + 1} of {questions.length}
                </span>
                <span className="text-xs text-soft-moss">
                  {progressPercent}% through
                </span>
              </div>
              <div
                className="h-1.5 w-full overflow-hidden rounded-full bg-divider"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressPercent}
              >
                <div
                  className="h-full rounded-full bg-soft-moss transition-[width]"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {group ? (
              <section className="mb-4 overflow-hidden rounded-xl border border-divider bg-study-paper">
                <button
                  type="button"
                  className="flex min-h-12 w-full items-center justify-between gap-3 px-4 text-left"
                  aria-expanded={passageOpen}
                  onClick={() => setPassageOpen((open) => !open)}
                >
                  <span className="font-semibold">Passage</span>
                  <span className="flex items-center gap-2 text-sm font-semibold text-soft-moss">
                    {passageOpen ? "Collapse" : "Open"}
                    {passageOpen ? (
                      <ChevronUp aria-hidden="true" className="size-4" />
                    ) : (
                      <ChevronDown aria-hidden="true" className="size-4" />
                    )}
                  </span>
                </button>
                {passageOpen ? (
                  <div className="border-t border-divider px-4 py-3">
                    <RichContent content={group.stimulusMd} />
                  </div>
                ) : null}
              </section>
            ) : null}

            <div className="inline-flex rounded-md bg-quiet-mist px-2.5 py-1 text-xs font-semibold text-soft-moss">
              Source · {question.sourceLabel}
              {question.sourceNumber > 0 ? ` · ${question.sourceNumber}` : ""}
            </div>
            <RichContent
              content={question.bodyMd}
              className="mt-2 [&_p]:font-heading [&_p]:text-xl [&_p]:font-bold [&_p]:leading-tight sm:[&_p]:text-2xl"
            />

            <div className="mt-3 space-y-2">
              {question.options.map((option, index) => {
                const isSelected = selectedOptionId === option.id;
                const isCorrectOption = feedback?.correctOptionId === option.id;
                const selectedWrong = Boolean(
                  feedback && isSelected && !feedback.isCorrect,
                );
                const selectedBeforeCheck = isSelected && !feedback;
                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={
                      submitAnswer.isPending ||
                      isAttemptComplete ||
                      Boolean(feedback)
                    }
                    onClick={() => chooseAnswer(option.id)}
                    aria-pressed={isSelected}
                    className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors disabled:cursor-default ${
                      isCorrectOption
                        ? "border-soft-moss bg-quiet-mist/30"
                        : selectedWrong
                          ? "border-destructive bg-destructive/5"
                          : selectedBeforeCheck
                            ? "border-exam-ink bg-quiet-mist"
                            : "border-divider bg-study-paper hover:border-soft-moss"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`flex size-6 shrink-0 items-center justify-center rounded text-xs font-bold ${isCorrectOption ? "bg-soft-moss text-study-paper" : selectedBeforeCheck ? "bg-exam-ink text-study-paper" : "bg-quiet-mist text-exam-ink"}`}
                      >
                        {optionLetter(index)}
                      </span>
                      <RichContent content={option.text_md} variant="choice" />
                    </span>
                    {isCorrectOption ? (
                      <Check
                        aria-hidden="true"
                        className="size-4 shrink-0 text-soft-moss"
                      />
                    ) : selectedWrong ? (
                      <X
                        aria-hidden="true"
                        className="size-4 shrink-0 text-destructive"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {answerError ? (
              <p
                role="alert"
                className="mt-3 text-sm font-semibold text-destructive"
              >
                {answerError}
              </p>
            ) : null}

            {feedback ? (
              <section
                className="mt-4 space-y-2.5 rounded-xl bg-quiet-mist p-4 sm:p-5"
                aria-live="polite"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-soft-moss">
                  {feedback.isCorrect ? (
                    <Check aria-hidden="true" className="size-4" />
                  ) : (
                    <X aria-hidden="true" className="size-4 text-destructive" />
                  )}
                  <span
                    className={
                      feedback.isCorrect ? "text-soft-moss" : "text-destructive"
                    }
                  >
                    {feedback.isCorrect ? "Correct" : "Not quite"}
                  </span>
                </div>
                {correctOption ? (
                  <div className="flex flex-wrap items-baseline gap-1 text-lg font-bold">
                    <span>
                      Answer:{" "}
                      {optionLetter(
                        question.options.findIndex(
                          (option) => option.id === feedback.correctOptionId,
                        ),
                      )}
                      .
                    </span>
                    <RichContent
                      content={correctOption.text_md}
                      variant="choice"
                    />
                  </div>
                ) : null}
                {explanationBody ? (
                  <RichContent
                    content={explanationBody}
                    className="space-y-2.5"
                  />
                ) : (
                  <p className="text-sm italic text-muted-text">
                    An explanation has not been added yet.
                  </p>
                )}
                {question.videoUrl ? (
                  <VideoEmbed url={question.videoUrl} className="pt-1" />
                ) : null}
              </section>
            ) : null}
          </>
        ) : null}
      </main>

      {question ? (
        <footer className="sticky bottom-0 mt-auto border-t border-divider bg-study-paper/95 px-5 py-3 backdrop-blur-sm sm:px-8">
          <div className="mx-auto flex w-full max-w-2xl flex-wrap items-center gap-2">
            <Button
              variant="outline"
              className="h-12 min-w-[84px]"
              disabled={questionIndex === 0}
              onClick={() => navigateToQuestion(Math.max(0, questionIndex - 1))}
            >
              <ArrowLeft aria-hidden="true" className="size-4" /> Previous
            </Button>
            {feedback ? (
              <Button
                className="h-12 flex-1 text-base"
                disabled={submitAnswer.isPending}
                onClick={() => {
                  if (isFinalQuestion)
                    router.push(routes.studentProgram(data.program.id));
                  else navigateToQuestion(questionIndex + 1);
                }}
              >
                {isFinalQuestion
                  ? data.lesson.type === "quiz"
                    ? "Finish quiz"
                    : "Finish lesson"
                  : "Next question"}
                {!isFinalQuestion ? (
                  <ChevronRight aria-hidden="true" className="size-4" />
                ) : null}
              </Button>
            ) : (
              <Button
                className="h-12 flex-1 text-base"
                disabled={
                  !selectedOptionId ||
                  submitAnswer.isPending ||
                  isAttemptComplete
                }
                isPending={submitAnswer.isPending}
                onClick={checkAnswer}
              >
                Check answer
              </Button>
            )}
          </div>
        </footer>
      ) : null}
    </div>
  );
}
