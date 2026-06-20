"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function ReportForm({
  runId,
  clubId,
  existingContent,
}: {
  runId: string;
  clubId: string;
  existingContent?: string;
}) {
  const router = useRouter();
  const [content, setContent] = useState(existingContent ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);

    try {
      const res = await fetch(`/api/clubs/${clubId}/runs/${runId}/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Failed to save report");
      } else {
        router.refresh();
      }
    } catch {
      setError("Something went wrong");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={4}
        className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        placeholder="Write the hash trash report..."
        required
      />
      <button
        type="submit"
        disabled={pending || !content.trim()}
        className="rounded-lg bg-hash px-4 py-2 text-sm font-semibold text-white hover:bg-hash-dark disabled:opacity-50"
      >
        {pending ? "Saving..." : existingContent ? "Update Report" : "Publish Report"}
      </button>
    </form>
  );
}
