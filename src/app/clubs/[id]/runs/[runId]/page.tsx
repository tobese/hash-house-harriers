import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { CheckInForm } from "./checkin-form";
import { ReportForm } from "./report-form";
import { CeremonySection } from "./ceremony";
import { PhotoGallery } from "./gallery";
import { generateQrSvg } from "@/lib/qr";

export const dynamic = "force-dynamic";

export default async function RunDetailPage({
  params,
}: {
  params: Promise<{ id: string; runId: string }>;
}) {
  const { id: clubId, runId } = await params;
  const session = await auth();

  const run = await prisma.run.findUnique({
    where: { id: runId },
    include: {
      hares: { include: { person: { select: { hashName: true } } } },
      attendance: {
        include: { person: { select: { hashName: true, realName: true } } },
        orderBy: { createdAt: "asc" },
      },
      report: {
        include: { author: { select: { hashName: true } } },
      },
      ceremonies: {
        include: { person: { select: { hashName: true } } },
      },
      photos: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!run || run.clubId !== clubId) notFound();

  const checkinUrl = `${process.env.NEXT_PUBLIC_BASE_URL || `http://localhost:3000`}/clubs/${clubId}/runs/${runId}/checkin`;
  const qrSvg = await generateQrSvg(checkinUrl);

  const members = await prisma.membership.findMany({
    where: { clubId, isActive: true },
    include: { person: true },
  });

  let isAdmin = session?.user?.isSuperadmin ?? false;
  let userPersonId: string | null = null;

  if (session?.user?.id && !isAdmin) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        person: {
          include: { memberships: { where: { clubId, isActive: true } } },
        },
      },
    });
    isAdmin = user?.person?.memberships[0]?.role === "club_admin";
    userPersonId = user?.person?.id ?? null;
  }

  const attendingIds = new Set(run.attendance.filter((a) => a.personId).map((a) => a.personId!));
  const nonAttendingMembers = members.filter((m) => !attendingIds.has(m.person.id));

  return (
    <div>
      <Link
        href={`/clubs/${clubId}`}
        className="text-sm text-slate-400 hover:text-slate-600"
      >
        &larr; Back to runs
      </Link>

      <div className="mt-3 rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-xs font-medium text-slate-400">
              Run #{run.runNumber}
            </span>
            <h1 className="text-2xl font-bold text-slate-900">
              {run.title ?? `Run #${run.runNumber}`}
            </h1>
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
              <p className="mt-1 text-sm text-slate-400">
                Start: {run.startLocation}
              </p>
            )}
            {run.endLocation && (
              <p className="text-sm text-slate-400">On-After: {run.endLocation}</p>
            )}
          </div>
          <div className="text-right text-sm text-slate-500">
            {run.hashCashAmount && (
              <p>
                Hash Cash: <span className="font-medium">${run.hashCashAmount.toFixed(2)}</span>
              </p>
            )}
            {run.isCancelled && (
              <span className="mt-1 inline-block rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">
                Cancelled
              </span>
            )}
          </div>
          <div className="flex-shrink-0">
            <details className="group">
              <summary className="cursor-pointer text-xs font-medium text-slate-400 hover:text-slate-600">
                QR Check-In
              </summary>
              <div
                className="mt-2 rounded-lg border border-slate-100 bg-white p-2"
                dangerouslySetInnerHTML={{ __html: qrSvg }}
              />
              <p className="mt-1 text-center text-xs text-slate-400">
                <Link href={checkinUrl} className="hover:text-slate-600">
                  Open check-in page
                </Link>
              </p>
            </details>
          </div>
        </div>

        {run.description && (
          <p className="mt-4 text-sm text-slate-600">{run.description}</p>
        )}

        {run.hares.length > 0 && (
          <div className="mt-4">
            <span className="text-xs font-medium uppercase text-slate-400">Hares</span>
            <div className="mt-1 flex flex-wrap gap-1">
              {run.hares.map((h) => (
                <span
                  key={h.id}
                  className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700"
                >
                  {h.person.hashName}
                  {h.isCoHare && " (co-hare)"}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-6">
        <h2 className="text-lg font-semibold text-slate-900">
          Attendance ({run.attendance.length})
        </h2>

        {isAdmin && nonAttendingMembers.length > 0 && (
          <div className="mt-3">
            <CheckInForm
              runId={run.id}
              clubId={clubId}
              members={nonAttendingMembers.map((m) => ({
                id: m.person.id,
                hashName: m.person.hashName,
              }))}
            />
          </div>
        )}

        {run.attendance.length === 0 ? (
          <p className="mt-4 text-sm text-slate-400">No attendees yet</p>
        ) : (
          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-left text-xs font-medium uppercase text-slate-500">
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Virgin</th>
                  <th className="px-4 py-3">Walker</th>
                  <th className="px-4 py-3">Hash Cash</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {run.attendance.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {a.person?.hashName ?? a.guestName}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {a.personId ? "Member" : "Guest"}
                    </td>
                    <td className="px-4 py-3">
                      {a.isVirgin ? (
                        <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                          Virgin
                        </span>
                      ) : (
                        <span className="text-xs text-slate-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {a.isWalker ? (
                        <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                          Walker
                        </span>
                      ) : (
                        <span className="text-xs text-slate-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-500">
                      {a.hashCashPaid != null ? `$${a.hashCashPaid.toFixed(2)}` : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <PhotoGallery
        runId={run.id}
        clubId={clubId}
        photos={run.photos}
        isAdmin={isAdmin}
      />

      <CeremonySection
        runId={run.id}
        clubId={clubId}
        ceremonies={run.ceremonies}
        members={members.map((m) => ({ id: m.person.id, hashName: m.person.hashName }))}
        isAdmin={isAdmin}
      />

      <div className="mt-8">
        <h2 className="text-lg font-semibold text-slate-900">Hash Trash</h2>

        {run.report ? (
          <div className="mt-3 rounded-xl border border-slate-200 bg-white p-6">
            {run.report.author && (
              <p className="text-xs text-slate-400">
                By {run.report.author.hashName} &middot;{" "}
                {run.report.createdAt.toLocaleDateString()}
              </p>
            )}
            <div className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
              {run.report.content}
            </div>
            {isAdmin && (
              <div className="mt-4 border-t border-slate-100 pt-4">
                <ReportForm
                  runId={run.id}
                  clubId={clubId}
                  existingContent={run.report.content}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="mt-3">
            {isAdmin ? (
              <ReportForm runId={run.id} clubId={clubId} />
            ) : (
              <p className="text-sm text-slate-400">No hash trash yet</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
