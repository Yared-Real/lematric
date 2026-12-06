import {
  CONTENT_STATUS_VALUES,
  ENROLLMENT_STATUS_VALUES,
  LESSON_PROGRESS_STATUS_VALUES,
  LESSON_TYPE_VALUES,
  QUESTION_STATUS_VALUES,
  USER_ROLE_VALUES,
} from "@/config/enums";
import type { QuestionOption } from "@/config/schema-types";
import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", USER_ROLE_VALUES);
export const contentStatusEnum = pgEnum(
  "content_status",
  CONTENT_STATUS_VALUES,
);
export const lessonTypeEnum = pgEnum("lesson_type", LESSON_TYPE_VALUES);
export const questionStatusEnum = pgEnum(
  "question_status",
  QUESTION_STATUS_VALUES,
);
export const enrollmentStatusEnum = pgEnum(
  "enrollment_status",
  ENROLLMENT_STATUS_VALUES,
);
export const lessonProgressStatusEnum = pgEnum(
  "lesson_progress_status",
  LESSON_PROGRESS_STATUS_VALUES,
);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name"),
  avatarUrl: text("avatar_url"),
  role: userRoleEnum("role").notNull().default("student"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const programs = pgTable("programs", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description"),
  status: contentStatusEnum("status").notNull().default("draft"),
  isSample: boolean("is_sample").notNull().default(false),
  order: integer("order").notNull().default(0),
});

export const modules = pgTable(
  "modules",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    programId: uuid("program_id")
      .notNull()
      .references(() => programs.id, { onDelete: "cascade" }),
    year: integer("year").notNull(),
    title: text("title").notNull(),
    order: integer("order").notNull().default(0),
    status: contentStatusEnum("status").notNull().default("draft"),
  },
  (table) => ({
    programYearUnique: uniqueIndex("modules_program_year_unique").on(
      table.programId,
      table.year,
    ),
  }),
);

export const lessons = pgTable(
  "lessons",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    moduleId: uuid("module_id")
      .notNull()
      .references(() => modules.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    topic: text("topic").notNull(),
    type: lessonTypeEnum("type").notNull().default("practice"),
    order: integer("order").notNull().default(0),
  },
  (table) => ({
    moduleOrderUnique: uniqueIndex("lessons_module_order_unique").on(
      table.moduleId,
      table.order,
    ),
  }),
);

export const questionGroups = pgTable("question_groups", {
  id: uuid("id").defaultRandom().primaryKey(),
  moduleId: uuid("module_id")
    .notNull()
    .references(() => modules.id, { onDelete: "cascade" }),
  lessonId: uuid("lesson_id").references(() => lessons.id, {
    onDelete: "set null",
  }),
  stimulusMd: text("stimulus_md").notNull(),
});

export const questions = pgTable("questions", {
  id: uuid("id").defaultRandom().primaryKey(),
  moduleId: uuid("module_id")
    .notNull()
    .references(() => modules.id, { onDelete: "cascade" }),
  sourceLabel: text("source_label").notNull(),
  sourceNumber: integer("source_number").notNull(),
  lessonId: uuid("lesson_id").references(() => lessons.id, {
    onDelete: "set null",
  }),
  groupId: uuid("group_id").references(() => questionGroups.id, {
    onDelete: "set null",
  }),
  topic: text("topic").notNull(),
  difficulty: text("difficulty").notNull(),
  bodyMd: text("body_md").notNull(),
  options: jsonb("options").$type<QuestionOption[]>().notNull(),
  correctOptionId: text("correct_option_id").notNull(),
  explanationMd: text("explanation_md").notNull().default(""),
  videoUrl: text("video_url"),
  status: questionStatusEnum("status").notNull().default("draft"),
  order: integer("order").notNull().default(0),
});

export const enrollments = pgTable(
  "enrollments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    programId: uuid("program_id")
      .notNull()
      .references(() => programs.id, { onDelete: "cascade" }),
    attempt: integer("attempt").notNull().default(1),
    status: enrollmentStatusEnum("status").notNull().default("active"),
    startedAt: timestamp("started_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (table) => ({
    userProgramAttemptUnique: uniqueIndex(
      "enrollments_user_program_attempt_unique",
    ).on(table.userId, table.programId, table.attempt),
  }),
);

export const lessonProgress = pgTable(
  "lesson_progress",
  {
    enrollmentId: uuid("enrollment_id")
      .notNull()
      .references(() => enrollments.id, { onDelete: "cascade" }),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    status: lessonProgressStatusEnum("status").notNull().default("in_progress"),
    lastQuestionId: uuid("last_question_id").references(() => questions.id, {
      onDelete: "set null",
    }),
  },
  (table) => ({
    enrollmentLessonPk: primaryKey({
      columns: [table.enrollmentId, table.lessonId],
    }),
  }),
);

export const answers = pgTable(
  "answers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    enrollmentId: uuid("enrollment_id")
      .notNull()
      .references(() => enrollments.id, { onDelete: "cascade" }),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    selectedOptionId: text("selected_option_id").notNull(),
    isCorrect: boolean("is_correct").notNull(),
    answeredAt: timestamp("answered_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    enrollmentQuestionUnique: uniqueIndex(
      "answers_enrollment_question_unique",
    ).on(table.enrollmentId, table.questionId),
  }),
);

