import { auth } from "./auth";
import { prisma } from "./prisma";

export async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }
  return session;
}

export async function isClubAdmin(clubId: string, userId?: string) {
  if (!userId) return false;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      person: {
        include: {
          memberships: {
            where: { clubId, isActive: true },
          },
        },
      },
    },
  });

  if (user?.isSuperadmin) return true;

  const membership = user?.person?.memberships[0];
  return membership?.role === "club_admin";
}

export async function isSuperadmin(userId?: string) {
  if (!userId) return false;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { isSuperadmin: true },
  });

  return user?.isSuperadmin ?? false;
}

export async function requireClubAdmin(clubId: string) {
  const session = await requireAuth();

  if (session.user.isSuperadmin) return session;

  const isAdmin = await isClubAdmin(clubId, session.user.id);
  if (!isAdmin) {
    throw new Error("Forbidden");
  }

  return session;
}
