import { db } from "@/db";
import {
  lessons,
  modules,
  programs,
  questionGroups,
  questions,
} from "@/db/schema";
import { adminProcedure, createTRPCRouter } from "@/trpc/init";
import { TRPCError } from "@trpc/server";
import { and, asc, eq, sql } from "drizzle-orm";
import {
  createQuestionGroupSchema,
  createQuestionSchema,
  groupIdSchema,
  listQuestionsSchema,
  modulePreviewSchema,
  questionIdSchema,
  updateQuestionGroupSchema,
  updateQuestionSchema,
} from "./schema";

export const contentReviewRouter = createTRPCRouter({
  getReviewContext: adminProcedure.query(async () => {
    const [programRows, moduleRows] = await Promise.all([
      db
        .select({
          id: programs.id,
          title: programs.title,
          slug: programs.slug,
          status: programs.status,
          isSample: programs.isSample,
          order: programs.order,
        })
        .from(programs)
        .orderBy(asc(programs.order), asc(programs.title)),
      db
        .select({
          id: modules.id,
          programId: modules.programId,
          year: modules.year,
          title: modules.title,
          order: modules.order,
          status: modules.status,
        })
        .from(modules)
        .orderBy(asc(modules.order), asc(modules.year)),
    ]);

    return {
      programs: programRows.map((program) => ({
        ...program,
        modules: moduleRows.filter((mod) => mod.programId === program.id),
      })),
    };
  }),

  listQuestions: adminProcedure
    .input(listQuestionsSchema)
    .query(async ({ input }) => {
      if (!input.moduleId) {
        return {
          module: null,
          questions: [],
          counts: {
            total: 0,
            needsReview: 0,
            draft: 0,
            published: 0,
          },
        };
      }

      const [moduleRow] = await db
        .select({
          id: modules.id,
          programId: modules.programId,
          year: modules.year,
          title: modules.title,
          status: modules.status,
        })
        .from(modules)
        .where(eq(modules.id, input.moduleId))
        .limit(1);

      if (!moduleRow) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Module not found.",
        });
      }

      const [questionRows, lessonRows, groupRows] = await Promise.all([
        db
          .select()
          .from(questions)
          .where(eq(questions.moduleId, input.moduleId))
          .orderBy(asc(questions.order), asc(questions.sourceNumber)),
        db
          .select()
          .from(lessons)
          .where(eq(lessons.moduleId, input.moduleId))
          .orderBy(asc(lessons.order)),
        db
          .select({
            id: questionGroups.id,
            stimulusMd: questionGroups.stimulusMd,
          })
          .from(questionGroups)
          .where(eq(questionGroups.moduleId, input.moduleId)),
      ]);

      const lessonById = new Map(lessonRows.map((l) => [l.id, l]));
      const groupById = new Map(groupRows.map((g) => [g.id, g]));

      const sortedQuestions = [...questionRows].sort((a, b) => {
        const aLessonOrder = a.lessonId
          ? (lessonById.get(a.lessonId)?.order ?? 9999)
          : 10000;
        const bLessonOrder = b.lessonId
          ? (lessonById.get(b.lessonId)?.order ?? 9999)
          : 10000;
        if (aLessonOrder !== bLessonOrder) return aLessonOrder - bLessonOrder;
        if (a.order !== b.order) return a.order - b.order;
        return a.sourceNumber - b.sourceNumber;
      });

      const counts = {
        total: sortedQuestions.length,
        needsReview: sortedQuestions.filter((q) => q.status === "needs_review")
          .length,
        draft: sortedQuestions.filter((q) => q.status === "draft").length,
        published: sortedQuestions.filter((q) => q.status === "published")
          .length,
      };

      const searchQuery = input.search?.toLowerCase() ?? "";

      const filtered = sortedQuestions
        .filter((q) => {
          if (input.status !== "all" && q.status !== input.status) return false;
          if (input.lessonId && q.lessonId !== input.lessonId) return false;
          if (searchQuery) {
            const lessonTitle = q.lessonId
              ? (lessonById.get(q.lessonId)?.title ?? "")
              : "";
            const haystack = [
              q.sourceLabel,
              String(q.sourceNumber),
              q.topic,
              q.bodyMd,
              lessonTitle,
            ]
              .join(" ")
              .toLowerCase();
            if (!haystack.includes(searchQuery)) return false;
          }
          return true;
        })
        .map((q) => {
          const lesson = q.lessonId ? lessonById.get(q.lessonId) : undefined;
          const group = q.groupId ? groupById.get(q.groupId) : undefined;

          return {
            id: q.id,
            moduleId: q.moduleId,
            lessonId: q.lessonId,
            lessonTitle: lesson?.title ?? null,
            lessonType: lesson?.type ?? null,
            groupId: q.groupId,
            hasSharedStimulus: Boolean(group),
            stimulusType: group
              ? group.stimulusMd.includes("|")
                ? ("table" as const)
                : ("passage" as const)
              : null,
            sourceLabel: q.sourceLabel,
            sourceNumber: q.sourceNumber,
            topic: q.topic,
            difficulty: q.difficulty,
            bodyMd: q.bodyMd,
            status: q.status,
            order: q.order,
          };
        });

      return {
        module: moduleRow,
        lessons: lessonRows,
        questions: filtered,
        counts,
      };
    }),

  getQuestionById: adminProcedure
    .input(questionIdSchema)
    .query(async ({ input }) => {
      const [question] = await db
        .select()
        .from(questions)
        .where(eq(questions.id, input.id))
        .limit(1);

      if (!question) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Question not found.",
        });
      }

      const [
        [moduleRow],
        moduleLessons,
        moduleGroups,
        siblingQuestions,
      ] = await Promise.all([
        db
          .select({
            id: modules.id,
            programId: modules.programId,
            year: modules.year,
            title: modules.title,
            status: modules.status,
            programTitle: programs.title,
          })
          .from(modules)
          .innerJoin(programs, eq(modules.programId, programs.id))
          .where(eq(modules.id, question.moduleId))
          .limit(1),
        db
          .select()
          .from(lessons)
          .where(eq(lessons.moduleId, question.moduleId))
          .orderBy(asc(lessons.order)),
        db
          .select()
          .from(questionGroups)
          .where(eq(questionGroups.moduleId, question.moduleId)),
        db
          .select({
            id: questions.id,
            lessonId: questions.lessonId,
            order: questions.order,
            sourceNumber: questions.sourceNumber,
          })
          .from(questions)
          .where(eq(questions.moduleId, question.moduleId)),
      ]);

      const lessonOrderMap = new Map(moduleLessons.map((l) => [l.id, l.order]));
      const orderedSiblings = [...siblingQuestions].sort((a, b) => {
        const aLessonOrder = a.lessonId
          ? (lessonOrderMap.get(a.lessonId) ?? 9999)
          : 10000;
        const bLessonOrder = b.lessonId
          ? (lessonOrderMap.get(b.lessonId) ?? 9999)
          : 10000;
        if (aLessonOrder !== bLessonOrder) return aLessonOrder - bLessonOrder;
        if (a.order !== b.order) return a.order - b.order;
        return a.sourceNumber - b.sourceNumber;
      });

      const currentIdx = orderedSiblings.findIndex((q) => q.id === question.id);
      const prevQuestionId =
        currentIdx > 0 ? orderedSiblings[currentIdx - 1]?.id ?? null : null;
      const nextQuestionId =
        currentIdx >= 0 && currentIdx < orderedSiblings.length - 1
          ? orderedSiblings[currentIdx + 1]?.id ?? null
          : null;

      return {
        question,
        module: moduleRow ?? null,
        lessons: moduleLessons,
        groups: moduleGroups,
        navigation: {
          currentIndex: currentIdx >= 0 ? currentIdx + 1 : 1,
          totalCount: orderedSiblings.length,
          prevQuestionId,
          nextQuestionId,
        },
      };
    }),

  getModuleEditorContext: adminProcedure
    .input(modulePreviewSchema)
    .query(async ({ input }) => {
      const [[moduleRow], moduleLessons, moduleGroups, [maxOrderRow]] =
        await Promise.all([
          db
            .select({
              id: modules.id,
              programId: modules.programId,
              year: modules.year,
              title: modules.title,
              status: modules.status,
              programTitle: programs.title,
            })
            .from(modules)
            .innerJoin(programs, eq(modules.programId, programs.id))
            .where(eq(modules.id, input.moduleId))
            .limit(1),
          db
            .select()
            .from(lessons)
            .where(eq(lessons.moduleId, input.moduleId))
            .orderBy(asc(lessons.order)),
          db
            .select()
            .from(questionGroups)
            .where(eq(questionGroups.moduleId, input.moduleId)),
          db
            .select({
              maxOrder: sql<number>`coalesce(max(${questions.order}), 0)`,
              maxSource: sql<number>`coalesce(max(${questions.sourceNumber}), 0)`,
            })
            .from(questions)
            .where(eq(questions.moduleId, input.moduleId)),
        ]);

      if (!moduleRow) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Module not found.",
        });
      }

      return {
        module: moduleRow,
        lessons: moduleLessons,
        groups: moduleGroups,
        nextOrder: (maxOrderRow?.maxOrder ?? 0) + 1,
        nextSourceNumber: (maxOrderRow?.maxSource ?? 0) + 1,
      };
    }),

  createQuestion: adminProcedure
    .input(createQuestionSchema)
    .mutation(async ({ input }) => {
      if (input.lessonId) {
        const [lessonRow] = await db
          .select({ id: lessons.id })
          .from(lessons)
          .where(
            and(
              eq(lessons.id, input.lessonId),
              eq(lessons.moduleId, input.moduleId),
            ),
          )
          .limit(1);

        if (!lessonRow) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Selected lesson does not belong to this module.",
          });
        }
      }

      if (input.groupId) {
        const [groupRow] = await db
          .select({ id: questionGroups.id })
          .from(questionGroups)
          .where(
            and(
              eq(questionGroups.id, input.groupId),
              eq(questionGroups.moduleId, input.moduleId),
            ),
          )
          .limit(1);

        if (!groupRow) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Selected stimulus group does not belong to this module.",
          });
        }
      }

      const [created] = await db
        .insert(questions)
        .values({
          moduleId: input.moduleId,
          lessonId: input.lessonId ?? null,
          groupId: input.groupId ?? null,
          sourceLabel: input.sourceLabel,
          sourceNumber: input.sourceNumber,
          topic: input.topic,
          difficulty: input.difficulty,
          bodyMd: input.bodyMd,
          options: input.options,
          correctOptionId: input.correctOptionId,
          explanationMd: input.explanationMd,
          videoUrl: input.videoUrl?.trim() || null,
          status: input.status,
          order: input.order,
        })
        .returning();

      return created;
    }),

  updateQuestion: adminProcedure
    .input(updateQuestionSchema)
    .mutation(async ({ input }) => {
      if (input.lessonId) {
        const [lessonRow] = await db
          .select({ id: lessons.id })
          .from(lessons)
          .where(
            and(
              eq(lessons.id, input.lessonId),
              eq(lessons.moduleId, input.moduleId),
            ),
          )
          .limit(1);

        if (!lessonRow) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Selected lesson does not belong to this module.",
          });
        }
      }

      if (input.groupId && input.groupStimulusMd !== undefined) {
        await db
          .update(questionGroups)
          .set({
            stimulusMd: input.groupStimulusMd.trim(),
            ...(input.lessonId !== undefined ? { lessonId: input.lessonId } : {}),
          })
          .where(
            and(
              eq(questionGroups.id, input.groupId),
              eq(questionGroups.moduleId, input.moduleId),
            ),
          );
      }

      const [updated] = await db
        .update(questions)
        .set({
          lessonId: input.lessonId ?? null,
          groupId: input.groupId ?? null,
          sourceLabel: input.sourceLabel,
          sourceNumber: input.sourceNumber,
          topic: input.topic,
          difficulty: input.difficulty,
          bodyMd: input.bodyMd,
          options: input.options,
          correctOptionId: input.correctOptionId,
          explanationMd: input.explanationMd,
          videoUrl: input.videoUrl?.trim() || null,
          status: input.status,
          order: input.order,
        })
        .where(eq(questions.id, input.id))
        .returning();

      if (!updated) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Question not found.",
        });
      }

      return updated;
    }),

  clearReviewFlag: adminProcedure
    .input(questionIdSchema)
    .mutation(async ({ input }) => {
      const [current] = await db
        .select({ id: questions.id, moduleId: questions.moduleId, status: questions.status })
        .from(questions)
        .where(eq(questions.id, input.id))
        .limit(1);

      if (!current) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Question not found.",
        });
      }

      const [moduleRow] = await db
        .select({ status: modules.status })
        .from(modules)
        .where(eq(modules.id, current.moduleId))
        .limit(1);

      const nextStatus =
        moduleRow?.status === "published" ? "published" : "draft";

      const [updated] = await db
        .update(questions)
        .set({ status: nextStatus })
        .where(eq(questions.id, input.id))
        .returning();

      return updated;
    }),

  deleteQuestion: adminProcedure
    .input(questionIdSchema)
    .mutation(async ({ input }) => {
      const [deleted] = await db
        .delete(questions)
        .where(eq(questions.id, input.id))
        .returning({ id: questions.id });

      if (!deleted) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Question not found.",
        });
      }

      return deleted;
    }),

  createGroup: adminProcedure
    .input(createQuestionGroupSchema)
    .mutation(async ({ input }) => {
      const [created] = await db
        .insert(questionGroups)
        .values({
          moduleId: input.moduleId,
          lessonId: input.lessonId ?? null,
          stimulusMd: input.stimulusMd,
        })
        .returning();

      return created;
    }),

  updateGroup: adminProcedure
    .input(updateQuestionGroupSchema)
    .mutation(async ({ input }) => {
      const [updated] = await db
        .update(questionGroups)
        .set({
          lessonId: input.lessonId ?? null,
          stimulusMd: input.stimulusMd,
        })
        .where(eq(questionGroups.id, input.id))
        .returning();

      if (!updated) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Stimulus group not found.",
        });
      }

      return updated;
    }),

  deleteGroup: adminProcedure
    .input(groupIdSchema)
    .mutation(async ({ input }) => {
      const [deleted] = await db
        .delete(questionGroups)
        .where(eq(questionGroups.id, input.id))
        .returning({ id: questionGroups.id });

      if (!deleted) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Stimulus group not found.",
        });
      }

      return deleted;
    }),

  getModulePreview: adminProcedure
    .input(modulePreviewSchema)
    .query(async ({ input }) => {
      const [moduleRow] = await db
        .select({
          id: modules.id,
          programId: modules.programId,
          year: modules.year,
          title: modules.title,
          status: modules.status,
          programTitle: programs.title,
          programIsSample: programs.isSample,
        })
        .from(modules)
        .innerJoin(programs, eq(modules.programId, programs.id))
        .where(eq(modules.id, input.moduleId))
        .limit(1);

      if (!moduleRow) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Module not found.",
        });
      }

      const [lessonRows, groupRows, questionRows] = await Promise.all([
        db
          .select()
          .from(lessons)
          .where(eq(lessons.moduleId, input.moduleId))
          .orderBy(asc(lessons.order)),
        db
          .select()
          .from(questionGroups)
          .where(eq(questionGroups.moduleId, input.moduleId)),
        db
          .select()
          .from(questions)
          .where(eq(questions.moduleId, input.moduleId))
          .orderBy(asc(questions.order), asc(questions.sourceNumber)),
      ]);

      return {
        module: moduleRow,
        lessons: lessonRows,
        groups: groupRows,
        questions: questionRows,
      };
    }),
});
