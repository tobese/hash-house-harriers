"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function NewRunForm({
  clubId,
  members,
}: {
  clubId: string;
  members: { id: string; hashName: string }[];
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);

    const formData = new FormData(e.currentTarget);
    const title = formData.get("title") as string;
    const date = formData.get("date") as string;
    const startTime = formData.get("startTime") as string;
    const startLocation = formData.get("startLocation") as string;
    const endLocation = formData.get("endLocation") as string;
    const description = formData.get("description") as string;
    const hashCashAmount = formData.get("hashCashAmount") as string;
    const hareIds = formData.getAll("hareIds") as string[];
    const notifyMembers = formData.get("notifyMembers") === "on";

    if (!date) {
      setError("Date is required");
      setPending(false);
      return;
    }

    try {
      const res = await fetch(`/api/clubs/${clubId}/runs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title || undefined,
          date,
          startTime: startTime || undefined,
          startLocation: startLocation || undefined,
          endLocation: endLocation || undefined,
          description: description || undefined,
          hashCashAmount: hashCashAmount ? parseFloat(hashCashAmount) : undefined,
          hareIds,
          notifyMembers,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Failed to create run");
        setPending(false);
        return;
      }

      router.push(`/clubs/${clubId}`);
    } catch {
      setError("Something went wrong");
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="title" className="block text-sm font-medium text-slate-700">
          Title (optional)
        </label>
        <input
          id="title"
          name="title"
          type="text"
          className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-hash focus:outline-none focus:ring-1 focus:ring-hash"
          placeholder='e.g. "The Full Moon Hash"'
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="date" className="block text-sm font-medium text-slate-700">
            Date *
          </label>
          <input
            id="date"
            name="date"
            type="date"
            required
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-hash focus:outline-none focus:ring-1 focus:ring-hash"
          />
        </div>
        <div>
          <label htmlFor="startTime" className="block text-sm font-medium text-slate-700">
            Time
          </label>
          <input
            id="startTime"
            name="startTime"
            type="time"
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-hash focus:outline-none focus:ring-1 focus:ring-hash"
          />
        </div>
      </div>

      <div>
        <label htmlFor="startLocation" className="block text-sm font-medium text-slate-700">
          Start Location
        </label>
        <input
          id="startLocation"
          name="startLocation"
          type="text"
          className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-hash focus:outline-none focus:ring-1 focus:ring-hash"
          placeholder="Where the hash begins"
        />
      </div>

      <div>
        <label htmlFor="endLocation" className="block text-sm font-medium text-slate-700">
          End Location (on-after)
        </label>
        <input
          id="endLocation"
          name="endLocation"
          type="text"
          className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-hash focus:outline-none focus:ring-1 focus:ring-hash"
          placeholder="Where the circle and drinking happens"
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-slate-700">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-hash focus:outline-none focus:ring-1 focus:ring-hash"
          placeholder="Trail details, theme, etc."
        />
      </div>

      <div>
        <label htmlFor="hashCashAmount" className="block text-sm font-medium text-slate-700">
          Hash Cash ($)
        </label>
        <input
          id="hashCashAmount"
          name="hashCashAmount"
          type="number"
          step="0.01"
          min="0"
          className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-hash focus:outline-none focus:ring-1 focus:ring-hash"
          placeholder="0.00"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Hares</label>
        <p className="mt-1 text-xs text-slate-400">Select one or more hares</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {members.map((m) => (
            <label
              key={m.id}
              className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50"
            >
              <input
                type="checkbox"
                name="hareIds"
                value={m.id}
                className="rounded border-slate-300 text-hash focus:ring-hash"
              />
              {m.hashName}
            </label>
          ))}
        </div>
      </div>

      <label className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-3 text-sm">
        <input
          type="checkbox"
          name="notifyMembers"
          className="rounded border-slate-300 text-hash focus:ring-hash"
        />
        <span>
          <span className="font-medium text-slate-700">Notify members</span>
          <span className="ml-1 text-slate-400">
            (email members with notifications enabled)
          </span>
        </span>
      </label>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-hash px-4 py-2 text-sm font-semibold text-white hover:bg-hash-dark disabled:opacity-50"
      >
        {pending ? "Creating..." : "Create Run"}
      </button>
    </form>
  );
}
