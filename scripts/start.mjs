import { execSync } from "child_process";

console.log("[start] Running Prisma db push...");
execSync("npx prisma db push --skip-generate", { stdio: "inherit" });

console.log("[start] Starting Next.js...");
execSync("npx next start", { stdio: "inherit" });
