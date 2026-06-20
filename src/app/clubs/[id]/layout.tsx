import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ClubLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const club = await prisma.club.findUnique({
    where: { id },
    include: {
      _count: {
        select: { memberships: { where: { isActive: true } }, runs: true },
      },
    },
  });

  if (!club) notFound();

  let userMembership: { role: string; personId: string } | null = null;
  if (session?.user?.id) {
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
    const membership = user?.person?.memberships[0];
    if (membership) {
      userMembership = { role: membership.role, personId: membership.personId };
    }
  }

  const isAdmin = userMembership?.role === "club_admin" || session?.user?.isSuperadmin;
  const basePath = `/clubs/${id}`;
  const tabs = [
    { label: "Runs", href: basePath },
    { label: "Members", href: `${basePath}/members` },
    { label: "Roles", href: `${basePath}/roles` },
    ...(isAdmin ? [{ label: "Settings", href: `${basePath}/settings` }] : []),
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="mb-6">
        <Link href="/clubs" className="text-sm text-slate-400 hover:text-slate-600">
          &larr; All Kennels
        </Link>
        <div className="mt-1 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-slate-900">{club.name}</h1>
          {session?.user && !userMembership && (
            <form action={`/api/clubs/${id}/join`} method="POST">
              <button
                type="submit"
                className="rounded-lg bg-hash px-4 py-2 text-sm font-semibold text-white hover:bg-hash-dark"
              >
                Join Kennel
              </button>
            </form>
          )}
        </div>
        {club.location && (
          <p className="mt-1 text-sm text-slate-500">
            {club.location}{club.country ? `, ${club.country}` : ""}
          </p>
        )}
        {club.description && (
          <p className="mt-2 text-sm text-slate-600">{club.description}</p>
        )}
        <div className="mt-3 flex gap-4 text-xs text-slate-400">
          <span>{club._count.memberships} members</span>
          <span>{club._count.runs} runs</span>
        </div>
      </div>

      <nav className="mb-6 border-b border-slate-200">
        <div className="flex gap-6">
          {tabs.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              className="border-b-2 border-transparent pb-2 text-sm font-medium text-slate-500 hover:border-slate-300 hover:text-slate-700"
            >
              {tab.label}
            </Link>
          ))}
        </div>
      </nav>

      {children}
    </div>
  );
}
