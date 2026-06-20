import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/permissions";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; membershipId: string }> },
) {
  const { id, membershipId } = await params;
  const session = await requireAuth();

  const membership = await prisma.membership.findUnique({
    where: { id: membershipId },
    include: { person: true },
  });

  if (!membership || membership.clubId !== id) {
    return NextResponse.json({ error: "Membership not found" }, { status: 404 });
  }

  const userPerson = await prisma.person.findUnique({
    where: { userId: session.user.id },
  });

  const isOwn = userPerson?.id === membership.personId;
  const isSuper = session.user.isSuperadmin;

  let isAdmin = false;
  if (!isOwn && !isSuper) {
    const adminUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        person: {
          include: {
            memberships: {
              where: { clubId: id, isActive: true, role: "club_admin" },
            },
          },
        },
      },
    });
    isAdmin = (adminUser?.person?.memberships.length ?? 0) > 0;
  }

  if (!isOwn && !isAdmin && !isSuper) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { enabled } = await request.json();

  await prisma.membership.update({
    where: { id: membershipId },
    data: { emailNotifications: !!enabled },
  });

  return NextResponse.json({ success: true });
}
