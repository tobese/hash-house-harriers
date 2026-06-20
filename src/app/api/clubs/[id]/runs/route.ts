import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireClubAdmin } from "@/lib/permissions";
import { sendRunNotification } from "@/lib/email";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    await requireClubAdmin(id);

    const { title, date, startTime, startLocation, endLocation, description, hashCashAmount, hareIds, notifyMembers } = await request.json();

    if (!date) {
      return NextResponse.json({ error: "Date is required" }, { status: 400 });
    }

    const run = await prisma.$transaction(async (tx) => {
      const club = await tx.club.findUnique({ where: { id } });
      if (!club) throw new Error("Club not found");

      const nextNumber = club.runCounter + 1;

      await tx.club.update({
        where: { id },
        data: { runCounter: nextNumber },
      });

      const run = await tx.run.create({
        data: {
          clubId: id,
          runNumber: nextNumber,
          title: title || null,
          date: new Date(date),
          startTime: startTime || null,
          startLocation: startLocation || null,
          endLocation: endLocation || null,
          description: description || null,
          hashCashAmount: hashCashAmount || null,
        },
      });

      if (hareIds && hareIds.length > 0) {
        for (const personId of hareIds) {
          await tx.runHare.create({
            data: {
              runId: run.id,
              personId,
              isCoHare: false,
            },
          });
        }
      }

      return { run, club };
    });

    if (notifyMembers) {
      const members = await prisma.membership.findMany({
        where: { clubId: id, isActive: true, emailNotifications: true, person: { email: { not: null } } },
        include: { person: { select: { email: true } } },
      });

      for (const m of members) {
        if (m.person.email) {
          sendRunNotification({
            email: m.person.email,
            clubName: run.club.name,
            runTitle: title,
            runNumber: run.run.runNumber,
            date: new Date(date).toLocaleDateString("en-US", {
              weekday: "long", year: "numeric", month: "long", day: "numeric",
            }),
            startTime: startTime || null,
            startLocation: startLocation || null,
            clubId: id,
            runId: run.run.id,
          }).catch(() => {});
        }
      }
    }

    return NextResponse.json(run.run);
  } catch (e) {
    if (e instanceof Error && (e.message === "Unauthorized" || e.message === "Forbidden")) {
      return NextResponse.json({ error: e.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
