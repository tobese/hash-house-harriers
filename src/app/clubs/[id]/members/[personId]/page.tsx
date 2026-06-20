import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function MemberDetailPage({
  params,
}: {
  params: Promise<{ id: string; personId: string }>;
}) {
  const { id: clubId, personId } = await params;
  const session = await auth();

  const person = await prisma.person.findUnique({
    where: { id: personId },
    include: {
      memberships: {
        where: { clubId },
        include: {
          roles: { include: { clubRole: true } },
        },
      },
    },
  });

  if (!person) notFound();

  const membership = person.memberships[0];
  if (!membership) notFound();

  const [attendedRuns, haredRuns, reportRuns, ceremonies] = await Promise.all([
    prisma.runAttendance.findMany({
      where: { personId, run: { clubId } },
      include: { run: true },
      orderBy: { run: { date: "desc" } },
    }),
    prisma.runHare.findMany({
      where: { personId, run: { clubId } },
      include: {
        run: {
          include: {
            _count: { select: { attendance: true } },
          },
        },
      },
      orderBy: { run: { date: "desc" } },
    }),
    prisma.runReport.findMany({
      where: { authorId: personId, run: { clubId } },
      include: { run: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.hashCeremony.findMany({
      where: { personId, clubId },
      include: { run: { select: { id: true, runNumber: true, title: true, date: true } } },
      orderBy: { date: "desc" },
    }),
  ]);

  let isAdmin = session?.user?.isSuperadmin ?? false;
  if (session?.user?.id && !isAdmin) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        person: {
          include: {
            memberships: { where: { clubId, isActive: true } },
          },
        },
      },
    });
    isAdmin = user?.person?.memberships[0]?.role === "club_admin";
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link
        href={`/clubs/${clubId}/members`}
        className="text-sm text-slate-400 hover:text-slate-600"
      >
        &larr; All Members
      </Link>

      <div className="mt-4 mb-8">
        <h1 className="text-2xl font-bold text-slate-900">{person.hashName}</h1>
        {person.realName && (
          <p className="mt-1 text-base text-slate-500">{person.realName}</p>
        )}
        {person.email && (
          <p className="text-sm text-slate-400">{person.email}</p>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${membership.role === "club_admin" ? "bg-hash/10 text-hash" : "bg-slate-100 text-slate-600"}`}>
            {membership.role === "club_admin" ? "Admin" : "Member"}
          </span>
          {membership.roles.map((r) => (
            <span key={r.id} className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs text-amber-700">
              {r.clubRole.name}
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-8">
        <section>
          <h2 className="text-lg font-semibold text-slate-900">
            Runs Attended ({attendedRuns.length})
          </h2>
          {attendedRuns.length === 0 ? (
            <p className="mt-2 text-sm text-slate-400">No runs attended yet</p>
          ) : (
            <div className="mt-3 space-y-2">
              {attendedRuns.map((a) => (
                <Link
                  key={a.id}
                  href={`/clubs/${clubId}/runs/${a.run.id}`}
                  className="flex items-center justify-between rounded-lg border border-slate-100 bg-white px-4 py-3 text-sm transition hover:border-hash/30 hover:shadow-sm"
                >
                  <div>
                    <span className="text-xs font-medium text-slate-400">#{a.run.runNumber}</span>
                    <span className="ml-2 font-medium text-slate-700">{a.run.title ?? `Run #${a.run.runNumber}`}</span>
                    {a.isVirgin && <span className="ml-2 rounded bg-green-100 px-1.5 py-0.5 text-xs text-green-700">Virgin</span>}
                    {a.isWalker && <span className="ml-2 rounded bg-blue-100 px-1.5 py-0.5 text-xs text-blue-700">Walker</span>}
                  </div>
                  <span className="text-xs text-slate-400">{a.run.date.toLocaleDateString()}</span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">
            Runs Hared ({haredRuns.length})
          </h2>
          {haredRuns.length === 0 ? (
            <p className="mt-2 text-sm text-slate-400">No runs hared yet</p>
          ) : (
            <div className="mt-3 space-y-2">
              {haredRuns.map((h) => (
                <Link
                  key={h.id}
                  href={`/clubs/${clubId}/runs/${h.run.id}`}
                  className="flex items-center justify-between rounded-lg border border-slate-100 bg-white px-4 py-3 text-sm transition hover:border-hash/30 hover:shadow-sm"
                >
                  <div>
                    <span className="text-xs font-medium text-slate-400">#{h.run.runNumber}</span>
                    <span className="ml-2 font-medium text-slate-700">{h.run.title ?? `Run #${h.run.runNumber}`}</span>
                    {h.isCoHare && <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-700">Co-hare</span>}
                  </div>
                  <div className="text-right text-xs text-slate-400">
                    <span>{h.run._count.attendance} attended</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
          </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">
            Ceremonies ({ceremonies.length})
          </h2>
          {ceremonies.length === 0 ? (
            <p className="mt-2 text-sm text-slate-400">No naming ceremonies yet</p>
          ) : (
            <div className="mt-3 space-y-2">
              {ceremonies.map((c) => (
                <Link
                  key={c.id}
                  href={`/clubs/${clubId}/runs/${c.run!.id}`}
                  className="flex items-center justify-between rounded-lg border border-slate-100 bg-white px-4 py-3 text-sm transition hover:border-hash/30 hover:shadow-sm"
                >
                  <div>
                    <span className="text-xs font-medium text-slate-400">#{c.run!.runNumber}</span>
                    <span className="ml-2 font-medium text-slate-700">{c.run!.title ?? `Run #${c.run!.runNumber}`}</span>
                    {c.notes && <span className="ml-2 text-xs text-slate-400">&mdash; {c.notes}</span>}
                  </div>
                  <span className="text-xs text-slate-400">{c.date.toLocaleDateString()}</span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">
            Hash Trash ({reportRuns.length})
          </h2>
          {reportRuns.length === 0 ? (
            <p className="mt-2 text-sm text-slate-400">No reports written yet</p>
          ) : (
            <div className="mt-3 space-y-2">
              {reportRuns.map((r) => (
                <Link
                  key={r.id}
                  href={`/clubs/${clubId}/runs/${r.run.id}`}
                  className="block rounded-lg border border-slate-100 bg-white px-4 py-3 text-sm transition hover:border-hash/30 hover:shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-medium text-slate-400">#{r.run.runNumber}</span>
                      <span className="ml-2 font-medium text-slate-700">{r.run.title ?? `Run #${r.run.runNumber}`}</span>
                    </div>
                    <span className="text-xs text-slate-400">{r.createdAt.toLocaleDateString()}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500">{r.content}</p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
