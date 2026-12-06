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
import { and, asc, eq, ne, sql } from "drizzle-orm";
import {
  createLessonSchema,
  createModuleSchema,
  createProgramSchema,
  lessonIdSchema,
  moduleIdSchema,
  programIdSchema,
  reorderLessonSchema,
  setModuleStatusSchema,
  updateLessonSchema,
  updateModuleSchema,
  updateProgramSchema,
} from "./schema";
import { seedSampleMockSet } from "./seed-sample";

export const programsRouter = createTRPCRouter({
  list: adminProcedure.query(async () => {
    const [programRows, moduleRows, lessonStats, questionStats] =
      await Promise.all([
        db
          .select()
          .from(programs)
          .orderBy(asc(programs.order), asc(programs.title)),
        db
          .select({
            id: modules.id,
            programId: modules.programId,
            year: modules.year,
            status: modules.status,
          })
          .from(modules),
        db
          .select({
            programId: modules.programId,
            count: sql<number>`count(${lessons.id})::int`,
          })
          .from(lessons)
          .innerJoin(modules, eq(lessons.moduleId, modules.id))
          .groupBy(modules.programId),
        db
          .select({
            programId: modules.programId,
            totalCount: sql<number>`count(${questions.id})::int`,
            needsReviewCount: sql<number>`count(*) filter (where ${questions.status} = 'needs_review')::int`,
          })
          .from(questions)
          .innerJoin(modules, eq(questions.moduleId, modules.id))
          .groupBy(modules.programId),
      ]);

    const lessonCountByProgram = new Map(
      lessonStats.map((row) => [row.programId, row.count]),
    );
    const questionStatsByProgram = new Map(
      questionStats.map((row) => [row.programId, row]),
    );

    return programRows.map((program) => {
      const programModules = moduleRows.filter(
        (mod) => mod.programId === program.id,
      );
      const years = programModules.map((mod) => mod.year);
      const qStats = questionStatsByProgram.get(program.id);

      return {
        id: program.id,
        slug: program.slug,
        title: program.title,
        description: program.description,
        status: program.status,
        isSample: program.isSample,
        order: program.order,
        moduleCount: programModules.length,
        publishedModuleCount: programModules.filter(
          (mod) => mod.status === "published",
        ).length,
        lessonCount: lessonCountByProgram.get(program.id) ?? 0,
        questionCount: qStats?.totalCount ?? 0,
        needsReviewCount: qStats?.needsReviewCount ?? 0,
        minYear: years.length > 0 ? Math.min(...years) : null,
        maxYear: years.length > 0 ? Math.max(...years) : null,
      };
    });
  }),

  getById: adminProcedure
    .input(programIdSchema)
    .query(async ({ input }) => {
      const [program] = await db
        .select()
        .from(programs)
        .where(eq(programs.id, input.id))
        .limit(1);

      if (!program) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Program not found.",
        });
      }

      const moduleRows = await db
        .select()
        .from(modules)
        .where(eq(modules.programId, program.id))
        .orderBy(asc(modules.order), asc(modules.year));

      if (moduleRows.length === 0) {
        return {
          ...program,
          modules: [],
        };
      }

      const [lessonRows, questionRows, groupRows] = await Promise.all([
        db
          .select()
          .from(lessons)
          .innerJoin(modules, eq(lessons.moduleId, modules.id))
          .where(eq(modules.programId, program.id))
          .orderBy(asc(lessons.order)),
        db
          .select({
            id: questions.id,
            moduleId: questions.moduleId,
            lessonId: questions.lessonId,
            status: questions.status,
          })
          .from(questions)
          .innerJoin(modules, eq(questions.moduleId, modules.id))
          .where(eq(modules.programId, program.id)),
        db
          .select({
            id: questionGroups.id,
            moduleId: questionGroups.moduleId,
          })
          .from(questionGroups)
          .innerJoin(modules, eq(questionGroups.moduleId, modules.id))
          .where(eq(modules.programId, program.id)),
      ]);

      return {
        ...program,
        modules: moduleRows.map((mod) => {
          const modQuestions = questionRows.filter(
            (q) => q.moduleId === mod.id,
          );
          const modGroups = groupRows.filter((g) => g.moduleId === mod.id);
          const modLessons = lessonRows
            .filter((row) => row.lessons.moduleId === mod.id)
            .map((row) => {
              const lessonQuestions = modQuestions.filter(
                (q) => q.lessonId === row.lessons.id,
              );
              return {
                id: row.lessons.id,
                moduleId: row.lessons.moduleId,
                title: row.lessons.title,
                topic: row.lessons.topic,
                type: row.lessons.type,
                order: row.lessons.order,
                questionCount: lessonQuestions.length,
                needsReviewCount: lessonQuestions.filter(
                  (q) => q.status === "needs_review",
                ).length,
              };
            });

          return {
            id: mod.id,
            programId: mod.programId,
            year: mod.year,
            title: mod.title,
            order: mod.order,
            status: mod.status,
            questionCount: modQuestions.length,
            needsReviewCount: modQuestions.filter(
              (q) => q.status === "needs_review",
            ).length,
            draftCount: modQuestions.filter((q) => q.status === "draft").length,
            publishedCount: modQuestions.filter(
              (q) => q.status === "published",
            ).length,
            groupCount: modGroups.length,
            lessons: modLessons,
          };
        }),
      };
    }),

  create: adminProcedure
    .input(createProgramSchema)
    .mutation(async ({ input }) => {
      const [existing] = await db
        .select({ id: programs.id })
        .from(programs)
        .where(eq(programs.slug, input.slug))
        .limit(1);

      if (existing) {
        throw new TRPCError({
          code: "CONFLICT",
          message: `A program with slug "${input.slug}" already exists.`,
        });
      }

      const [maxOrderRow] = await db
        .select({ maxOrder: sql<number>`coalesce(max(${programs.order}), -1)` })
        .from(programs);

      const [created] = await db
        .insert(programs)
        .values({
          title: input.title,
          slug: input.slug,
          description: input.description || null,
          isSample: input.isSample,
          status: "draft",
          order: (maxOrderRow?.maxOrder ?? -1) + 1,
        })
        .returning();

      if (input.createDefaultModules) {
        const years = [2015, 2016, 2017, 2018];
        await db.insert(modules).values(
          years.map((year, index) => ({
            programId: created.id,
            year,
            title: `${year} UEE Paper`,
            order: index + 1,
            status: "draft" as const,
          })),
        );
      }

      return created;
    }),

  update: adminProcedure
    .input(updateProgramSchema)
    .mutation(async ({ input }) => {
      const [existingSlug] = await db
        .select({ id: programs.id })
        .from(programs)
        .where(and(eq(programs.slug, input.slug), ne(programs.id, input.id)))
        .limit(1);

      if (existingSlug) {
        throw new TRPCError({
          code: "CONFLICT",
          message: `Another program already uses slug "${input.slug}".`,
        });
      }

      if (input.status === "published") {
        const [publishedModule] = await db
          .select({ id: modules.id })
          .from(modules)
          .where(
            and(
              eq(modules.programId, input.id),
              eq(modules.status, "published"),
            ),
          )
          .limit(1);

        if (!publishedModule) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message:
              "Publish at least one module before publishing this program.",
          });
        }
      }

      const [updated] = await db
        .update(programs)
        .set({
          title: input.title,
          slug: input.slug,
          description: input.description || null,
          status: input.status,
          isSample: input.isSample,
          order: input.order,
        })
        .where(eq(programs.id, input.id))
        .returning();

      if (!updated) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Program not found.",
        });
      }

      return updated;
    }),

  delete: adminProcedure
    .input(programIdSchema)
    .mutation(async ({ input }) => {
      const [deleted] = await db
        .delete(programs)
        .where(eq(programs.id, input.id))
        .returning({ id: programs.id });

      if (!deleted) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Program not found.",
        });
      }

      return deleted;
    }),

  createModule: adminProcedure
    .input(createModuleSchema)
    .mutation(async ({ input }) => {
      const [existing] = await db
        .select({ id: modules.id })
        .from(modules)
        .where(
          and(
            eq(modules.programId, input.programId),
            eq(modules.year, input.year),
          ),
        )
        .limit(1);

      if (existing) {
        throw new TRPCError({
          code: "CONFLICT",
          message: `This program already has a ${input.year} module.`,
        });
      }

      const [maxOrderRow] = await db
        .select({ maxOrder: sql<number>`coalesce(max(${modules.order}), 0)` })
        .from(modules)
        .where(eq(modules.programId, input.programId));

      const [created] = await db
        .insert(modules)
        .values({
          programId: input.programId,
          year: input.year,
          title: input.title,
          order: (maxOrderRow?.maxOrder ?? 0) + 1,
          status: "draft",
        })
        .returning();

      return created;
    }),

  updateModule: adminProcedure
    .input(updateModuleSchema)
    .mutation(async ({ input }) => {
      const [current] = await db
        .select({ id: modules.id, programId: modules.programId })
        .from(modules)
        .where(eq(modules.id, input.id))
        .limit(1);

      if (!current) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Module not found.",
        });
      }

      const [yearConflict] = await db
        .select({ id: modules.id })
        .from(modules)
        .where(
          and(
            eq(modules.programId, current.programId),
            eq(modules.year, input.year),
            ne(modules.id, input.id),
          ),
        )
        .limit(1);

      if (yearConflict) {
        throw new TRPCError({
          code: "CONFLICT",
          message: `This program already has a ${input.year} module.`,
        });
      }

      const [updated] = await db
        .update(modules)
        .set({
          year: input.year,
          title: input.title,
          order: input.order,
        })
        .where(eq(modules.id, input.id))
        .returning();

      return updated;
    }),

  setModuleStatus: adminProcedure
    .input(setModuleStatusSchema)
    .mutation(async ({ input }) => {
      const [current] = await db
        .select()
        .from(modules)
        .where(eq(modules.id, input.id))
        .limit(1);

      if (!current) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Module not found.",
        });
      }

      if (input.status === "published") {
        const modQuestions = await db
          .select({ id: questions.id, status: questions.status })
          .from(questions)
          .where(eq(questions.moduleId, input.id));

        if (modQuestions.length === 0) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Add at least one question before publishing this module.",
          });
        }

        const flaggedCount = modQuestions.filter(
          (q) => q.status === "needs_review",
        ).length;

        if (flaggedCount > 0) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: `Clear ${flaggedCount} review ${flaggedCount === 1 ? "flag" : "flags"} before publishing this module.`,
          });
        }

        const [updatedModule] = await db.batch([
          db
            .update(modules)
            .set({ status: "published" })
            .where(eq(modules.id, input.id))
            .returning(),
          db
            .update(questions)
            .set({ status: "published" })
            .where(
              and(
                eq(questions.moduleId, input.id),
                eq(questions.status, "draft"),
              ),
            ),
        ]);

        return updatedModule[0];
      }

      const [updated] = await db
        .update(modules)
        .set({ status: "draft" })
        .where(eq(modules.id, input.id))
        .returning();

      return updated;
    }),

  deleteModule: adminProcedure
    .input(moduleIdSchema)
    .mutation(async ({ input }) => {
      const [deleted] = await db
        .delete(modules)
        .where(eq(modules.id, input.id))
        .returning({ id: modules.id });

      if (!deleted) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Module not found.",
        });
      }

      return deleted;
    }),

  createLesson: adminProcedure
    .input(createLessonSchema)
    .mutation(async ({ input }) => {
      const [maxOrderRow] = await db
        .select({ maxOrder: sql<number>`coalesce(max(${lessons.order}), 0)` })
        .from(lessons)
        .where(eq(lessons.moduleId, input.moduleId));

      const [created] = await db
        .insert(lessons)
        .values({
          moduleId: input.moduleId,
          title: input.title,
          topic: input.topic,
          type: input.type,
          order: (maxOrderRow?.maxOrder ?? 0) + 1,
        })
        .returning();

      return created;
    }),

  updateLesson: adminProcedure
    .input(updateLessonSchema)
    .mutation(async ({ input }) => {
      const [updated] = await db
        .update(lessons)
        .set({
          title: input.title,
          topic: input.topic,
          type: input.type,
        })
        .where(eq(lessons.id, input.id))
        .returning();

      if (!updated) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Lesson not found.",
        });
      }

      return updated;
    }),

  reorderLesson: adminProcedure
    .input(reorderLessonSchema)
    .mutation(async ({ input }) => {
      const moduleLessons = await db
        .select()
        .from(lessons)
        .where(eq(lessons.moduleId, input.moduleId))
        .orderBy(asc(lessons.order));

      const currentIndex = moduleLessons.findIndex(
        (lesson) => lesson.id === input.lessonId,
      );
      if (currentIndex === -1) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Lesson not found.",
        });
      }

      const swapIndex =
        input.direction === "up" ? currentIndex - 1 : currentIndex + 1;
      if (swapIndex < 0 || swapIndex >= moduleLessons.length) {
        return moduleLessons[currentIndex];
      }

      const currentLesson = moduleLessons[currentIndex];
      const targetLesson = moduleLessons[swapIndex];
      const tempOrder = -1 - Math.abs(currentLesson.order) - 1000;

      await db.batch([
        db
          .update(lessons)
          .set({ order: tempOrder })
          .where(eq(lessons.id, currentLesson.id)),
        db
          .update(lessons)
          .set({ order: currentLesson.order })
          .where(eq(lessons.id, targetLesson.id)),
        db
          .update(lessons)
          .set({ order: targetLesson.order })
          .where(eq(lessons.id, currentLesson.id)),
      ]);

      return { ...currentLesson, order: targetLesson.order };
    }),

  deleteLesson: adminProcedure
    .input(lessonIdSchema)
    .mutation(async ({ input }) => {
      const [deleted] = await db
        .delete(lessons)
        .where(eq(lessons.id, input.id))
        .returning({ id: lessons.id });

      if (!deleted) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Lesson not found.",
        });
      }

      return deleted;
    }),

  seedSample: adminProcedure.mutation(async () => {
    return seedSampleMockSet();
  }),
});
