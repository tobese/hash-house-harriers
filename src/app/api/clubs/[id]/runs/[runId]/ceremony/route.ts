import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireClubAdmin } from "@/lib/permissions";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; runId: string }> },
) {
  try {
    const { id, runId } = await params;
    await requireClubAdmin(id);

    const { personId, notes } = await request.json();
    if (!personId) {
      return NextResponse.json({ error: "personId is required" }, { status: 400 });
    }

    const run = await prisma.run.findUnique({
      where: { id: runId },
      select: { clubId: true },
    });
    if (!run || run.clubId !== id) {
      return NextResponse.json({ error: "Run not found" }, { status: 404 });
    }

    const existing = await prisma.hashCeremony.findUnique({
      where: { personId_runId: { personId, runId } },
    });
    if (existing) {
      return NextResponse.json({ error: "Already ceremonied this run" }, { status: 409 });
    }

    const ceremony = await prisma.hashCeremony.create({
      data: {
        personId,
        runId,
        clubId: id,
        date: new Date(),
        notes: notes || null,
      },
    });

    return NextResponse.json(ceremony);
  } catch (e) {
    if (e instanceof Error && (e.message === "Unauthorized" || e.message === "Forbidden")) {
      return NextResponse.json({ error: e.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string; runId: string }> },
) {
  try {
    const { id, runId } = await params;
    await requireClubAdmin(id);

    const { personId } = await _request.json();
    if (!personId) {
      return NextResponse.json({ error: "personId is required" }, { status: 400 });
    }

    await prisma.hashCeremony.deleteMany({
      where: { personId, runId, clubId: id },
    });

    return NextResponse.json({ success: true });
  } catch (e) {
    if (e instanceof Error && (e.message === "Unauthorized" || e.message === "Forbidden")) {
      return NextResponse.json({ error: e.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
