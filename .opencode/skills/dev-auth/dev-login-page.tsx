/**
 * Reusable dev login page component.
 *
 * Props: users — array of { id, name, email, role, clubs? }
 * Renders a table of all users with "Login" buttons,
 * plus quick-role buttons at the top.
 */

"use client";

import { signIn } from "next-auth/react";

type UserRow = {
  id: string;
  name: string | null;
  email: string | null;
  isSuperadmin: boolean;
  role?: string;
  clubs?: { id: string; name: string; role: string }[];
};

export function DevLoginPage({ users }: { users: UserRow[] }) {
  async function loginAs(userId: string) {
    await signIn("dev-login", { userId, redirectTo: "/" });
  }

  // Quick-role buttons: find first user matching each role
  const superadmin = users.find((u) => u.isSuperadmin);
  const clubAdmin = users.find((u) => u.clubs?.some((c) => c.role === "club_admin"));
  const regularMember = users.find((u) => !u.isSuperadmin);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4">
        <h2 className="text-lg font-bold text-amber-800">Dev Mode</h2>
        <p className="mt-1 text-sm text-amber-600">
          Click any user to log in instantly. No password required.
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-3">
        {superadmin && (
          <button
            onClick={() => loginAs(superadmin.id)}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Login as Superadmin
          </button>
        )}
        {clubAdmin && (
          <button
            onClick={() => loginAs(clubAdmin.id)}
            className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
          >
            Login as Club Admin
          </button>
        )}
        {regularMember && (
          <button
            onClick={() => loginAs(regularMember.id)}
            className="rounded-lg bg-slate-600 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
          >
            Login as Member
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 text-left text-xs font-medium uppercase text-slate-500">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Clubs</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-900">
                  {user.name ?? "—"}
                </td>
                <td className="px-4 py-3 text-slate-500">{user.email}</td>
                <td className="px-4 py-3">
                  {user.isSuperadmin ? (
                    <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                      Superadmin
                    </span>
                  ) : user.role === "club_admin" ? (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                      Club Admin
                    </span>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                      Member
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">
                  {user.clubs?.map((c) => c.name).join(", ") ?? "—"}
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => loginAs(user.id)}
                    className="rounded bg-hash px-3 py-1.5 text-xs font-semibold text-white hover:bg-hash-dark"
                  >
                    Login
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {users.length === 0 && (
        <p className="py-12 text-center text-sm text-slate-400">
          No users found. Create one via the register page first.
        </p>
      )}
    </div>
  );
}
