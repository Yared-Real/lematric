"use client";

import DialogWrapper, {
  DialogFooterWrapper,
} from "@/components/custom/dialog-wrapper";
import Button from "@/components/custom/custom-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, type FormEvent } from "react";
import { useProgramMutations } from "../hooks";
import {
  createModuleSchema,
  updateModuleSchema,
  type AdminProgramModuleDetail,
} from "../schema";

type ModuleFormDialogProps = {
  programId: string;
  module: AdminProgramModuleDetail | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function ModuleFormBody({
  programId,
  module,
  onClose,
}: {
  programId: string;
  module: AdminProgramModuleDetail | null;
  onClose: () => void;
}) {
  const { createModule, updateModule } = useProgramMutations(programId);
  const isEditing = module !== null;

  const [year, setYear] = useState(module ? String(module.year) : "2015");
  const [title, setTitle] = useState(module?.title ?? "");
  const [order, setOrder] = useState(module ? String(module.order) : "1");
  const [formError, setFormError] = useState<string | null>(null);

  const isPending = createModule.isPending || updateModule.isPending;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const parsedYear = Number(year);
    const parsedOrder = Number(order);

    if (isEditing && module) {
      const parsed = updateModuleSchema.safeParse({
        id: module.id,
        year: parsedYear,
        title,
        order: parsedOrder,
      });

      if (!parsed.success) {
        setFormError(parsed.error.issues[0]?.message ?? "Check your input.");
        return;
      }

      try {
        await updateModule.mutateAsync(parsed.data);
        onClose();
      } catch (error) {
        if (error instanceof Error) setFormError(error.message);
      }
    } else {
      const parsed = createModuleSchema.safeParse({
        programId,
        year: parsedYear,
        title,
      });

      if (!parsed.success) {
        setFormError(parsed.error.issues[0]?.message ?? "Check your input.");
        return;
      }

      try {
        await createModule.mutateAsync(parsed.data);
        onClose();
      } catch (error) {
        if (error instanceof Error) setFormError(error.message);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col">
      <div className="space-y-4 px-6 py-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="module-year">Paper year</Label>
            <Input
              id="module-year"
              type="number"
              min={1990}
              max={2100}
              value={year}
              onChange={(event) => {
                setYear(event.target.value);
                if (!isEditing && !title.trim()) {
                  setTitle(`${event.target.value} UEE Paper`);
                }
              }}
              className="h-11 border-divider bg-study-paper"
              required
            />
          </div>

          {isEditing ? (
            <div className="space-y-1.5">
              <Label htmlFor="module-order">Order</Label>
              <Input
                id="module-order"
                type="number"
                min={0}
                value={order}
                onChange={(event) => setOrder(event.target.value)}
                className="h-11 border-divider bg-study-paper"
                required
              />
            </div>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="module-title">Module title</Label>
          <Input
            id="module-title"
            placeholder="e.g. Module 1 · 2015 UEE Paper"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="h-11 border-divider bg-study-paper"
            required
          />
        </div>

        {formError ? (
          <p className="text-sm text-destructive" role="alert">
            {formError}
          </p>
        ) : null}
      </div>

      <DialogFooterWrapper closeLabel="Cancel" closeDisabled={isPending}>
        <Button type="submit" isPending={isPending} className="font-semibold">
          {isPending ? "Saving…" : isEditing ? "Save module" : "Add module"}
        </Button>
      </DialogFooterWrapper>
    </form>
  );
}

export function ModuleFormDialog({
  programId,
  module,
  open,
  onOpenChange,
}: ModuleFormDialogProps) {
  const isEditing = module !== null;

  return (
    <DialogWrapper
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "Edit module" : "Add module"}
      description="Each module corresponds to one past paper year (e.g. 2015–2018)."
      className="sm:max-w-md"
      bodyClassName="p-0"
    >
      {open ? (
        <ModuleFormBody
          key={`${programId}-${module?.id ?? "new"}`}
          programId={programId}
          module={module}
          onClose={() => onOpenChange(false)}
        />
      ) : null}
    </DialogWrapper>
  );
}
