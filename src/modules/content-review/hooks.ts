"use client";

import type { QuestionStatusFilter } from "./schema";
import { trpc } from "@/trpc/client";
import { toast } from "sonner";

export function useReviewContext() {
  const query = trpc.contentReview.getReviewContext.useQuery();

  return {
    programs: query.data?.programs ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}

export function useReviewQuestions(input: {
  moduleId?: string;
  status: QuestionStatusFilter;
  lessonId?: string;
  search?: string;
}) {
  const query = trpc.contentReview.listQuestions.useQuery(
    {
      moduleId: input.moduleId,
      status: input.status,
      lessonId: input.lessonId,
      search: input.search,
    },
    { enabled: Boolean(input.moduleId) },
  );

  return {
    module: query.data?.module ?? null,
    lessons: query.data?.lessons ?? [],
    questions: query.data?.questions ?? [],
    counts: query.data?.counts ?? {
      total: 0,
      needsReview: 0,
      draft: 0,
      published: 0,
    },
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}

export function useQuestionEditor(questionId: string) {
  const query = trpc.contentReview.getQuestionById.useQuery(
    { id: questionId },
    { enabled: Boolean(questionId) },
  );

  return {
    data: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

export function useModuleEditorContext(moduleId: string) {
  const query = trpc.contentReview.getModuleEditorContext.useQuery(
    { moduleId },
    { enabled: Boolean(moduleId) },
  );

  return {
    data: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

export function useModulePreview(moduleId: string) {
  const query = trpc.contentReview.getModulePreview.useQuery(
    { moduleId },
    { enabled: Boolean(moduleId) },
  );

  return {
    data: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

export function useContentReviewMutations(questionId?: string) {
  const utils = trpc.useUtils();

  const invalidateReview = async () => {
    await Promise.all([
      utils.contentReview.listQuestions.invalidate(),
      utils.programs.list.invalidate(),
      utils.programs.getById.invalidate(),
      questionId
        ? utils.contentReview.getQuestionById.invalidate({ id: questionId })
        : Promise.resolve(),
    ]);
  };

  const createQuestion = trpc.contentReview.createQuestion.useMutation({
    onSuccess: async () => {
      await invalidateReview();
      toast.success("Question created.");
    },
    onError: (error) => {
      toast.error(error.message || "Could not create question.");
    },
  });

  const updateQuestion = trpc.contentReview.updateQuestion.useMutation({
    onSuccess: async () => {
      await invalidateReview();
      toast.success("Question saved.");
    },
    onError: (error) => {
      toast.error(error.message || "Could not save question.");
    },
  });

  const clearReviewFlag = trpc.contentReview.clearReviewFlag.useMutation({
    onSuccess: async () => {
      await invalidateReview();
      toast.success("Review flag cleared.");
    },
    onError: (error) => {
      toast.error(error.message || "Could not clear review flag.");
    },
  });

  const deleteQuestion = trpc.contentReview.deleteQuestion.useMutation({
    onSuccess: async () => {
      await invalidateReview();
      toast.success("Question deleted.");
    },
    onError: (error) => {
      toast.error(error.message || "Could not delete question.");
    },
  });

  const createGroup = trpc.contentReview.createGroup.useMutation({
    onSuccess: async () => {
      await Promise.all([
        invalidateReview(),
        utils.contentReview.getModuleEditorContext.invalidate(),
      ]);
      toast.success("Shared stimulus created.");
    },
    onError: (error) => {
      toast.error(error.message || "Could not create stimulus group.");
    },
  });

  const updateGroup = trpc.contentReview.updateGroup.useMutation({
    onSuccess: async () => {
      await invalidateReview();
      toast.success("Shared stimulus updated.");
    },
    onError: (error) => {
      toast.error(error.message || "Could not update stimulus group.");
    },
  });

  const deleteGroup = trpc.contentReview.deleteGroup.useMutation({
    onSuccess: async () => {
      await invalidateReview();
      toast.success("Shared stimulus deleted.");
    },
    onError: (error) => {
      toast.error(error.message || "Could not delete stimulus group.");
    },
  });

  return {
    createQuestion,
    updateQuestion,
    clearReviewFlag,
    deleteQuestion,
    createGroup,
    updateGroup,
    deleteGroup,
  };
}
