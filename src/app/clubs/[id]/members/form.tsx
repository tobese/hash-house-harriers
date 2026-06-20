"use client";

import { useActionState } from "react";

async function addMemberAction(
  _prev: { error?: string } | null,
  formData: FormData,
) {
  const clubId = formData.get("clubId") as string;
  const hashName = formData.get("hashName") as string;
  const realName = formData.get("realName") as string;
  const email = formData.get("email") as string;
  const role = formData.get("role") as string;

  if (!hashName) {
    return { error: "Hash name is required" };
  }

  try {
    const res = await fetch(`/api/clubs/${clubId}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hashName, realName: realName || undefined, email: email || undefined, role }),
    });

    if (!res.ok) {
      const data = await res.json();
      return { error: data.error ?? "Failed to add member" };
    }

    window.location.reload();
    return null;
  } catch {
    return { error: "Something went wrong" };
  }
}

export function AddMemberForm({ clubId }: { clubId: string }) {
  const [state, formAction, pending] = useActionState(addMemberAction, null);

  return (
    <details className="rounded-xl border border-slate-200 bg-white">
      <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
        Add Member
      </summary>
      <form action={formAction} className="border-t border-slate-100 p-4 space-y-3">
        <input type="hidden" name="clubId" value={clubId} />
        {state?.error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {state.error}
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700">Hash Name *</label>
            <input
              name="hashName"
              type="text"
              required
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-hash focus:outline-none focus:ring-1 focus:ring-hash"
              placeholder="e.g. Wandering Wombat"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Real Name</label>
            <input
              name="realName"
              type="text"
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-hash focus:outline-none focus:ring-1 focus:ring-hash"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700">Email</label>
            <input
              name="email"
              type="email"
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-hash focus:outline-none focus:ring-1 focus:ring-hash"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Club Role</label>
            <select
              name="role"
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-hash focus:outline-none focus:ring-1 focus:ring-hash"
            >
              <option value="member">Member</option>
              <option value="club_admin">Admin</option>
            </select>
          </div>
        </div>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-hash px-4 py-2 text-sm font-semibold text-white hover:bg-hash-dark disabled:opacity-50"
        >
          {pending ? "Adding..." : "Add Member"}
        </button>
      </form>
    </details>
  );
}
