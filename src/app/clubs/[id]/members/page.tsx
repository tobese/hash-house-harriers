import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { AddMemberForm } from "./form";
import { NotificationToggle } from "./notifications";

export const dynamic = "force-dynamic";

export default async function ClubMembersPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const userPersonId = session?.user?.id
    ? (await prisma.person.findUnique({ where: { userId: session.user.id }, select: { id: true } }))?.id
    : null;

  const [members, clubRoles] = await Promise.all([
    prisma.membership.findMany({
      where: { clubId: id, isActive: true },
      include: {
        person: true,
        roles: {
          include: { clubRole: true },
        },
      },
      orderBy: { joinedDate: "desc" },
    }),
    prisma.clubRole.findMany({
      where: { clubId: id },
    }),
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
        <h2 className="text-lg font-semibold text-slate-900">
          Members ({members.length})
        </h2>
      </div>

      {isAdmin && (
        <div className="mb-6">
          <AddMemberForm clubId={id} />
        </div>
      )}

      {members.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400">No members yet</p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-left text-xs font-medium uppercase text-slate-500">
                <th className="px-4 py-3">Hash Name</th>
                <th className="px-4 py-3">Real Name</th>
                <th className="px-4 py-3">Club Role</th>
                <th className="px-4 py-3">Positions</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Notifications</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {members.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">
                    <Link
                      href={`/clubs/${id}/members/${m.person.id}`}
                      className="text-slate-900 hover:text-hash"
                    >
                      {m.person.hashName}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {m.person.realName ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                        m.role === "club_admin"
                          ? "bg-hash/10 text-hash"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {m.role === "club_admin" ? "Admin" : "Member"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {m.roles.length > 0 ? (
                        m.roles.map((r) => (
                          <span
                            key={r.id}
                            className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700"
                          >
                            {r.clubRole.name}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-300">—</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400">
                    {m.joinedDate.toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <NotificationToggle
                      membershipId={m.id}
                      clubId={id}
                      enabled={m.emailNotifications}
                      canToggle={isAdmin || m.person.id === userPersonId}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
