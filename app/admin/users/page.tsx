import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";
import { updateUserRole } from "@/app/admin/actions";
import { RoleSelectForm } from "@/components/role-select-form";

const ROLE_BADGE: Record<string, string> = {
  admin: "bg-primary-container text-on-primary-container",
  faculty: "bg-secondary-container text-on-secondary-container",
  student: "bg-surface-container-high text-on-surface-variant",
};

export default async function AdminUsersPage() {
  const supabase = await createClient();
  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <>
      <h1 className="font-heading text-headline-xl text-on-background">Users</h1>

      <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low text-on-surface-variant font-label-md text-label-md uppercase tracking-wider">
                <th className="p-4 font-semibold">Name</th>
                <th className="p-4 font-semibold">Email</th>
                <th className="p-4 font-semibold">Role</th>
                <th className="p-4 font-semibold text-right">Change Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30 text-on-surface font-body-sm text-body-sm">
              {(profiles as Profile[] | null)?.map((p) => (
                <tr key={p.id} className="hover:bg-surface-container-low/50 transition-colors">
                  <td className="p-4 font-semibold">{p.full_name || "—"}</td>
                  <td className="p-4 text-on-surface-variant">{p.email}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${ROLE_BADGE[p.role]}`}>
                      {p.role}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end">
                      <RoleSelectForm userId={p.id} currentRole={p.role} action={updateUserRole} />
                    </div>
                  </td>
                </tr>
              ))}
              {(!profiles || profiles.length === 0) && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-on-surface-variant">
                    No users yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
