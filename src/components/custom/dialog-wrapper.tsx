"use client";

import Button from "@/components/custom/custom-button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type DialogWrapperProps = {
  open?: boolean;
  onOpen?: (open: boolean) => void;
  onOpenChange?: (open: boolean) => void;
  title?: string;
  description?: string;
  trigger?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  headerClassName?: string;
  showCloseButton?: boolean;
  raw?: boolean;
};

export default function DialogWrapper({
  open,
  onOpen,
  onOpenChange,
  title,
  description,
  trigger,
  children,
  className,
  bodyClassName,
  headerClassName,
  showCloseButton = true,
  raw,
}: DialogWrapperProps) {
  const handleOpenChange = onOpenChange ?? onOpen;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {trigger ? <DialogTrigger asChild>{trigger}</DialogTrigger> : null}
      <DialogContent
        showCloseButton={showCloseButton}
        className={cn(
          "flex max-h-[90vh] flex-col gap-0 overflow-hidden border border-divider bg-study-paper p-0 text-exam-ink sm:max-w-lg",
          className,
        )}
      >
        {raw ? (
          <>
            <DialogTitle className="sr-only">{title ?? "Dialog"}</DialogTitle>
            <DialogDescription className="sr-only">
              {description ?? "Dialog content"}
            </DialogDescription>
            <div className={cn("min-h-0 flex-1 overflow-y-auto", bodyClassName)}>
              {children}
            </div>
          </>
        ) : (
          <>
            <DialogHeader
              className={cn(
                "shrink-0 border-b border-divider px-6 py-5 pr-12 text-left",
                headerClassName,
              )}
            >
              <DialogTitle className="font-heading text-xl font-bold text-exam-ink">
                {title ?? "Details"}
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-text">
                {description ?? "Details panel"}
              </DialogDescription>
            </DialogHeader>
            <div
              className={cn(
                "min-h-0 flex-1 overflow-y-auto px-6 py-5",
                bodyClassName,
              )}
            >
              {children}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

type DialogFooterWrapperProps = {
  children?: ReactNode;
  closeLabel?: string;
  showClose?: boolean;
  closeDisabled?: boolean;
  className?: string;
};

export function DialogFooterWrapper({
  children,
  closeLabel = "Close",
  showClose = true,
  closeDisabled = false,
  className,
}: DialogFooterWrapperProps) {
  return (
    <DialogFooter
      className={cn(
        "m-0 mt-auto flex-row items-center justify-end gap-3 rounded-none border-t border-divider bg-quiet-mist/40 px-6 py-4",
        className,
      )}
    >
      {showClose ? (
        <DialogClose asChild>
          <Button type="button" variant="outline" disabled={closeDisabled}>
            {closeLabel}
          </Button>
        </DialogClose>
      ) : null}
      {children}
    </DialogFooter>
  );
}
