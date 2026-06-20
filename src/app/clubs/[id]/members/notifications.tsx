"use client";

import { useOptimistic, useTransition } from "react";

export function NotificationToggle({
  membershipId,
  clubId,
  enabled,
  canToggle,
}: {
  membershipId: string;
  clubId: string;
  enabled: boolean;
  canToggle: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(enabled);

  async function toggle() {
    startTransition(async () => {
      setOptimistic(!optimistic);
      await fetch(`/api/clubs/${clubId}/members/${membershipId}/notifications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: !optimistic }),
      });
    });
  }

  if (!canToggle) {
    return (
      <span className={`text-xs ${optimistic ? "text-green-600" : "text-slate-300"}`}>
        {optimistic ? "On" : "Off"}
      </span>
    );
  }

  return (
    <button
      type="button"
      disabled={pending}
      onClick={toggle}
      className={`relative inline-flex h-5 w-9 items-center rounded-full transition ${optimistic ? "bg-hash" : "bg-slate-200"} ${pending ? "opacity-50" : ""}`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm transition ${optimistic ? "translate-x-4.5" : "translate-x-1"}`}
      />
    </button>
  );
}
