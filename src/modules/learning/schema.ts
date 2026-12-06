import { z } from "zod";

export const studentProgramIdSchema = z.object({
  id: z.string().uuid("Invalid program ID."),
});

export const studentLessonIdSchema = z.object({
  id: z.string().uuid("Invalid lesson ID."),
});

export const submitStudentAnswerSchema = z.object({
  lessonId: z.string().uuid("Invalid lesson ID."),
  questionId: z.string().uuid("Invalid question ID."),
  selectedOptionId: z.string().min(1).max(20),
});
