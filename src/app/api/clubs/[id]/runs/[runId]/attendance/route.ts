import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireClubAdmin } from "@/lib/permissions";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; runId: string }> },
) {
  try {
    const { id: clubId, runId } = await params;
    await requireClubAdmin(clubId);

    const { personId, guestName, isVirgin, isWalker, hashCashPaid } = await request.json();

    if (!personId && !guestName) {
      return NextResponse.json({ error: "Person or guest name required" }, { status: 400 });
    }

    const run = await prisma.run.findUnique({ where: { id: runId } });
    if (!run || run.clubId !== clubId) {
      return NextResponse.json({ error: "Run not found" }, { status: 404 });
    }

    if (personId) {
      const existing = await prisma.runAttendance.findUnique({
        where: { runId_personId: { runId, personId } },
      });
      if (existing) {
        return NextResponse.json({ error: "Already checked in" }, { status: 409 });
      }
    }

    const attendance = await prisma.runAttendance.create({
      data: {
        runId,
        personId: personId || null,
        guestName: guestName || null,
        isVirgin: isVirgin ?? false,
        isWalker: isWalker ?? false,
        hashCashPaid: hashCashPaid ?? null,
      },
    });

    return NextResponse.json(attendance);
  } catch (e) {
    if (e instanceof Error && (e.message === "Unauthorized" || e.message === "Forbidden")) {
      return NextResponse.json({ error: e.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
