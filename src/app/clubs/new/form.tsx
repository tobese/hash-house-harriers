"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function CreateClubForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);

    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const location = formData.get("location") as string;
    const country = formData.get("country") as string;
    const latitude = formData.get("latitude") as string;
    const longitude = formData.get("longitude") as string;
    const description = formData.get("description") as string;

    if (!name) {
      setError("Club name is required");
      setPending(false);
      return;
    }

    try {
      const res = await fetch("/api/clubs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name, location, country, description,
          latitude: latitude ? parseFloat(latitude) : undefined,
          longitude: longitude ? parseFloat(longitude) : undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Failed to create club");
        setPending(false);
        return;
      }

      const club = await res.json();
      router.push(`/clubs/${club.id}`);
    } catch {
      setError("Something went wrong");
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-slate-700">
          Kennel Name *
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-hash focus:outline-none focus:ring-1 focus:ring-hash"
          placeholder="e.g. Bangkok Hash House Harriers"
        />
      </div>
      <div>
        <label htmlFor="location" className="block text-sm font-medium text-slate-700">
          Location
        </label>
        <input
          id="location"
          name="location"
          type="text"
          className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-hash focus:outline-none focus:ring-1 focus:ring-hash"
          placeholder="City"
        />
      </div>
      <div>
        <label htmlFor="country" className="block text-sm font-medium text-slate-700">
          Country
        </label>
        <input
          id="country"
          name="country"
          type="text"
          className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-hash focus:outline-none focus:ring-1 focus:ring-hash"
          placeholder="Country"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="latitude" className="block text-sm font-medium text-slate-700">
            Latitude
          </label>
          <input
            id="latitude"
            name="latitude"
            type="number"
            step="any"
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-hash focus:outline-none focus:ring-1 focus:ring-hash"
            placeholder="e.g. 13.7563"
          />
        </div>
        <div>
          <label htmlFor="longitude" className="block text-sm font-medium text-slate-700">
            Longitude
          </label>
          <input
            id="longitude"
            name="longitude"
            type="number"
            step="any"
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-hash focus:outline-none focus:ring-1 focus:ring-hash"
            placeholder="e.g. 100.5018"
          />
        </div>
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
          placeholder="A drinking club with a running problem..."
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-hash px-4 py-2 text-sm font-semibold text-white hover:bg-hash-dark disabled:opacity-50"
      >
        {pending ? "Creating..." : "Create Kennel"}
      </button>
    </form>
  );
}
