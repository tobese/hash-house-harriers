/**
 * Reusable dev toolbar component.
 *
 * Renders a sticky top banner showing the current user and role,
 * with a dropdown to impersonate any other user and a stop button.
 *
 * Requires: isDevMode() returns true, session includes isDevMode/impersonatorId
 */

"use client";

import { useState } from "react";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

type UserRow = {
  id: string;
  name: string | null;
  email: string | null;
  isSuperadmin: boolean;
};

export function DevToolbar({ allUsers }: { allUsers: UserRow[] }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  if (!session?.user?.isDevMode) return null;

  const isImpersonating = session.user.impersonating;
  const currentUser = session.user.name ?? session.user.email ?? "Unknown";

  async function impersonate(userId: string) {
    setOpen(false);
    await signIn("dev-login", {
      userId,
      impersonatorId: session.user.id,
      redirectTo: window.location.pathname,
    });
  }

  async function stopImpersonating() {
    if (!session.user.impersonatorId) return;
    setOpen(false);
    await signIn("dev-login", {
      userId: session.user.impersonatorId,
      redirectTo: window.location.pathname,
    });
  }

  return (
    <div className="sticky top-0 z-50 border-b border-amber-300 bg-amber-50 px-4 py-2 text-xs">
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="rounded bg-amber-200 px-2 py-0.5 font-bold text-amber-800">
            DEV
          </span>
          <span className="text-amber-900">
            {currentUser}
            {session.user.isSuperadmin && (
              <span className="ml-1 rounded bg-red-200 px-1.5 py-0.5 text-amber-800">
                superadmin
              </span>
            )}
            {isImpersonating && (
              <span className="ml-1 italic text-amber-600">(impersonating)</span>
            )}
          </span>
        </div>

        <div className="relative flex items-center gap-2">
          {isImpersonating && (
            <button
              onClick={stopImpersonating}
              className="rounded bg-amber-200 px-2 py-1 font-medium text-amber-800 hover:bg-amber-300"
            >
              Stop Impersonating
            </button>
          )}

          <div className="relative">
            <button
              onClick={() => setOpen(!open)}
              className="rounded bg-amber-200 px-2 py-1 font-medium text-amber-800 hover:bg-amber-300"
            >
              Impersonate ▼
            </button>
            {open && (
              <div className="absolute right-0 top-full z-50 mt-1 max-h-64 w-56 overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
                {allUsers
                  .filter((u) => u.id !== session.user.id)
                  .map((u) => (
                    <button
                      key={u.id}
                      onClick={() => impersonate(u.id)}
                      className="flex w-full items-center justify-between px-3 py-2 text-left text-xs hover:bg-slate-50"
                    >
                      <span>{u.name ?? u.email}</span>
                      {u.isSuperadmin && (
                        <span className="rounded bg-red-100 px-1 py-0.5 text-red-700">
                          SA
                        </span>
                      )}
                    </button>
                  ))}
                {allUsers.filter((u) => u.id !== session.user.id).length === 0 && (
                  <p className="p-3 text-xs text-slate-400">No other users</p>
                )}
              </div>
            )}
          </div>

          <a
            href="/dev-login"
            className="rounded bg-amber-200 px-2 py-1 font-medium text-amber-800 hover:bg-amber-300"
          >
            Dev Login
          </a>
        </div>
      </div>
    </div>
  );
}
