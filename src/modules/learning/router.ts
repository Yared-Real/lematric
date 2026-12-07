import { db } from "@/db";
import {
  answers,
  enrollments,
  lessons,
  lessonProgress,
  modules,
  programs,
  questionGroups,
  questions,
} from "@/db/schema";
import { protectedProcedure, createTRPCRouter } from "@/trpc/init";
import { TRPCError } from "@trpc/server";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import {
  studentLessonIdSchema,
  studentProgramIdSchema,
  submitStudentAnswerSchema,
} from "./schema";

const sampleProgramsEnabled =
  process.env.NODE_ENV !== "production" || process.env.VERCEL_ENV === "preview";

function isVisibleProgram(program: typeof programs.$inferSelect) {
  return program.isSample
    ? sampleProgramsEnabled
    : program.status === "published";
}

async function getStudentProgram(programId: string, userId: string) {
  const [program] = await db
    .select()
    .from(programs)
    .where(eq(programs.id, programId))
    .limit(1);

  if (!program || !isVisibleProgram(program)) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Program not found." });
  }

  const allModules = await db
    .select()
    .from(modules)
    .where(eq(modules.programId, program.id))
    .orderBy(asc(modules.order), asc(modules.year));
  const visibleModules = allModules.filter(
    (module) => program.isSample || module.status === "published",
  );

  const moduleIds = visibleModules.map((module) => module.id);
  const lessonRows = moduleIds.length
    ? await db
        .select()
        .from(lessons)
        .where(inArray(lessons.moduleId, moduleIds))
        .orderBy(asc(lessons.order))
    : [];

  const visibleQuestionRows = moduleIds.length
    ? await db
        .select({
          id: questions.id,
          lessonId: questions.lessonId,
        })
        .from(questions)
        .where(
          and(
            inArray(questions.moduleId, moduleIds),
            ...(program.isSample ? [] : [eq(questions.status, "published")]),
          ),
        )
    : [];

  const [currentEnrollment] = await db
    .select()
    .from(enrollments)
    .where(
      and(
        eq(enrollments.userId, userId),
        eq(enrollments.programId, program.id),
      ),
    )
    .orderBy(desc(enrollments.attempt))
    .limit(1);

  const progressRows = currentEnrollment
    ? await db
        .select()
        .from(lessonProgress)
        .where(eq(lessonProgress.enrollmentId, currentEnrollment.id))
    : [];
  const answerRows = currentEnrollment
    ? await db
        .select({ questionId: answers.questionId })
        .from(answers)
        .where(eq(answers.enrollmentId, currentEnrollment.id))
    : [];
  const progressByLesson = new Map(
    progressRows.map((row) => [row.lessonId, row]),
  );
  const answeredQuestions = new Set(answerRows.map((row) => row.questionId));
  const questionCountByLesson = new Map<string, number>();
  const answeredCountByLesson = new Map<string, number>();
  for (const question of visibleQuestionRows) {
    if (!question.lessonId) continue;
    questionCountByLesson.set(
      question.lessonId,
      (questionCountByLesson.get(question.lessonId) ?? 0) + 1,
    );
    if (answeredQuestions.has(question.id)) {
      answeredCountByLesson.set(
        question.lessonId,
        (answeredCountByLesson.get(question.lessonId) ?? 0) + 1,
      );
    }
  }

  const moduleViews = visibleModules.map((module) => {
    const moduleLessons = lessonRows
      .filter((lesson) => lesson.moduleId === module.id)
      .map((lesson) => {
        const progress = progressByLesson.get(lesson.id);
        const questionCount = questionCountByLesson.get(lesson.id) ?? 0;
        const answeredCount = answeredCountByLesson.get(lesson.id) ?? 0;
        return {
          id: lesson.id,
          title: lesson.title,
          topic: lesson.topic,
          type: lesson.type,
          order: lesson.order,
          questionCount,
          answeredCount,
          status: progress?.status ?? "not_started",
          lastQuestionId: progress?.lastQuestionId ?? null,
        };
      });
    const completedLessonCount = moduleLessons.filter(
      (lesson) => lesson.status === "completed",
    ).length;

    return {
      id: module.id,
      year: module.year,
      title: module.title,
      order: module.order,
      lessons: moduleLessons,
      lessonCount: moduleLessons.length,
      completedLessonCount,
      status:
        moduleLessons.length > 0 && completedLessonCount === moduleLessons.length
          ? "completed"
          : completedLessonCount > 0 || moduleLessons.some((l) => l.status === "in_progress")
            ? "in_progress"
            : "not_started",
    };
  });

  let previousModuleComplete = true;
  const modulesWithLocks = moduleViews.map((module) => {
    const unlocked = previousModuleComplete;
    previousModuleComplete =
      module.lessonCount > 0 && module.completedLessonCount === module.lessonCount;
    return { ...module, unlocked };
  });

  const allLessons = modulesWithLocks.flatMap((module) => module.lessons);
  const completedLessonCount = allLessons.filter(
    (lesson) => lesson.status === "completed",
  ).length;
  const progressPercent =
    allLessons.length > 0
      ? Math.round((completedLessonCount / allLessons.length) * 100)
      : 0;
  const continueLesson =
    modulesWithLocks
      .filter((module) => module.unlocked)
      .flatMap((module) => module.lessons)
      .find((lesson) => lesson.status === "in_progress") ??
    modulesWithLocks
      .filter((module) => module.unlocked)
      .flatMap((module) => module.lessons)
      .find((lesson) => lesson.status !== "completed" && lesson.questionCount > 0) ??
    null;

  return {
    id: program.id,
    slug: program.slug,
    title: program.title,
    description: program.description,
    isSample: program.isSample,
    modules: modulesWithLocks,
    enrollment: currentEnrollment
      ? {
          id: currentEnrollment.id,
          attempt: currentEnrollment.attempt,
          status: currentEnrollment.status,
          startedAt: currentEnrollment.startedAt,
          completedAt: currentEnrollment.completedAt,
        }
      : null,
    completedLessonCount,
    lessonCount: allLessons.length,
    progressPercent,
    continueLesson: continueLesson
      ? {
          id: continueLesson.id,
          lastQuestionId: continueLesson.lastQuestionId,
        }
      : null,
    isComplete:
      Boolean(currentEnrollment) &&
      allLessons.length > 0 &&
      completedLessonCount === allLessons.length,
  };
}

