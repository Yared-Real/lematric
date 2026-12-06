"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useConfirmationModal } from "@/store/confirmation-modal";

export function ConfirmationModal() {
  const { isOpen, isLoading, options, close, confirm } =
    useConfirmationModal();

  if (!options) return null;

  return (
    <AlertDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <AlertDialogContent className="border border-divider bg-study-paper text-exam-ink sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-heading text-xl font-bold text-exam-ink">
            {options.title}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm text-muted-text">
            {options.description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="border-divider bg-quiet-mist/50">
          <AlertDialogCancel disabled={isLoading}>
            {options.cancelLabel ?? "Cancel"}
          </AlertDialogCancel>
          <AlertDialogAction
            variant={
              options.variant === "destructive" ? "destructive" : "default"
            }
            disabled={isLoading}
            onClick={(event) => {
              event.preventDefault();
              void confirm();
            }}
          >
            {isLoading ? "Working…" : (options.confirmLabel ?? "Confirm")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
