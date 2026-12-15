"use client";

import { useFormStatus } from "react-dom";

import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui";

interface SubmitButtonProps {
  label: string;
  pendingLabel?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  disabled?: boolean;
}

export function SubmitButton({
  label,
  pendingLabel = "Saving…",
  variant = "primary",
  size = "md",
  className = "",
  disabled = false,
}: SubmitButtonProps) {
  const { pending } = useFormStatus();
  const isDisabled = pending || disabled;

  return (
    <Button
      type="submit"
      variant={variant}
      size={size}
      className={className}
      disabled={isDisabled}
      aria-busy={pending}
    >
      {pending ? pendingLabel : label}
    </Button>
  );
}
