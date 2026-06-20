import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/permissions";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const session = await requireAuth();

  const club = await prisma.club.findUnique({ where: { id } });
  if (!club) {
    return NextResponse.json({ error: "Club not found" }, { status: 404 });
  }

  let error: string | null = null;

  await prisma.$transaction(async (tx) => {
    let person = await tx.person.findUnique({ where: { userId: session.user.id } });

    if (!person) {
      person = await tx.person.create({
        data: {
          hashName: session.user.name ?? session.user.email!.split("@")[0],
          realName: session.user.name,
          email: session.user.email,
          userId: session.user.id,
        },
      });
    }

    const existing = await tx.membership.findUnique({
      where: { personId_clubId: { personId: person.id, clubId: id } },
    });

    if (existing?.isActive) {
      error = "Already a member";
      return;
    }

    if (existing) {
      await tx.membership.update({
        where: { id: existing.id },
        data: { isActive: true, role: "member" },
      });
    } else {
      await tx.membership.create({
        data: { personId: person.id, clubId: id, role: "member" },
      });
    }
  });

  if (error) {
    return NextResponse.json({ error }, { status: 409 });
  }

  redirect(`/clubs/${id}`);
}
