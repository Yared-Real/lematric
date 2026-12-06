import type { QuestionStatus } from "@/config";
import { QUESTION_STATUS_VALUES } from "@/config";
import { extractYouTubeId } from "@/components/custom/video-embed";
import { z } from "zod";

export type QuestionStatusFilter = "all" | QuestionStatus;

export const questionStatusFilterOptions: {
  label: string;
  value: QuestionStatusFilter;
}[] = [
  { label: "All review statuses", value: "all" },
  { label: "Needs review", value: "needs_review" },
  { label: "Draft", value: "draft" },
  { label: "Published", value: "published" },
];

export const questionDifficultyOptions = [
  { label: "Foundational", value: "foundational" },
  { label: "Intermediate", value: "intermediate" },
  { label: "Advanced", value: "advanced" },
] as const;

export const questionOptionSchema = z.object({
  id: z.string().trim().min(1, "Choice ID is required."),
  text_md: z.string().trim().min(1, "Choice text cannot be empty."),
});

const questionPayloadBaseSchema = z.object({
  moduleId: z.string().uuid("Invalid module ID."),
  lessonId: z.string().uuid("Invalid lesson ID.").nullable().optional(),
  groupId: z.string().uuid("Invalid group ID.").nullable().optional(),
  sourceLabel: z
    .string()
    .trim()
    .min(1, "Source label is required.")
    .max(100, "Source label must be 100 characters or fewer."),
  sourceNumber: z
    .number()
    .int("Source number must be a whole number.")
    .min(1, "Source number must be at least 1.")
    .max(9999),
  topic: z
    .string()
    .trim()
    .min(1, "Topic is required.")
    .max(80, "Topic must be 80 characters or fewer."),
  difficulty: z
    .string()
    .trim()
    .min(1, "Difficulty is required.")
    .max(40, "Difficulty must be 40 characters or fewer."),
  bodyMd: z
    .string()
    .trim()
    .min(1, "Question body is required.")
    .max(15000, "Question body is too long."),
  options: z
    .array(questionOptionSchema)
    .min(2, "Provide at least 2 answer choices.")
    .max(6, "A maximum of 6 answer choices is supported."),
  correctOptionId: z.string().trim().min(1, "Select the correct answer."),
  explanationMd: z.string().max(25000, "Explanation is too long."),
  videoUrl: z.string().trim().nullable().optional(),
  status: z.enum(QUESTION_STATUS_VALUES),
  order: z.number().int().min(0).max(9999),
  groupStimulusMd: z.string().max(25000).optional(),
});

function validateQuestionPayload<
  T extends z.infer<typeof questionPayloadBaseSchema>,
>(data: T, ctx: z.RefinementCtx) {
  const optionIds = new Set(data.options.map((opt) => opt.id));
  if (optionIds.size !== data.options.length) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Each answer choice must have a unique ID.",
      path: ["options"],
    });
  }

  if (!optionIds.has(data.correctOptionId)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Correct answer must match one of the choices.",
      path: ["correctOptionId"],
    });
  }

  if (data.videoUrl && data.videoUrl.trim().length > 0) {
    if (!extractYouTubeId(data.videoUrl)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Enter a valid YouTube URL (e.g. https://youtube.com/watch?v=...).",
        path: ["videoUrl"],
      });
    }
  }
}

export const createQuestionSchema =
  questionPayloadBaseSchema.superRefine(validateQuestionPayload);

export const updateQuestionSchema = questionPayloadBaseSchema
  .extend({
    id: z.string().uuid("Invalid question ID."),
  })
  .superRefine(validateQuestionPayload);

export const questionIdSchema = z.object({
  id: z.string().uuid("Invalid question ID."),
});

export const listQuestionsSchema = z.object({
  moduleId: z.string().uuid("Invalid module ID.").optional(),
  status: z.enum(["all", ...QUESTION_STATUS_VALUES]).default("all"),
  lessonId: z.string().uuid("Invalid lesson ID.").optional(),
  search: z.string().trim().max(120).optional(),
});

export const createQuestionGroupSchema = z.object({
  moduleId: z.string().uuid("Invalid module ID."),
  lessonId: z.string().uuid("Invalid lesson ID.").nullable().optional(),
  stimulusMd: z
    .string()
    .trim()
    .min(1, "Stimulus content is required.")
    .max(25000, "Stimulus content is too long."),
});

export const updateQuestionGroupSchema = z.object({
  id: z.string().uuid("Invalid group ID."),
  lessonId: z.string().uuid("Invalid lesson ID.").nullable().optional(),
  stimulusMd: z
    .string()
    .trim()
    .min(1, "Stimulus content is required.")
    .max(25000, "Stimulus content is too long."),
});

export const groupIdSchema = z.object({
  id: z.string().uuid("Invalid group ID."),
});

export const modulePreviewSchema = z.object({
  moduleId: z.string().uuid("Invalid module ID."),
});

export function formatOptionLetter(index: number): string {
  return String.fromCharCode(65 + index);
}

export function countWords(text: string): number {
  const cleaned = text
    .replace(/:::[a-z]+(\{[^}]*\})?/gi, " ")
    .replace(/:::/g, " ")
    .replace(/\$\$[\s\S]*?\$\$/g, " math ")
    .replace(/\$[^$\n]+\$/g, " math ")
    .replace(/[*_`#+~>|[\]()-]/g, " ")
    .trim();

  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

export function stripMarkdownPreview(md: string, maxLength = 46): string {
  const cleaned = md
    .replace(/:::[a-z]+(\{[^}]*\})?/gi, "")
    .replace(/:::/g, "")
    .replace(/\+\+([^+]+)\+\+/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\$\$?([^$]+)\$\$?/g, "$1")
    .replace(/\|/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (cleaned.length <= maxLength) return cleaned;
  return `${cleaned.slice(0, maxLength - 1).trimEnd()}…`;
}
