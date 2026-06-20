"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function CheckInButton({
  runId,
  clubId,
  personId,
  hashName,
  checkedIn,
}: {
  runId: string;
  clubId: string;
  personId: string;
  hashName: string;
  checkedIn: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function toggle() {
    startTransition(async () => {
      if (checkedIn) {
        await fetch(`/api/clubs/${clubId}/runs/${runId}/checkin`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ personId }),
        });
      } else {
        await fetch(`/api/clubs/${clubId}/runs/${runId}/checkin`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ personId }),
        });
      }
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      className={`w-full rounded-lg px-4 py-3 text-left text-sm font-medium transition ${
        checkedIn
          ? "bg-green-50 text-green-700 ring-1 ring-green-300"
          : "bg-slate-50 text-slate-600 hover:bg-hash/5 hover:text-hash ring-1 ring-slate-200"
      } ${pending ? "opacity-50" : ""}`}
    >
      <span className="flex items-center justify-between">
        <span>{hashName}</span>
        <span className="text-xs">
          {checkedIn ? "Checked in" : pending ? "..." : "Check in"}
        </span>
      </span>
    </button>
  );
}
