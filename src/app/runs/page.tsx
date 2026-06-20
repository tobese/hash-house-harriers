import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function GlobalRunsPage({
  searchParams,
}: {
  searchParams: Promise<{ country?: string }>;
}) {
  const { country } = await searchParams;
  const now = new Date();

  const countries = await prisma.club.findMany({
    where: { country: { not: null } },
    select: { country: true },
    distinct: ["country"],
    orderBy: { country: "asc" },
  });

  const runs = await prisma.run.findMany({
    where: {
      date: { gte: now },
      isCancelled: false,
      ...(country ? { club: { country } } : {}),
    },
    orderBy: { date: "asc" },
    include: {
      club: { select: { id: true, name: true, location: true, country: true } },
      hares: { include: { person: { select: { hashName: true } } } },
      _count: { select: { attendance: true } },
    },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Upcoming Runs</h1>
          <p className="mt-1 text-sm text-slate-500">
            Discover hash events across all kennels
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500">Filter by country:</span>
        <Link
          href="/runs"
          className={`rounded-full px-3 py-1 text-xs font-medium transition ${!country ? "bg-hash text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
        >
          All
        </Link>
        {countries.map((c) => (
          <Link
            key={c.country!}
            href={`/runs?country=${encodeURIComponent(c.country!)}`}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${country === c.country ? "bg-hash text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
          >
            {c.country}
          </Link>
        ))}
      </div>

      {runs.length === 0 ? (
        <div className="mt-12 text-center">
          <p className="text-slate-400">No upcoming runs found</p>
          {country && (
            <Link href="/runs" className="mt-2 inline-block text-sm text-hash hover:underline">
              Clear filter
            </Link>
          )}
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {runs.map((run) => (
            <Link
              key={run.id}
              href={`/clubs/${run.club.id}/runs/${run.id}`}
              className="block rounded-lg border border-slate-200 bg-white p-4 transition hover:border-hash/30 hover:shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-slate-400">
                      #{run.runNumber}
                    </span>
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-700">
                      {run.club.name}
                    </span>
                  </div>
                  <h2 className="mt-1 text-base font-semibold text-slate-900">
                    {run.title ?? `Run #${run.runNumber}`}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {run.date.toLocaleDateString("en-US", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                    {run.startTime ? ` at ${run.startTime}` : ""}
                  </p>
                  {(run.startLocation || run.club.location) && (
                    <p className="text-sm text-slate-400">
                      {run.startLocation ?? run.club.location}
                      {run.club.country ? `, ${run.club.country}` : ""}
                    </p>
                  )}
                </div>
                <div className="ml-4 text-right text-xs text-slate-400 shrink-0">
                  <p>{run.hares.length} hare{run.hares.length !== 1 ? "s" : ""}</p>
                  <p>{run._count.attendance} attending</p>
                </div>
              </div>
              {run.hares.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  <span className="text-xs text-slate-400">Hares:</span>
                  {run.hares.map((h) => (
                    <span
                      key={h.id}
                      className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700"
                    >
                      {h.person.hashName}
                    </span>
                  ))}
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
