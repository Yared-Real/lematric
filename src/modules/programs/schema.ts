import type { ContentStatus, LessonType } from "@/config";
import { CONTENT_STATUS_VALUES, LESSON_TYPE_VALUES } from "@/config";
import { z } from "zod";

export type ProgramStatusFilter = "all" | ContentStatus | "sample";

export const programStatusFilterOptions: {
  label: string;
  value: ProgramStatusFilter;
}[] = [
  { label: "All statuses", value: "all" },
  { label: "Draft", value: "draft" },
  { label: "Published", value: "published" },
  { label: "Dev / staging", value: "sample" },
];

export const createProgramSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Program title must be at least 2 characters.")
    .max(120, "Program title must be 120 characters or fewer."),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters.")
    .max(120, "Slug must be 120 characters or fewer.")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug may only contain lowercase letters, numbers, and hyphens.",
    ),
  description: z
    .string()
    .trim()
    .max(500, "Description must be 500 characters or fewer.")
    .optional()
    .nullable(),
  isSample: z.boolean().default(false),
  createDefaultModules: z.boolean().default(false),
});

export const updateProgramSchema = z.object({
  id: z.string().uuid("Invalid program ID."),
  title: z
    .string()
    .trim()
    .min(2, "Program title must be at least 2 characters.")
    .max(120, "Program title must be 120 characters or fewer."),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters.")
    .max(120, "Slug must be 120 characters or fewer.")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug may only contain lowercase letters, numbers, and hyphens.",
    ),
  description: z
    .string()
    .trim()
    .max(500, "Description must be 500 characters or fewer.")
    .optional()
    .nullable(),
  status: z.enum(CONTENT_STATUS_VALUES),
  isSample: z.boolean(),
  order: z.number().int().min(0).max(9999),
});

export const programIdSchema = z.object({
  id: z.string().uuid("Invalid program ID."),
});

export const createModuleSchema = z.object({
  programId: z.string().uuid("Invalid program ID."),
  year: z
    .number()
    .int()
    .min(1990, "Year must be 1990 or later.")
    .max(2100, "Year must be 2100 or earlier."),
  title: z
    .string()
    .trim()
    .min(2, "Module title must be at least 2 characters.")
    .max(120, "Module title must be 120 characters or fewer."),
});

export const updateModuleSchema = z.object({
  id: z.string().uuid("Invalid module ID."),
  year: z
    .number()
    .int()
    .min(1990, "Year must be 1990 or later.")
    .max(2100, "Year must be 2100 or earlier."),
  title: z
    .string()
    .trim()
    .min(2, "Module title must be at least 2 characters.")
    .max(120, "Module title must be 120 characters or fewer."),
  order: z.number().int().min(0).max(9999),
});

export const moduleIdSchema = z.object({
  id: z.string().uuid("Invalid module ID."),
});

export const setModuleStatusSchema = z.object({
  id: z.string().uuid("Invalid module ID."),
  status: z.enum(CONTENT_STATUS_VALUES),
});

export const createLessonSchema = z.object({
  moduleId: z.string().uuid("Invalid module ID."),
  title: z
    .string()
    .trim()
    .min(2, "Lesson title must be at least 2 characters.")
    .max(120, "Lesson title must be 120 characters or fewer."),
  topic: z
    .string()
    .trim()
    .min(2, "Topic must be at least 2 characters.")
    .max(80, "Topic must be 80 characters or fewer."),
  type: z.enum(LESSON_TYPE_VALUES),
});

export const updateLessonSchema = z.object({
  id: z.string().uuid("Invalid lesson ID."),
  title: z
    .string()
    .trim()
    .min(2, "Lesson title must be at least 2 characters.")
    .max(120, "Lesson title must be 120 characters or fewer."),
  topic: z
    .string()
    .trim()
    .min(2, "Topic must be at least 2 characters.")
    .max(80, "Topic must be 80 characters or fewer."),
  type: z.enum(LESSON_TYPE_VALUES),
});

export const lessonIdSchema = z.object({
  id: z.string().uuid("Invalid lesson ID."),
});

export const reorderLessonSchema = z.object({
  moduleId: z.string().uuid("Invalid module ID."),
  lessonId: z.string().uuid("Invalid lesson ID."),
  direction: z.enum(["up", "down"]),
});

export function slugifyTitle(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export function formatPaperYears(input: {
  isSample: boolean;
  moduleCount: number;
  minYear: number | null;
  maxYear: number | null;
}): string {
  const { isSample, moduleCount, minYear, maxYear } = input;
  if (moduleCount === 0) return "No modules yet";
  if (isSample) {
    return `${moduleCount} test ${moduleCount === 1 ? "module" : "modules"}`;
  }
  if (minYear !== null && maxYear !== null) {
    return minYear === maxYear ? String(minYear) : `${minYear}–${maxYear}`;
  }
  return `${moduleCount} ${moduleCount === 1 ? "module" : "modules"}`;
}

export type AdminProgramSummary = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  status: ContentStatus;
  isSample: boolean;
  order: number;
  moduleCount: number;
  publishedModuleCount: number;
  lessonCount: number;
  questionCount: number;
  needsReviewCount: number;
  minYear: number | null;
  maxYear: number | null;
};

export type AdminProgramLessonSummary = {
  id: string;
  moduleId: string;
  title: string;
  topic: string;
  type: LessonType;
  order: number;
  questionCount: number;
  needsReviewCount: number;
};

export type AdminProgramModuleDetail = {
  id: string;
  programId: string;
  year: number;
  title: string;
  order: number;
  status: ContentStatus;
  questionCount: number;
  needsReviewCount: number;
  draftCount: number;
  publishedCount: number;
  groupCount: number;
  lessons: AdminProgramLessonSummary[];
};
