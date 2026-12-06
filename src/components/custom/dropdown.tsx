"use client";

import { useId } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type DropdownOption = {
  label: string;
  value: string;
  disabled?: boolean;
};

type DropdownProps = {
  options: readonly DropdownOption[];
  value?: string;
  label?: string;
  description?: string;
  name?: string;
  ariaLabel?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
};

export default function Dropdown({
  options,
  value,
  label,
  description,
  name,
  ariaLabel,
  onChange,
  placeholder = "Select an option",
  className,
  disabled,
}: DropdownProps) {
  const generatedId = useId();
  const selectId = name ?? generatedId;

  return (
    <div className="flex w-full flex-col gap-1.5">
      {label ? (
        <label htmlFor={selectId} className="text-sm font-medium">
          {label}
        </label>
      ) : null}
      <Select
        name={name}
        value={value}
        onValueChange={onChange}
        disabled={disabled}
      >
        <SelectTrigger
          id={selectId}
          aria-label={label ? undefined : ariaLabel}
          className={cn(
            "h-12 w-full justify-between rounded-lg border-divider bg-study-paper px-4 text-sm font-semibold",
            className,
          )}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent position="popper" align="start">
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {description ? (
        <span className="text-sm text-muted-text">{description}</span>
      ) : null}
    </div>
  );
}
