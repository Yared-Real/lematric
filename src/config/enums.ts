export const USER_ROLE_VALUES = ["student", "admin"] as const;
export type UserRole = (typeof USER_ROLE_VALUES)[number];

export const CONTENT_STATUS_VALUES = ["draft", "published"] as const;
export type ContentStatus = (typeof CONTENT_STATUS_VALUES)[number];

export const LESSON_TYPE_VALUES = ["practice", "quiz"] as const;
export type LessonType = (typeof LESSON_TYPE_VALUES)[number];

export const QUESTION_STATUS_VALUES = [
  "draft",
  "needs_review",
  "published",
] as const;
export type QuestionStatus = (typeof QUESTION_STATUS_VALUES)[number];

export const ENROLLMENT_STATUS_VALUES = ["active", "completed", "retaken"] as const;
export type EnrollmentStatus = (typeof ENROLLMENT_STATUS_VALUES)[number];

export const LESSON_PROGRESS_STATUS_VALUES = [
  "in_progress",
  "completed",
] as const;
export type LessonProgressStatus =
  (typeof LESSON_PROGRESS_STATUS_VALUES)[number];
