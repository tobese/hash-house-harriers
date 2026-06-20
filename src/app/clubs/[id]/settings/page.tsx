import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ClubSettingsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();

  if (!session?.user?.isSuperadmin) {
    const user = await prisma.user.findUnique({
      where: { id: session?.user?.id },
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

    if (user?.person?.memberships[0]?.role !== "club_admin") {
      redirect(`/clubs/${id}`);
    }
  }

  const club = await prisma.club.findUnique({ where: { id } });
  if (!club) redirect("/clubs");

  return (
    <div>
      <h2 className="mb-6 text-lg font-semibold text-slate-900">Kennel Settings</h2>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Kennel Name</label>
            <p className="mt-1 text-sm text-slate-900">{club.name}</p>
          </div>
          {club.location && (
            <div>
              <label className="block text-sm font-medium text-slate-700">Location</label>
              <p className="mt-1 text-sm text-slate-900">
                {club.location}{club.country ? `, ${club.country}` : ""}
              </p>
            </div>
          )}
          {club.description && (
            <div>
              <label className="block text-sm font-medium text-slate-700">Description</label>
              <p className="mt-1 text-sm text-slate-600">{club.description}</p>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700">Run Counter</label>
            <p className="mt-1 text-sm text-slate-900">{club.runCounter}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
