import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CheckInButton } from "./button";

export const dynamic = "force-dynamic";

export default async function CheckInPage({
  params,
}: {
  params: Promise<{ id: string; runId: string }>;
}) {
  const { id: clubId, runId } = await params;

  const run = await prisma.run.findUnique({
    where: { id: runId },
    include: {
      club: { select: { name: true } },
      attendance: {
        include: { person: { select: { hashName: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!run || run.clubId !== clubId) notFound();

  const members = await prisma.membership.findMany({
    where: { clubId, isActive: true },
    include: { person: { select: { id: true, hashName: true } } },
  });

  const attendingIds = new Set(run.attendance.filter((a) => a.personId).map((a) => a.personId!));

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-center">
        <p className="text-xs font-medium text-slate-400">{run.club.name}</p>
        <h1 className="mt-1 text-xl font-bold text-slate-900">
          {run.title ?? `Run #${run.runNumber}`}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {run.date.toLocaleDateString("en-US", {
            weekday: "long", year: "numeric", month: "long", day: "numeric",
          })}
          {run.startTime ? ` at ${run.startTime}` : ""}
        </p>
      </div>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-center text-sm font-semibold text-slate-900">
          Check In
        </h2>

        <div className="mt-4 space-y-2">
          {members.map((m) => {
            const checkedIn = attendingIds.has(m.person.id);
            return (
              <CheckInButton
                key={m.person.id}
                runId={runId}
                clubId={clubId}
                personId={m.person.id}
                hashName={m.person.hashName}
                checkedIn={checkedIn}
              />
            );
          })}
        </div>

        {members.length === 0 && (
          <p className="mt-4 text-center text-sm text-slate-400">
            No club members found
          </p>
        )}

        <p className="mt-6 text-center text-xs text-slate-400">
          {run.attendance.length} checked in so far
        </p>
      </div>

      <p className="mt-6 text-center text-xs text-slate-400">
        <Link href={`/clubs/${clubId}/runs/${runId}`} className="hover:text-slate-600">
          View run details
        </Link>
      </p>
    </div>
  );
}
