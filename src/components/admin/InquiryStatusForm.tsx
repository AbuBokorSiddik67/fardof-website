"use client";

import { useActionState } from "react";

import { inquiryStatusAction } from "@/app/admin/(protected)/inquiries/actions";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { labelClass, selectClass } from "@/components/admin/form-controls";
import { INQUIRY_STATUSES } from "@/modules/inquiries/domain/inquiry";
import type { AdminActionState } from "@/modules/shared/application/action-state";

function label(status: string): string {
  return status
    .split("_")
    .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
    .join(" ");
}

export function InquiryStatusForm({
  id,
  status,
}: {
  id: string;
  status: string;
}) {
  const [state, formAction] = useActionState<AdminActionState, FormData>(
    inquiryStatusAction,
    { status: "idle" },
  );

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="id" value={id} />
      <div>
        <label htmlFor="inquiry-status" className={labelClass}>
          Inquiry status
        </label>
        <select
          id="inquiry-status"
          name="status"
          defaultValue={status}
          className={selectClass}
        >
          {INQUIRY_STATUSES.map((option) => (
            <option key={option} value={option}>
              {label(option)}
            </option>
          ))}
        </select>
      </div>

      {state.status === "error" && state.message && (
        <p role="alert" className="text-sm text-red-700">
          {state.message}
        </p>
      )}
      {state.status === "success" && state.message && (
        <p role="status" className="text-sm text-emerald-700">
          {state.message}
        </p>
      )}

      <SubmitButton label="Update status" pendingLabel="Updating…" size="sm" />
    </form>
  );
}
