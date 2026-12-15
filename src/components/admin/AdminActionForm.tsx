"use client";

import { useActionState } from "react";

import { SubmitButton } from "@/components/admin/SubmitButton";
import type { AdminActionState } from "@/modules/shared/application/action-state";
import type { ButtonSize, ButtonVariant } from "@/components/ui";

interface AdminActionFormProps {
  action: (
    state: AdminActionState,
    formData: FormData,
  ) => Promise<AdminActionState>;
  hiddenFields?: Record<string, string>;
  label: string;
  pendingLabel?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  confirmMessage?: string;
  className?: string;
  disabled?: boolean;
}

/**
 * Small progressive-enhancement form for row-level CMS actions (publish,
 * archive, reorder, status changes). The action itself always re-checks
 * authentication and authorization on the server.
 */
export function AdminActionForm({
  action,
  hiddenFields = {},
  label,
  pendingLabel = "Saving…",
  variant = "outline",
  size = "sm",
  confirmMessage,
  className = "",
  disabled = false,
}: AdminActionFormProps) {
  const [state, formAction] = useActionState(action, { status: "idle" });

  return (
    <form
      action={formAction}
      className={`inline-flex flex-col gap-1 ${className}`.trim()}
      onSubmit={(event) => {
        if (confirmMessage && !window.confirm(confirmMessage)) {
          event.preventDefault();
        }
      }}
    >
      {Object.entries(hiddenFields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <SubmitButton
        label={label}
        pendingLabel={pendingLabel}
        variant={variant}
        size={size}
        disabled={disabled}
      />
      {state.status === "error" && state.message && (
        <p role="alert" className="max-w-xs text-xs text-red-700">
          {state.message}
        </p>
      )}
      {state.status === "success" && state.message && (
        <p role="status" className="max-w-xs text-xs text-emerald-700">
          {state.message}
        </p>
      )}
    </form>
  );
}
