"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CeremonySection({
  runId,
  clubId,
  ceremonies,
  members,
  isAdmin,
}: {
  runId: string;
  clubId: string;
  ceremonies: { person: { hashName: string } }[];
  members: { id: string; hashName: string }[];
  isAdmin: boolean;
}) {
  const router = useRouter();
  const [personId, setPersonId] = useState("");
  const [notes, setNotes] = useState("");
  const [pending, setPending] = useState(false);

  async function handleCeremony(e: React.FormEvent) {
    e.preventDefault();
    if (!personId || pending) return;
    setPending(true);
    try {
      await fetch(`/api/clubs/${clubId}/runs/${runId}/ceremony`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ personId, notes: notes || undefined }),
      });
      setPersonId("");
      setNotes("");
      router.refresh();
    } catch {
      // silently fail
    } finally {
      setPending(false);
    }
  }

  const alreadyCeremonied = new Set(
    ceremonies.map(() => true), // keyed below by member id
  );

  const available = members.filter(
    (m) => !ceremonies.some((c) => c.person.hashName === m.hashName),
  );

  return (
    <div className="mt-8">
      <h2 className="text-lg font-semibold text-slate-900">
        Ceremonies ({ceremonies.length})
      </h2>

      {isAdmin && available.length > 0 && (
        <form onSubmit={handleCeremony} className="mt-3 flex items-end gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-500">Member</label>
            <select
              value={personId}
              onChange={(e) => setPersonId(e.target.value)}
              className="mt-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"
              required
            >
              <option value="">Select member…</option>
              {available.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.hashName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500">Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Officially named"
              className="mt-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-hash px-4 py-2 text-sm font-medium text-white hover:bg-hash-dark disabled:opacity-50"
          >
            {pending ? "Saving…" : "Ceremony"}
          </button>
        </form>
      )}

      {ceremonies.length === 0 ? (
        <p className="mt-3 text-sm text-slate-400">No ceremonies recorded</p>
      ) : (
        <div className="mt-3 space-y-2">
          {ceremonies.map((c, i) => (
            <div
              key={i}
              className="flex items-center gap-2 rounded-lg border border-slate-100 bg-white px-4 py-3 text-sm"
            >
              <span className="font-medium text-slate-900">{c.person.hashName}</span>
              <span className="text-xs text-slate-400">ceremonied this run</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
