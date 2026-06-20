import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireClubAdmin, requireAuth } from "@/lib/permissions";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; runId: string }> },
) {
  try {
    const { id: clubId, runId } = await params;
    await requireClubAdmin(clubId);
    const session = await requireAuth();

    const { content } = await request.json();
    if (!content) {
      return NextResponse.json({ error: "Content is required" }, { status: 400 });
    }

    const run = await prisma.run.findUnique({ where: { id: runId } });
    if (!run || run.clubId !== clubId) {
      return NextResponse.json({ error: "Run not found" }, { status: 404 });
    }

    let authorId: string | null = null;
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { person: true },
    });
    if (user?.person) {
      authorId = user.person.id;
    }

    const report = await prisma.runReport.upsert({
      where: { runId },
      create: { runId, content, authorId },
      update: { content, authorId },
    });

    return NextResponse.json(report);
  } catch (e) {
    if (e instanceof Error && (e.message === "Unauthorized" || e.message === "Forbidden")) {
      return NextResponse.json({ error: e.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
