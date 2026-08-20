"use client";

import type { UserRole } from "@/lib/types";

export function RoleSelectForm({
  userId,
  currentRole,
  action,
}: {
  userId: string;
  currentRole: UserRole;
  action: (userId: string, formData: FormData) => void;
}) {
  return (
    <form
      action={action.bind(null, userId)}
      onChange={(e) => e.currentTarget.requestSubmit()}
    >
      <select
        name="role"
        defaultValue={currentRole}
        className="bg-surface-container-low text-on-surface font-body-sm text-body-sm rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-secondary/50 cursor-pointer"
      >
        <option value="student">Student</option>
        <option value="faculty">Faculty</option>
        <option value="admin">Admin</option>
      </select>
    </form>
  );
}
