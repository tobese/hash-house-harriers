import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { ClubDirectory } from "@/components/club-directory";

export const dynamic = "force-dynamic";

export default async function ClubsPage() {
  const session = await auth();
  const clubs = await prisma.club.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      location: true,
      country: true,
      latitude: true,
      longitude: true,
      description: true,
      _count: {
        select: { memberships: { where: { isActive: true } } },
      },
    },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <ClubDirectory clubs={clubs} isAuthenticated={!!session?.user} />
    </div>
  );
}
