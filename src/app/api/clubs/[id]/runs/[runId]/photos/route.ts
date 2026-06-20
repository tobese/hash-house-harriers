import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { requireClubAdmin } from "@/lib/permissions";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; runId: string }> },
) {
  try {
    const { id: clubId, runId } = await params;
    await requireClubAdmin(clubId);

    const run = await prisma.run.findUnique({ where: { id: runId } });
    if (!run || run.clubId !== clubId) {
      return NextResponse.json({ error: "Run not found" }, { status: 404 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const caption = formData.get("caption") as string | null;

    if (!file) {
      return NextResponse.json({ error: "File is required" }, { status: 400 });
    }

    const ext = path.extname(file.name) || ".jpg";
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    const filePath = path.join(uploadDir, filename);

    await mkdir(uploadDir, { recursive: true });

    const bytes = await file.arrayBuffer();
    await writeFile(filePath, Buffer.from(bytes));

    const url = `/uploads/${filename}`;

    const photo = await prisma.runPhoto.create({
      data: { runId, url, caption: caption || null },
    });

    return NextResponse.json(photo);
  } catch (e) {
    if (e instanceof Error && (e.message === "Unauthorized" || e.message === "Forbidden")) {
      return NextResponse.json({ error: e.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; runId: string }> },
) {
  try {
    const { id: clubId, runId } = await params;
    await requireClubAdmin(clubId);

    const { photoId } = await request.json();
    if (!photoId) {
      return NextResponse.json({ error: "photoId required" }, { status: 400 });
    }

    const photo = await prisma.runPhoto.findUnique({ where: { id: photoId } });
    if (!photo || photo.runId !== runId) {
      return NextResponse.json({ error: "Photo not found" }, { status: 404 });
    }

    await prisma.runPhoto.delete({ where: { id: photoId } });

    return NextResponse.json({ success: true });
  } catch (e) {
    if (e instanceof Error && (e.message === "Unauthorized" || e.message === "Forbidden")) {
      return NextResponse.json({ error: e.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
