"use client";

import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import Button from "@/components/custom/custom-button";

type SheetWrapperProps = {
  side?: "bottom" | "left" | "right";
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
  noBottom?: boolean;
  raw?: boolean;
};

export default function SheetWrapper({
  side = "right",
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
  noBottom,
  raw,
}: SheetWrapperProps) {
  const isMobile = useIsMobile();
  const handleOpenChange = onOpenChange ?? onOpen;
  const resolvedSide = isMobile && side === "right" && !noBottom ? "bottom" : side;

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      {trigger ? <SheetTrigger asChild>{trigger}</SheetTrigger> : null}
      <SheetContent
        side={resolvedSide}
        className={cn(
          "gap-0 overflow-hidden border-divider bg-study-paper text-exam-ink",
          resolvedSide === "right" && "w-full sm:max-w-lg",
          resolvedSide === "bottom" && "max-h-[90vh] min-h-[70vh] rounded-t-2xl",
          className,
        )}
      >
        {raw ? (
          <>
            <SheetTitle className="sr-only">{title ?? "Details"}</SheetTitle>
            <SheetDescription className="sr-only">
              {description ?? "Details panel"}
            </SheetDescription>
            <div className={cn("min-h-0 flex-1 overflow-y-auto", bodyClassName)}>
              {children}
            </div>
          </>
        ) : (
          <>
            <SheetHeader
              className={cn(
                "shrink-0 border-b border-divider px-6 py-5 text-left",
                headerClassName,
              )}
            >
              <SheetTitle className="font-heading text-xl font-bold text-exam-ink">
                {title ?? "Details"}
              </SheetTitle>
              <SheetDescription className="text-sm text-muted-text">
                {description ?? "Details panel"}
              </SheetDescription>
            </SheetHeader>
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
      </SheetContent>
    </Sheet>
  );
}

type SheetFooterWrapperProps = {
  children?: ReactNode;
  closeLabel?: string;
  showClose?: boolean;
  className?: string;
};

export function SheetFooterWrapper({
  children,
  closeLabel = "Close",
  showClose = true,
  className,
}: SheetFooterWrapperProps) {
  return (
    <SheetFooter
      className={cn(
        "mt-auto flex-row items-center justify-end gap-3 border-t border-divider px-6 py-4",
        className,
      )}
    >
      {showClose ? (
        <SheetClose asChild>
          <Button type="button" variant="outline">
            {closeLabel}
          </Button>
        </SheetClose>
      ) : null}
      {children}
    </SheetFooter>
  );
}
