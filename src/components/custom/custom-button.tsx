import {
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";
import { VariantProps } from "class-variance-authority";
import { IconType } from "react-icons/lib";
import { RiLoader5Fill } from "react-icons/ri";
import { Button, buttonVariants } from "../ui/button";
import { cn } from "@/lib/utils";

const CustomButton = ({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  isPending = false,
  disabled,
  children,
  icon: Icon,
  primary,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  } & {
    isPending?: boolean;
    icon?: IconType | (() => React.ReactNode);
    primary?: boolean;
  }) => {
  const leadingContent = isPending ? (
    <RiLoader5Fill className="size-5 animate-spin" />
  ) : Icon ? (
    <Icon className="size-5" />
  ) : null;
  const buttonContent: ReactNode = asChild
    ? leadingContent && isValidElement(children)
      ? cloneElement(
          children as ReactElement<{ children?: ReactNode }>,
          {},
          leadingContent,
          (children as ReactElement<{ children?: ReactNode }>).props.children,
        )
      : children
    : (
        <>
          {leadingContent}
          {children}
        </>
      );

  return (
    <Button
      className={cn(
        primary &&
          "h-8 px-3 rounded-xl bg-transparent cursor-pointer bg-linear-to-tr! from-primary to-primary via-primary/60",
        className,
        isPending &&
          (variant == "destructive" ? "bg-red-200/25" : "bg-zinc-700/15"),
        variant == "destructive" && "border border-red-700/25",
      )}
      variant={variant}
      size={size}
      asChild={asChild}
      disabled={isPending || disabled}
      {...props}
    >
      {buttonContent}
    </Button>
  );
};

export default CustomButton;
