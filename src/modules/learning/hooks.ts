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
      await Promise.all([
        utils.learning.getLesson.invalidate({ id: variables.lessonId }),
        utils.learning.listPrograms.invalidate(),
        utils.learning.getProgram.invalidate({ id: result.programId }),
      ]);
    },
  });

  return { joinProgram, retakeProgram, submitAnswer };
}
