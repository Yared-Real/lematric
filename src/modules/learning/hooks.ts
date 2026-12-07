"use client";

import { trpc } from "@/trpc/client";

export function useStudentPrograms() {
  return trpc.learning.listPrograms.useQuery();
}

export function useStudentProgram(id: string) {
  return trpc.learning.getProgram.useQuery(
    { id },
    { enabled: Boolean(id) },
  );
}

export function useStudentLesson(id: string) {
  return trpc.learning.getLesson.useQuery(
    { id },
    { enabled: Boolean(id) },
  );
}

export function useLearningMutations() {
  const utils = trpc.useUtils();

  const joinProgram = trpc.learning.joinProgram.useMutation({
    onSuccess: async (_created, variables) => {
      await Promise.all([
        utils.learning.listPrograms.invalidate(),
        utils.learning.getProgram.invalidate({ id: variables.id }),
      ]);
    },
  });

  const retakeProgram = trpc.learning.retakeProgram.useMutation({
    onSuccess: async (_created, variables) => {
      await Promise.all([
        utils.learning.listPrograms.invalidate(),
        utils.learning.getProgram.invalidate({ id: variables.id }),
      ]);
    },
  });

  const submitAnswer = trpc.learning.submitAnswer.useMutation({
    onSuccess: async (result, variables) => {
      if (result.lessonCompleted) {
        utils.learning.getProgram.setData(
          { id: result.programId },
          (current) => {
            if (!current) return current;

            const modules = current.modules.map((module) => {
              const lessons = module.lessons.map((lesson) =>
                lesson.id === variables.lessonId
                  ? {
                      ...lesson,
                      answeredCount: lesson.questionCount,
                      status: "completed" as const,
                    }
                  : lesson,
              );
              const completedLessonCount = lessons.filter(
                (lesson) => lesson.status === "completed",
              ).length;

              return {
                ...module,
                lessons,
                completedLessonCount,
                status:
                  module.lessonCount > 0 &&
                  completedLessonCount === module.lessonCount
                    ? ("completed" as const)
                    : completedLessonCount > 0 ||
                        lessons.some((lesson) => lesson.status === "in_progress")
                      ? ("in_progress" as const)
                      : ("not_started" as const),
              };
            });

            let previousModuleComplete = true;
            const modulesWithLocks = modules.map((module) => {
              const unlocked = previousModuleComplete;
              previousModuleComplete =
                module.lessonCount > 0 &&
                module.completedLessonCount === module.lessonCount;
              return { ...module, unlocked };
            });
            const allLessons = modulesWithLocks.flatMap(
              (module) => module.lessons,
            );
            const completedLessonCount = allLessons.filter(
              (lesson) => lesson.status === "completed",
            ).length;
            const availableLessons = modulesWithLocks
              .filter((module) => module.unlocked)
              .flatMap((module) => module.lessons);
            const continueLesson =
              availableLessons.find((lesson) => lesson.status === "in_progress") ??
              availableLessons.find(
                (lesson) =>
                  lesson.status !== "completed" && lesson.questionCount > 0,
              ) ??
              null;

            return {
              ...current,
              modules: modulesWithLocks,
              completedLessonCount,
              progressPercent: allLessons.length
                ? Math.round((completedLessonCount / allLessons.length) * 100)
                : 0,
              continueLesson: continueLesson
                ? {
                    id: continueLesson.id,
                    lastQuestionId: continueLesson.lastQuestionId,
                  }
                : null,
              isComplete: result.programCompleted,
            };
          },
        );
      }

      await Promise.all([
        utils.learning.getLesson.invalidate({ id: variables.lessonId }),
        utils.learning.listPrograms.invalidate(),
        utils.learning.getProgram.invalidate({ id: result.programId }),
      ]);
    },
  });

  return { joinProgram, retakeProgram, submitAnswer };
}
