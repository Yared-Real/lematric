"use client";

import DialogWrapper, {
  DialogFooterWrapper,
} from "@/components/custom/dialog-wrapper";
import Dropdown from "@/components/custom/dropdown";
import Button from "@/components/custom/custom-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { LessonType } from "@/config";
import { useState, type FormEvent } from "react";
import { useProgramMutations } from "../hooks";
import {
  createLessonSchema,
  updateLessonSchema,
  type AdminProgramLessonSummary,
} from "../schema";

type LessonFormDialogProps = {
  programId: string;
  moduleId: string | null;
  lesson: AdminProgramLessonSummary | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const lessonTypeOptions = [
  { label: "Practice lesson", value: "practice" },
  { label: "Module quiz", value: "quiz" },
];

function LessonFormBody({
  programId,
  moduleId,
  lesson,
  onClose,
}: {
  programId: string;
  moduleId: string | null;
  lesson: AdminProgramLessonSummary | null;
  onClose: () => void;
}) {
  const { createLesson, updateLesson } = useProgramMutations(programId);
  const isEditing = lesson !== null;

  const [title, setTitle] = useState(lesson?.title ?? "");
  const [topic, setTopic] = useState(lesson?.topic ?? "");
  const [type, setType] = useState<LessonType>(lesson?.type ?? "practice");
  const [formError, setFormError] = useState<string | null>(null);

  const isPending = createLesson.isPending || updateLesson.isPending;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (isEditing && lesson) {
      const parsed = updateLessonSchema.safeParse({
        id: lesson.id,
        title,
        topic,
        type,
      });

      if (!parsed.success) {
        setFormError(parsed.error.issues[0]?.message ?? "Check your input.");
        return;
      }

      try {
        await updateLesson.mutateAsync(parsed.data);
        onClose();
      } catch (error) {
        if (error instanceof Error) setFormError(error.message);
      }
    } else if (moduleId) {
      const parsed = createLessonSchema.safeParse({
        moduleId,
        title,
        topic,
        type,
      });

      if (!parsed.success) {
        setFormError(parsed.error.issues[0]?.message ?? "Check your input.");
        return;
      }

      try {
        await createLesson.mutateAsync(parsed.data);
        onClose();
      } catch (error) {
        if (error instanceof Error) setFormError(error.message);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col">
      <div className="space-y-4 px-6 py-5">
        <div className="space-y-1.5">
          <Label htmlFor="lesson-title">Lesson title</Label>
          <Input
            id="lesson-title"
            placeholder="e.g. Grammar foundations"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="h-11 border-divider bg-study-paper"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="lesson-topic">Topic classification</Label>
          <Input
            id="lesson-topic"
            placeholder="e.g. Grammar, Reading comprehension, Analogies"
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            className="h-11 border-divider bg-study-paper"
            required
          />
        </div>

        <Dropdown
          label="Lesson type"
          options={lessonTypeOptions}
          value={type}
          onChange={(value) => setType(value as LessonType)}
          className="h-11"
        />

        {formError ? (
          <p className="text-sm text-destructive" role="alert">
            {formError}
          </p>
        ) : null}
      </div>

      <DialogFooterWrapper closeLabel="Cancel" closeDisabled={isPending}>
        <Button type="submit" isPending={isPending} className="font-semibold">
          {isPending ? "Saving…" : isEditing ? "Save lesson" : "Add lesson"}
        </Button>
      </DialogFooterWrapper>
    </form>
  );
}

export function LessonFormDialog({
  programId,
  moduleId,
  lesson,
  open,
  onOpenChange,
}: LessonFormDialogProps) {
  const isEditing = lesson !== null;

  return (
    <DialogWrapper
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "Edit lesson" : "Add lesson"}
      description="Group topic questions into focused 10–15 question lessons or a module quiz."
      className="sm:max-w-md"
      bodyClassName="p-0"
    >
      {open ? (
        <LessonFormBody
          key={`${moduleId ?? "none"}-${lesson?.id ?? "new"}`}
          programId={programId}
          moduleId={moduleId}
          lesson={lesson}
          onClose={() => onOpenChange(false)}
        />
      ) : null}
    </DialogWrapper>
  );
}
