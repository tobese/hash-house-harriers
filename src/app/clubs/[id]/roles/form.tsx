"use client";

import { useActionState } from "react";

async function addRoleAction(
  _prev: { error?: string } | null,
  formData: FormData,
) {
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const clubId = formData.get("clubId") as string;

  if (!name) {
    return { error: "Role name is required" };
  }

  try {
    const res = await fetch(`/api/clubs/${clubId}/roles`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description }),
    });

    if (!res.ok) {
      const data = await res.json();
      return { error: data.error ?? "Failed to create role" };
    }

    window.location.reload();
    return null;
  } catch {
    return { error: "Something went wrong" };
  }
}

export function AddRoleForm({ clubId }: { clubId: string }) {
  const [state, formAction, pending] = useActionState(addRoleAction, null);

  return (
    <form action={formAction} className="flex items-start gap-2">
      <input type="hidden" name="clubId" value={clubId} />
      <div>
        <input
          name="name"
          type="text"
          required
          placeholder="Role name"
          className="block w-40 rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-hash focus:outline-none focus:ring-1 focus:ring-hash"
        />
        {state?.error && (
          <p className="mt-1 text-xs text-red-500">{state.error}</p>
        )}
      </div>
      <input
        name="description"
        type="text"
        placeholder="Description (optional)"
        className="block w-48 rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-hash focus:outline-none focus:ring-1 focus:ring-hash"
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-hash px-4 py-2 text-sm font-semibold text-white hover:bg-hash-dark disabled:opacity-50"
      >
        {pending ? "..." : "Add"}
      </button>
    </form>
  );
}
