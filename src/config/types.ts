import type {
  answers,
  enrollments,
  lessonProgress,
  lessons,
  modules,
  programs,
  questionGroups,
  questions,
  users,
} from "@/db/schema";
import type { appRouter } from "@/trpc/routers/_app";
import type { Session } from "next-auth";

export type { QuestionOption } from "./schema-types";

export type TRPCContext = { session: Session | null };
export type AppRouter = typeof appRouter;

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Program = typeof programs.$inferSelect;
export type NewProgram = typeof programs.$inferInsert;

export type Module = typeof modules.$inferSelect;
export type NewModule = typeof modules.$inferInsert;

export type Lesson = typeof lessons.$inferSelect;
export type NewLesson = typeof lessons.$inferInsert;

export type QuestionGroup = typeof questionGroups.$inferSelect;
export type NewQuestionGroup = typeof questionGroups.$inferInsert;

export type Question = typeof questions.$inferSelect;
export type NewQuestion = typeof questions.$inferInsert;

export type Enrollment = typeof enrollments.$inferSelect;
export type NewEnrollment = typeof enrollments.$inferInsert;

export type LessonProgress = typeof lessonProgress.$inferSelect;
export type NewLessonProgress = typeof lessonProgress.$inferInsert;

export type Answer = typeof answers.$inferSelect;
export type NewAnswer = typeof answers.$inferInsert;
