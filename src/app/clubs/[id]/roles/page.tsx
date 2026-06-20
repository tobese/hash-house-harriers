import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { AddRoleForm } from "./form";

export const dynamic = "force-dynamic";

export default async function ClubRolesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();

  const [roles, memberships] = await Promise.all([
    prisma.clubRole.findMany({
      where: { clubId: id },
      orderBy: { name: "asc" },
      include: {
        holders: {
          include: {
            membership: {
              include: { person: true },
            },
          },
        },
      },
    }),
    prisma.membership.findMany({
      where: { clubId: id, isActive: true },
      include: { person: true },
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
        <h2 className="text-lg font-semibold text-slate-900">Club Roles</h2>
        {isAdmin && <AddRoleForm clubId={id} />}
      </div>

      {roles.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400">
          No roles defined yet{isAdmin ? " — add one above" : ""}
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {roles.map((role) => (
            <div
              key={role.id}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <h3 className="text-base font-semibold text-slate-900">{role.name}</h3>
              {role.description && (
                <p className="mt-1 text-sm text-slate-500">{role.description}</p>
              )}
              {role.holders.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs font-medium text-slate-400">Current holder(s):</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {role.holders.map((h) => (
                      <span
                        key={h.id}
                        className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700"
                      >
                        {h.membership.person.hashName}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {isAdmin && memberships.length > 0 && (
        <div className="mt-8">
          <h3 className="mb-3 text-sm font-medium uppercase tracking-wide text-slate-400">
            Assign Roles
          </h3>
          <p className="text-sm text-slate-500">
            Edit a member to assign them positions — go to the Members tab.
          </p>
        </div>
      )}
    </div>
  );
}
