"use client";

import { trpc } from "@/trpc/client";
import { toast } from "sonner";

export function usePrograms() {
  const query = trpc.programs.list.useQuery();

  return {
    programs: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}

export function useProgram(id: string) {
  const query = trpc.programs.getById.useQuery({ id }, { enabled: Boolean(id) });

  return {
    program: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

export function useProgramMutations(programId?: string) {
  const utils = trpc.useUtils();

  const invalidateAll = async () => {
    await Promise.all([
      utils.programs.list.invalidate(),
      utils.contentReview.getReviewContext.invalidate(),
      programId
        ? utils.programs.getById.invalidate({ id: programId })
        : Promise.resolve(),
    ]);
  };

  const createProgram = trpc.programs.create.useMutation({
    onSuccess: async () => {
      await invalidateAll();
      toast.success("Program created.");
    },
    onError: (error) => {
      toast.error(error.message || "Could not create program.");
    },
  });

  const updateProgram = trpc.programs.update.useMutation({
    onSuccess: async () => {
      await invalidateAll();
      toast.success("Program updated.");
    },
    onError: (error) => {
      toast.error(error.message || "Could not update program.");
    },
  });

  const deleteProgram = trpc.programs.delete.useMutation({
    onSuccess: async () => {
      await invalidateAll();
      toast.success("Program deleted.");
    },
    onError: (error) => {
      toast.error(error.message || "Could not delete program.");
    },
  });

  const createModule = trpc.programs.createModule.useMutation({
    onSuccess: async () => {
      await invalidateAll();
      toast.success("Module added.");
    },
    onError: (error) => {
      toast.error(error.message || "Could not add module.");
    },
  });

  const updateModule = trpc.programs.updateModule.useMutation({
    onSuccess: async () => {
      await invalidateAll();
      toast.success("Module updated.");
    },
    onError: (error) => {
      toast.error(error.message || "Could not update module.");
    },
  });

  const setModuleStatus = trpc.programs.setModuleStatus.useMutation({
    onSuccess: async (mod) => {
      await Promise.all([
        invalidateAll(),
        utils.contentReview.listQuestions.invalidate(),
        utils.contentReview.getModulePreview.invalidate({ moduleId: mod.id }),
      ]);
      toast.success(
        mod.status === "published"
          ? "Module published."
          : "Module moved back to draft.",
      );
    },
    onError: (error) => {
      toast.error(error.message || "Could not update module status.");
    },
  });

  const deleteModule = trpc.programs.deleteModule.useMutation({
    onSuccess: async () => {
      await invalidateAll();
      toast.success("Module deleted.");
    },
    onError: (error) => {
      toast.error(error.message || "Could not delete module.");
    },
  });

  const createLesson = trpc.programs.createLesson.useMutation({
    onSuccess: async () => {
      await invalidateAll();
      toast.success("Lesson added.");
    },
    onError: (error) => {
      toast.error(error.message || "Could not add lesson.");
    },
  });

  const updateLesson = trpc.programs.updateLesson.useMutation({
    onSuccess: async () => {
      await invalidateAll();
      toast.success("Lesson updated.");
    },
    onError: (error) => {
      toast.error(error.message || "Could not update lesson.");
    },
  });

  const reorderLesson = trpc.programs.reorderLesson.useMutation({
    onSuccess: async () => {
      await invalidateAll();
    },
    onError: (error) => {
      toast.error(error.message || "Could not reorder lesson.");
    },
  });

  const deleteLesson = trpc.programs.deleteLesson.useMutation({
    onSuccess: async () => {
      await invalidateAll();
      toast.success("Lesson deleted.");
    },
    onError: (error) => {
      toast.error(error.message || "Could not delete lesson.");
    },
  });

  const seedSample = trpc.programs.seedSample.useMutation({
    onSuccess: async (result) => {
      await invalidateAll();
      if (result.created) {
        toast.success(result.message);
      } else {
        toast.info(result.message);
      }
    },
    onError: (error) => {
      toast.error(error.message || "Could not load sample mock set.");
    },
  });

  return {
    createProgram,
    updateProgram,
    deleteProgram,
    createModule,
    updateModule,
    setModuleStatus,
    deleteModule,
    createLesson,
    updateLesson,
    reorderLesson,
    deleteLesson,
    seedSample,
  };
}
