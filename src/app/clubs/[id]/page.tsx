import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ClubRunsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const now = new Date();

  const [upcomingRuns, pastRuns, club] = await Promise.all([
    prisma.run.findMany({
      where: { clubId: id, date: { gte: now }, isCancelled: false },
      orderBy: { date: "asc" },
      include: {
        hares: { include: { person: { select: { hashName: true } } } },
        _count: { select: { attendance: true } },
      },
    }),
    prisma.run.findMany({
      where: {
        clubId: id,
        OR: [{ date: { lt: now } }, { isCancelled: true }],
      },
      orderBy: { date: "desc" },
      take: 20,
      include: {
        hares: { include: { person: { select: { hashName: true } } } },
        _count: { select: { attendance: true } },
      },
    }),
    prisma.club.findUnique({ where: { id } }),
  ]);

  let isAdmin = session?.user?.isSuperadmin ?? false;
  if (session?.user?.id && !isAdmin) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        person: {
          include: {
            memberships: {
              where: { clubId: id, isActive: true },
            },
          },
        },
      },
    });
    isAdmin = user?.person?.memberships[0]?.role === "club_admin";
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Runs</h2>
        {isAdmin && (
          <Link
            href={`/clubs/${id}/runs/new`}
            className="rounded-lg bg-hash px-4 py-2 text-sm font-semibold text-white hover:bg-hash-dark"
          >
            New Run
          </Link>
        )}
      </div>

      {upcomingRuns.length > 0 && (
        <div className="mb-8">
          <h3 className="mb-3 text-sm font-medium uppercase tracking-wide text-slate-400">
            Upcoming
          </h3>
          <div className="space-y-3">
            {upcomingRuns.map((run) => (
              <Link
                key={run.id}
                href={`/clubs/${id}/runs/${run.id}`}
                className="block rounded-lg border border-slate-200 bg-white p-4 transition hover:border-hash/30 hover:shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-xs font-medium text-slate-400">
                      #{run.runNumber}
                    </span>
                    <h4 className="text-base font-semibold text-slate-900">
                      {run.title ?? `Run #${run.runNumber}`}
                    </h4>
                    <p className="mt-1 text-sm text-slate-500">
                      {run.date.toLocaleDateString("en-US", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                      {run.startTime ? ` at ${run.startTime}` : ""}
                    </p>
                    {run.startLocation && (
                      <p className="text-sm text-slate-400">{run.startLocation}</p>
                    )}
                  </div>
                  <div className="text-right text-xs text-slate-400">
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
        </div>
      )}

      <div>
        <h3 className="mb-3 text-sm font-medium uppercase tracking-wide text-slate-400">
          Past Runs
        </h3>
        {pastRuns.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">No runs yet</p>
        ) : (
          <div className="space-y-2">
            {pastRuns.map((run) => (
              <Link
                key={run.id}
                href={`/clubs/${id}/runs/${run.id}`}
                className="block rounded-lg border border-slate-100 bg-white px-4 py-3 transition hover:border-hash/30 hover:shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-medium text-slate-400">
                      #{run.runNumber}
                    </span>
                    <span className="ml-2 text-sm font-medium text-slate-700">
                      {run.title ?? `Run #${run.runNumber}`}
                    </span>
                    <span className="ml-3 text-xs text-slate-400">
                      {run.date.toLocaleDateString()}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400">
                    {run.isCancelled ? (
                      <span className="text-red-500">Cancelled</span>
                    ) : (
                      <span>{run._count.attendance} attended</span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
