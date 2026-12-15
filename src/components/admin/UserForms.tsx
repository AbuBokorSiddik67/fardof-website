"use client";

import { useActionState } from "react";

import {
  createUserAction,
  updateRolePermissionsAction,
  updateUserAction,
} from "@/app/admin/(protected)/users/actions";
import { SubmitButton } from "@/components/admin/SubmitButton";
import {
  FieldError,
  inputClass,
  labelClass,
} from "@/components/admin/form-controls";
import type { AdminActionState } from "@/modules/shared/application/action-state";

interface RoleOption {
  name: string;
  label: string;
}

interface UserFormValues {
  id?: string;
  name: string;
  email: string;
  isActive: boolean;
  roleNames: string[];
}

interface UserFormProps {
  initial?: UserFormValues;
  roles: RoleOption[];
}

export function UserForm({ initial, roles }: UserFormProps) {
  const isEdit = Boolean(initial?.id);
  const [state, formAction] = useActionState<AdminActionState, FormData>(
    isEdit ? updateUserAction : createUserAction,
    { status: "idle" },
  );
  const fieldError = (name: string) => state.fieldErrors?.[name];

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {isEdit && initial?.id && (
        <input type="hidden" name="id" value={initial.id} />
      )}

      {state.status === "error" && state.message && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.message}
        </p>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="name" className={labelClass}>
            Name
          </label>
          <input
            id="name"
            name="name"
            required
            maxLength={100}
            defaultValue={initial?.name ?? ""}
            className={inputClass}
          />
          <FieldError id="user-name-error" errors={fieldError("name")} />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="off"
            defaultValue={initial?.email ?? ""}
            className={inputClass}
          />
          <FieldError id="user-email-error" errors={fieldError("email")} />
        </div>
      </div>

      <div>
        <label htmlFor="password" className={labelClass}>
          {isEdit ? "New password (leave blank to keep current)" : "Temporary password"}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required={!isEdit}
          maxLength={128}
          className={inputClass}
        />
        <p className="mt-1 text-xs text-slate-500">
          At least 12 characters with uppercase, lowercase, and a number.
        </p>
        <FieldError id="user-password-error" errors={fieldError("password")} />
      </div>

      <fieldset>
        <legend className={labelClass}>Roles</legend>
        <div className="flex flex-wrap gap-4">
          {roles.map((role) => (
            <label key={role.name} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="roleNames"
                value={role.name}
                defaultChecked={initial?.roleNames.includes(role.name) ?? false}
                className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
              />
              <span>{role.label}</span>
            </label>
          ))}
        </div>
        <FieldError id="user-roles-error" errors={fieldError("roleNames")} />
      </fieldset>

      {isEdit && (
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            name="isActive"
            defaultChecked={initial?.isActive ?? true}
            className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
          />
          <span>Account is active and allowed to sign in</span>
        </label>
      )}

      {state.status === "success" && state.message && (
        <p role="status" className="text-sm text-emerald-700">
          {state.message}
        </p>
      )}

      <SubmitButton
        label={isEdit ? "Save user" : "Create user"}
        pendingLabel="Saving user…"
      />
    </form>
  );
}

interface PermissionOption {
  key: string;
  description: string | null;
}

export function RolePermissionsForm({
  roleName,
  permissionKeys,
  permissions,
}: {
  roleName: string;
  permissionKeys: string[];
  permissions: PermissionOption[];
}) {
  const [state, formAction] = useActionState<AdminActionState, FormData>(
    updateRolePermissionsAction,
    { status: "idle" },
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="roleName" value={roleName} />
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
        {permissions.map((permission) => (
          <label
            key={permission.key}
            className="flex items-start gap-3 rounded-lg border border-slate-200 p-3 text-sm"
          >
            <input
              type="checkbox"
              name="permissionKeys"
              value={permission.key}
              defaultChecked={permissionKeys.includes(permission.key)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
            />
            <span>
              <span className="block font-mono text-xs font-semibold text-slate-900">
                {permission.key}
              </span>
              {permission.description && (
                <span className="mt-0.5 block text-xs text-slate-600">
                  {permission.description}
                </span>
              )}
            </span>
          </label>
        ))}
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

      <SubmitButton label="Save role permissions" pendingLabel="Saving…" />
    </form>
  );
}
