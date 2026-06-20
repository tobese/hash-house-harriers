import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/permissions";

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    const { name, location, country, description, latitude, longitude } = await request.json();

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const club = await prisma.$transaction(async (tx) => {
      const club = await tx.club.create({
        data: { name, location, country, description, latitude, longitude },
      });

      let person = await tx.person.findUnique({
        where: { userId: session.user.id },
      });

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

      await tx.membership.create({
        data: {
          personId: person.id,
          clubId: club.id,
          role: "club_admin",
        },
      });

      return club;
    });

    return NextResponse.json(club);
  } catch (e) {
    if (e instanceof Error && e.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const clubs = await prisma.club.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { memberships: { where: { isActive: true } } },
        },
      },
    });
    return NextResponse.json(clubs);
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
