import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { NewRunForm } from "./form";

export const dynamic = "force-dynamic";

export default async function NewRunPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");

  const club = await prisma.club.findUnique({ where: { id } });
  if (!club) redirect("/clubs");

  const members = await prisma.membership.findMany({
    where: { clubId: id, isActive: true },
    include: { person: true },
  });

  return (
    <div className="mx-auto max-w-lg">
      <h2 className="mb-6 text-lg font-semibold text-slate-900">
        New Run — {club.name}
      </h2>
      <NewRunForm clubId={id} members={members.map((m) => ({
        id: m.person.id,
        hashName: m.person.hashName,
      }))} />
    </div>
  );
}
