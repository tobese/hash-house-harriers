"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function CheckInForm({
  runId,
  clubId,
  members,
}: {
  runId: string;
  clubId: string;
  members: { id: string; hashName: string }[];
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [showGuest, setShowGuest] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [isVirgin, setIsVirgin] = useState(false);
  const [isWalker, setIsWalker] = useState(false);
  const [hashCashPaid, setHashCashPaid] = useState("");

  async function addAttendance(personId?: string) {
    setPending(true);
    setError(null);

    try {
      const body: Record<string, unknown> = {};
      if (personId) {
        body.personId = personId;
      } else {
        body.guestName = guestName;
      }
      body.isVirgin = isVirgin;
      body.isWalker = isWalker;
      if (hashCashPaid) body.hashCashPaid = parseFloat(hashCashPaid);

      const res = await fetch(`/api/clubs/${clubId}/runs/${runId}/attendance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Check-in failed");
      } else {
        setGuestName("");
        setIsVirgin(false);
        setIsWalker(false);
        setHashCashPaid("");
        router.refresh();
      }
    } catch {
      setError("Something went wrong");
    } finally {
      setPending(false);
    }
  }

  return (
    <details className="rounded-xl border border-slate-200 bg-white">
      <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
        Check in Attendee
      </summary>
      <div className="border-t border-slate-100 p-4 space-y-3">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        {!showGuest ? (
          <>
            <p className="text-xs font-medium text-slate-500">Members</p>
            <div className="grid grid-cols-2 gap-2">
              {members.map((m) => (
                <button
                  key={m.id}
                  onClick={() => addAttendance(m.id)}
                  disabled={pending}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-left hover:bg-slate-50 disabled:opacity-50"
                >
                  {m.hashName}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowGuest(true)}
              className="text-xs font-medium text-hash hover:underline"
            >
              + Add guest instead
            </button>
          </>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Guest Name *
              </label>
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                placeholder="e.g. John's friend"
              />
            </div>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={isVirgin}
                  onChange={(e) => setIsVirgin(e.target.checked)}
                  className="rounded border-slate-300 text-hash"
                />
                Virgin
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={isWalker}
                  onChange={(e) => setIsWalker(e.target.checked)}
                  className="rounded border-slate-300 text-hash"
                />
                Walker
              </label>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Hash Cash Paid ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={hashCashPaid}
                onChange={(e) => setHashCashPaid(e.target.value)}
                className="mt-1 block w-32 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => addAttendance()}
                disabled={pending || !guestName.trim()}
                className="rounded-lg bg-hash px-4 py-2 text-sm font-semibold text-white hover:bg-hash-dark disabled:opacity-50"
              >
                {pending ? "Adding..." : "Add Guest"}
              </button>
              <button
                onClick={() => setShowGuest(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
              >
                Back
              </button>
            </div>
          </div>
        )}
      </div>
    </details>
  );
}
