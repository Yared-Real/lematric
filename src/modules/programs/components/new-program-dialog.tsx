"use client";

import DialogWrapper, {
  DialogFooterWrapper,
} from "@/components/custom/dialog-wrapper";
import Button from "@/components/custom/custom-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useState, type FormEvent } from "react";
import { useProgramMutations } from "../hooks";
import { createProgramSchema, slugifyTitle } from "../schema";

type NewProgramDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (programId: string) => void;
};

function NewProgramFormBody({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated?: (programId: string) => void;
}) {
  const { createProgram } = useProgramMutations();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [description, setDescription] = useState("");
  const [isSample, setIsSample] = useState(false);
  const [createDefaultModules, setCreateDefaultModules] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!slugTouched) {
      setSlug(slugifyTitle(value));
    }
    setFormError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const parsed = createProgramSchema.safeParse({
      title,
      slug,
      description: description || null,
      isSample,
      createDefaultModules: isSample ? false : createDefaultModules,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Check your input.");
      return;
    }

    try {
      const created = await createProgram.mutateAsync(parsed.data);
      onClose();
      onCreated?.(created.id);
    } catch (error) {
      if (error instanceof Error) {
        setFormError(error.message);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col">
      <div className="space-y-4 px-6 py-5">
        <div className="space-y-1.5">
          <Label htmlFor="program-title">Program title</Label>
          <Input
            id="program-title"
            placeholder="e.g. English Matric Accelerator"
            value={title}
            onChange={(event) => handleTitleChange(event.target.value)}
            className="h-11 border-divider bg-study-paper"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="program-slug">URL slug</Label>
          <Input
            id="program-slug"
            placeholder="e.g. english-matric-accelerator"
            value={slug}
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(slugifyTitle(event.target.value));
              setFormError(null);
            }}
            className="h-11 border-divider bg-study-paper font-mono text-sm"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="program-description">Description</Label>
          <Textarea
            id="program-description"
            placeholder="Short summary shown to students on the dashboard..."
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
            className="border-divider bg-study-paper"
          />
        </div>

        <div className="space-y-3 rounded-xl border border-divider bg-quiet-mist/50 p-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <Label htmlFor="program-is-sample" className="font-semibold">
                Dev / staging sample program
              </Label>
              <p className="text-xs text-muted-text">
                Flagged as test content; hidden from production students.
              </p>
            </div>
            <Switch
              id="program-is-sample"
              checked={isSample}
              onCheckedChange={setIsSample}
            />
          </div>

          {!isSample ? (
            <div className="flex items-center justify-between gap-4 border-t border-divider/70 pt-3">
              <div>
                <Label
                  htmlFor="program-default-modules"
                  className="font-semibold"
                >
                  Create 2015–2018 modules
                </Label>
                <p className="text-xs text-muted-text">
                  Pre-populate one draft module per UEE paper year.
                </p>
              </div>
              <Switch
                id="program-default-modules"
                checked={createDefaultModules}
                onCheckedChange={setCreateDefaultModules}
              />
            </div>
          ) : null}
        </div>

        {formError ? (
          <p className="text-sm text-destructive" role="alert">
            {formError}
          </p>
        ) : null}
      </div>

      <DialogFooterWrapper
        closeLabel="Cancel"
        closeDisabled={createProgram.isPending}
      >
        <Button
          type="submit"
          className="font-semibold"
          isPending={createProgram.isPending}
        >
          {createProgram.isPending ? "Creating…" : "Create program"}
        </Button>
      </DialogFooterWrapper>
    </form>
  );
}

export function NewProgramDialog({
  open,
  onOpenChange,
  onCreated,
}: NewProgramDialogProps) {
  return (
    <DialogWrapper
      open={open}
      onOpenChange={onOpenChange}
      title="New program"
      description="Create a structured exam-prep program. New programs start in draft until reviewed."
      className="sm:max-w-lg"
      bodyClassName="p-0"
    >
      {open ? (
        <NewProgramFormBody
          onClose={() => onOpenChange(false)}
          onCreated={onCreated}
        />
      ) : null}
    </DialogWrapper>
  );
}
