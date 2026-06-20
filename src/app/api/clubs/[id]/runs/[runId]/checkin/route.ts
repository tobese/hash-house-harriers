import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; runId: string }> },
) {
  try {
    const { id: clubId, runId } = await params;
    const { personId } = await request.json();
    if (!personId) {
      return NextResponse.json({ error: "personId required" }, { status: 400 });
    }

    const run = await prisma.run.findUnique({ where: { id: runId } });
    if (!run || run.clubId !== clubId) {
      return NextResponse.json({ error: "Run not found" }, { status: 404 });
    }

    const membership = await prisma.membership.findUnique({
      where: { personId_clubId: { personId, clubId } },
      select: { isActive: true },
    });
    if (!membership?.isActive) {
      return NextResponse.json({ error: "Not a member" }, { status: 403 });
    }

    const existing = await prisma.runAttendance.findUnique({
      where: { runId_personId: { runId, personId } },
    });
    if (existing) {
      return NextResponse.json({ error: "Already checked in" }, { status: 409 });
    }

    const attendance = await prisma.runAttendance.create({
      data: { runId, personId },
    });

    return NextResponse.json(attendance);
  } catch (e) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; runId: string }> },
) {
  try {
    const { id: clubId, runId } = await params;
    const { personId } = await request.json();
    if (!personId) {
      return NextResponse.json({ error: "personId required" }, { status: 400 });
    }

    await prisma.runAttendance.deleteMany({
      where: { runId, personId },
    });

    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
