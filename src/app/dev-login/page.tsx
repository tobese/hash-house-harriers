import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { DevLoginPage } from "../../../.opencode/skills/dev-auth/dev-login-page";

export const dynamic = "force-dynamic";

export default async function DevLogin() {
  if (process.env.AUTH_DEV_MODE !== "true") {
    redirect("/login");
  }

  const users = await prisma.user.findMany({
    include: {
      person: {
        include: {
          memberships: {
            include: { club: { select: { name: true } } },
          },
        },
      },
    },
    orderBy: { email: "asc" },
  });

  const mapped = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    isSuperadmin: u.isSuperadmin,
    clubs: u.person?.memberships.map((m) => ({
      id: m.clubId,
      name: m.club.name,
      role: m.role,
    })),
  }));

  return <DevLoginPage users={mapped} />;
}
