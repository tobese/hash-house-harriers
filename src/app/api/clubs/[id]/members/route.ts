import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireClubAdmin } from "@/lib/permissions";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    await requireClubAdmin(id);

    const { hashName, realName, email, role } = await request.json();

    if (!hashName) {
      return NextResponse.json({ error: "Hash name is required" }, { status: 400 });
    }

    const membership = await prisma.$transaction(async (tx) => {
      let person = await tx.person.findUnique({ where: { hashName } });

      if (person) {
        const existingMembership = await tx.membership.findUnique({
          where: {
            personId_clubId: { personId: person.id, clubId: id },
          },
        });

        if (existingMembership) {
          if (existingMembership.isActive) {
            throw new Error("Person is already a member of this club");
          }
          await tx.membership.update({
            where: { id: existingMembership.id },
            data: { isActive: true, role: role ?? "member" },
          });
          return existingMembership;
        }
      } else {
        person = await tx.person.create({
          data: { hashName, realName, email },
        });
      }

      return tx.membership.create({
        data: {
          personId: person.id,
          clubId: id,
          role: role ?? "member",
        },
      });
    });

    return NextResponse.json(membership);
  } catch (e) {
    if (e instanceof Error) {
      if (e.message === "Unauthorized" || e.message === "Forbidden") {
        return NextResponse.json({ error: e.message }, { status: 403 });
      }
      if (e.message === "Person is already a member of this club") {
        return NextResponse.json({ error: e.message }, { status: 409 });
      }
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
