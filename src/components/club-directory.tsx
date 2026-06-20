"use client";

import { useState, lazy, Suspense } from "react";
import Link from "next/link";

const ClubMap = lazy(() => import("./club-map").then((m) => ({ default: m.ClubMap })));

interface Club {
  id: string;
  name: string;
  location: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
  description: string | null;
  _count: { memberships: number };
}

export function ClubDirectory({
  clubs,
  isAuthenticated,
}: {
  clubs: Club[];
  isAuthenticated: boolean;
}) {
  const [view, setView] = useState<"list" | "map">("list");

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Kennels</h1>
          <p className="mt-1 text-sm text-slate-500">
            Browse Hash House Harriers clubs around the world
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex rounded-lg border border-slate-200 p-0.5">
            <button
              type="button"
              onClick={() => setView("list")}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${view === "list" ? "bg-hash text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              List
            </button>
            <button
              type="button"
              onClick={() => setView("map")}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${view === "map" ? "bg-hash text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              Map
            </button>
          </div>
          {isAuthenticated && (
            <Link
              href="/clubs/new"
              className="rounded-lg bg-hash px-4 py-2 text-sm font-semibold text-white hover:bg-hash-dark"
            >
              New Kennel
            </Link>
          )}
        </div>
      </div>

      {clubs.length === 0 ? (
        <div className="mt-12 text-center">
          <p className="text-slate-400">No kennels yet</p>
          {isAuthenticated && (
            <Link
              href="/clubs/new"
              className="mt-4 inline-block text-sm font-medium text-hash hover:underline"
            >
              Start the first one
            </Link>
          )}
        </div>
      ) : view === "map" ? (
        <div className="mt-6">
          <Suspense fallback={<div className="h-[400px] w-full rounded-xl border border-slate-200 bg-slate-50 animate-pulse" />}>
            <ClubMap clubs={clubs} />
          </Suspense>
          <p className="mt-2 text-xs text-slate-400 text-center">
            Clubs without coordinates are not shown on the map
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {clubs.map((club) => (
            <Link
              key={club.id}
              href={`/clubs/${club.id}`}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-hash/30 hover:shadow-md"
            >
              <h2 className="text-lg font-semibold text-slate-900">{club.name}</h2>
              {club.location && (
                <p className="mt-1 text-sm text-slate-500">
                  {club.location}{club.country ? `, ${club.country}` : ""}
                </p>
              )}
              {club.description && (
                <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                  {club.description}
                </p>
              )}
              <p className="mt-3 text-xs text-slate-400">
                {club._count.memberships} member{club._count.memberships !== 1 ? "s" : ""}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