async function requireCurrentEnrollment(programId: string, userId: string) {
  const program = await getStudentProgram(programId, userId);
  const enrollment = program.enrollment;
  if (!enrollment || enrollment.status === "retaken") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Join this program before opening its lessons.",
    });
  }
  return { ...program, enrollment };
}

export const learningRouter = createTRPCRouter({
  listPrograms: protectedProcedure.query(async ({ ctx }) => {
    const rows = await db
      .select()
      .from(programs)
      .orderBy(asc(programs.order), asc(programs.title));
    const visible = rows.filter(isVisibleProgram);
    return Promise.all(
      visible.map((program) => getStudentProgram(program.id, ctx.session.user.id)),
    );
  }),

  getProgram: protectedProcedure
    .input(studentProgramIdSchema)
    .query(async ({ ctx, input }) => getStudentProgram(input.id, ctx.session.user.id)),

  joinProgram: protectedProcedure
    .input(studentProgramIdSchema)
    .mutation(async ({ ctx, input }) => {
      const program = await getStudentProgram(input.id, ctx.session.user.id);
      if (program.enrollment) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "You have already joined this program.",
        });
      }

      const [created] = await db
        .insert(enrollments)
        .values({
          userId: ctx.session.user.id,
          programId: input.id,
          attempt: 1,
          status: "active",
        })
        .returning({ id: enrollments.id, attempt: enrollments.attempt });
      return created;
    }),

  retakeProgram: protectedProcedure
    .input(studentProgramIdSchema)
    .mutation(async ({ ctx, input }) => {
      const program = await getStudentProgram(input.id, ctx.session.user.id);
      if (!program.enrollment) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Join this program before starting a retake.",
        });
      }

      try {
        await db
          .update(enrollments)
          .set({ status: "retaken" })
          .where(eq(enrollments.id, program.enrollment.id));

        const [created] = await db
          .insert(enrollments)
          .values({
            userId: ctx.session.user.id,
            programId: input.id,
            attempt: program.enrollment.attempt + 1,
            status: "active",
          })
          .returning({ id: enrollments.id, attempt: enrollments.attempt });
        return created;
      } catch (error) {
        console.error("Failed to start a new program attempt.", {
          programId: input.id,
          userId: ctx.session.user.id,
          error,
        });
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Could not start a new attempt. Please try again.",
        });
      }
    }),

  getLesson: protectedProcedure
    .input(studentLessonIdSchema)
    .query(async ({ ctx, input }) => {
      const [lesson] = await db
        .select()
        .from(lessons)
        .where(eq(lessons.id, input.id))
        .limit(1);
      if (!lesson) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Lesson not found." });
      }

      const [module] = await db
        .select()
        .from(modules)
        .where(eq(modules.id, lesson.moduleId))
        .limit(1);
      if (!module) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Module not found." });
      }

      const program = await requireCurrentEnrollment(module.programId, ctx.session.user.id);
      const moduleView = program.modules.find((item) => item.id === module.id);
      const lessonView = moduleView?.lessons.find((item) => item.id === lesson.id);
      if (!moduleView || !lessonView) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Lesson not found." });
      }
      if (!moduleView.unlocked) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Complete the previous module to unlock this lesson.",
        });
      }

      if (lessonView.status === "not_started" && program.enrollment.status === "active") {
        await db
          .insert(lessonProgress)
          .values({ enrollmentId: program.enrollment.id, lessonId: lesson.id })
          .onConflictDoNothing();
      }

      const questionRows = await db
        .select()
        .from(questions)
        .where(
          and(
            eq(questions.lessonId, lesson.id),
            ...(program.isSample ? [] : [eq(questions.status, "published")]),
          ),
        )
        .orderBy(asc(questions.order), asc(questions.sourceNumber));
      const groupIds = [
        ...new Set(
          questionRows
            .map((question) => question.groupId)
            .filter((groupId): groupId is string => Boolean(groupId)),
        ),
      ];
      const groups = groupIds.length
        ? await db
            .select()
            .from(questionGroups)
            .where(inArray(questionGroups.id, groupIds))
        : [];
      const answerRows = await db
        .select()
        .from(answers)
        .where(eq(answers.enrollmentId, program.enrollment.id));
      const answerByQuestion = new Map(
        answerRows.map((answer) => [answer.questionId, answer]),
      );

      return {
        program: { id: program.id, title: program.title },
        module: { id: module.id, year: module.year, title: module.title },
        lesson: {
          id: lesson.id,
          title: lesson.title,
          topic: lesson.topic,
          type: lesson.type,
        },
        enrollment: program.enrollment,
        resumeQuestionId: lessonView.lastQuestionId,
        questions: questionRows.map((question) => {
          const savedAnswer = answerByQuestion.get(question.id);
          return {
            id: question.id,
            sourceLabel: question.sourceLabel,
            sourceNumber: question.sourceNumber,
            bodyMd: question.bodyMd,
            options: question.options,
            groupId: question.groupId,
            topic: question.topic,
            explanationMd: savedAnswer ? question.explanationMd : null,
            correctOptionId: savedAnswer ? question.correctOptionId : null,
            videoUrl: savedAnswer ? question.videoUrl : null,
            savedAnswer: savedAnswer
              ? {
                  selectedOptionId: savedAnswer.selectedOptionId,
                  isCorrect: savedAnswer.isCorrect,
                }
              : null,
          };
        }),
        groups: groups.map((group) => ({
          id: group.id,
          stimulusMd: group.stimulusMd,
        })),
      };
    }),

  submitAnswer: protectedProcedure
    .input(submitStudentAnswerSchema)
    .mutation(async ({ ctx, input }) => {
      const [lesson] = await db
        .select()
        .from(lessons)
        .where(eq(lessons.id, input.lessonId))
        .limit(1);
      if (!lesson) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Lesson not found." });
      }

      const [module] = await db
        .select({ programId: modules.programId })
        .from(modules)
        .where(eq(modules.id, lesson.moduleId))
        .limit(1);
      if (!module) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Module not found." });
      }
      const program = await requireCurrentEnrollment(
        module.programId,
        ctx.session.user.id,
      );
      if (program.enrollment.status !== "active") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "This attempt is complete." });
      }

      const moduleView = program.modules.find((item) => item.id === lesson.moduleId);
      if (!moduleView?.unlocked || !moduleView.lessons.some((item) => item.id === lesson.id)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Complete the previous module to unlock this lesson.",
        });
      }

      const [question] = await db
        .select()
        .from(questions)
        .where(and(eq(questions.id, input.questionId), eq(questions.lessonId, lesson.id)))
        .limit(1);
      const isSample = program.isSample;
      if (!question || (!isSample && question.status !== "published")) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Question not found." });
      }
      if (!question.options.some((option) => option.id === input.selectedOptionId)) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Choose one of the listed answers." });
      }

      const isCorrect = input.selectedOptionId === question.correctOptionId;
      await db
        .insert(answers)
        .values({
          userId: ctx.session.user.id,
          enrollmentId: program.enrollment.id,
          questionId: question.id,
          selectedOptionId: input.selectedOptionId,
          isCorrect,
        })
        .onConflictDoUpdate({
          target: [answers.enrollmentId, answers.questionId],
          set: {
            selectedOptionId: input.selectedOptionId,
            isCorrect,
            answeredAt: new Date(),
          },
        });

      const lessonQuestionRows = await db
        .select({ id: questions.id })
        .from(questions)
        .where(
          and(
            eq(questions.lessonId, lesson.id),
            ...(isSample ? [] : [eq(questions.status, "published")]),
          ),
        );
      const lessonQuestionIds = lessonQuestionRows.map((row) => row.id);
      const savedLessonAnswers = lessonQuestionIds.length
        ? await db
            .select({ questionId: answers.questionId })
            .from(answers)
            .where(
              and(
                eq(answers.enrollmentId, program.enrollment.id),
                inArray(answers.questionId, lessonQuestionIds),
              ),
            )
        : [];
      const lessonCompleted =
        lessonQuestionIds.length > 0 && savedLessonAnswers.length >= lessonQuestionIds.length;

      await db
        .insert(lessonProgress)
        .values({
          enrollmentId: program.enrollment.id,
          lessonId: lesson.id,
          status: lessonCompleted ? "completed" : "in_progress",
          lastQuestionId: question.id,
        })
        .onConflictDoUpdate({
          target: [lessonProgress.enrollmentId, lessonProgress.lessonId],
          set: {
            status: lessonCompleted ? "completed" : "in_progress",
            lastQuestionId: question.id,
          },
        });

      const updatedProgram = await getStudentProgram(program.id, ctx.session.user.id);
      const programCompleted = updatedProgram.isComplete;
      if (programCompleted) {
        await db
          .update(enrollments)
          .set({ status: "completed", completedAt: new Date() })
          .where(eq(enrollments.id, program.enrollment.id));
      }

      return {
        programId: program.id,
        isCorrect,
        correctOptionId: question.correctOptionId,
        lessonCompleted,
        programCompleted,
      };
    }),
});
