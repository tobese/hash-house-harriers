import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function MyClubsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      person: {
        include: {
          memberships: {
            where: { isActive: true },
            include: {
              club: {
                select: {
                  id: true,
                  name: true,
                  location: true,
                  country: true,
                  _count: {
                    select: { memberships: { where: { isActive: true } } },
                  },
                },
              },
            },
            orderBy: { joinedDate: "desc" },
          },
        },
      },
    },
  });

  const memberships = user?.person?.memberships ?? [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Kennels</h1>
          <p className="mt-1 text-sm text-slate-500">
            Clubs you belong to
          </p>
        </div>
        <Link
          href="/clubs/new"
          className="rounded-lg bg-hash px-4 py-2 text-sm font-semibold text-white hover:bg-hash-dark"
        >
          New Kennel
        </Link>
      </div>

      {memberships.length === 0 ? (
        <div className="mt-12 text-center">
          <p className="text-slate-400">You haven&apos;t joined any kennels yet</p>
          <Link
            href="/clubs"
            className="mt-4 inline-block text-sm font-medium text-hash hover:underline"
          >
            Browse kennels
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {memberships.map((m) => {
            const club = m.club;
            return (
              <Link
                key={club.id}
                href={`/clubs/${club.id}`}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-hash/30 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <h2 className="text-lg font-semibold text-slate-900">{club.name}</h2>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${m.role === "club_admin" ? "bg-purple-100 text-purple-700" : "bg-slate-100 text-slate-600"}`}>
                    {m.role === "club_admin" ? "Admin" : "Member"}
                  </span>
                </div>
                {club.location && (
                  <p className="mt-1 text-sm text-slate-500">
                    {club.location}{club.country ? `, ${club.country}` : ""}
                  </p>
                )}
                <p className="mt-3 text-xs text-slate-400">
                  {club._count.memberships} member{club._count.memberships !== 1 ? "s" : ""}
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
