/**
 * Dev Auth — Reusable helpers for dev-mode authentication.
 *
 * ## Integration Steps
 *
 * ### 1. Environment
 *   AUTH_DEV_MODE=true
 *
 * ### 2. next-auth.d.ts
 *   Extend JWT and Session with:
 *     isDevMode: boolean
 *     impersonatorId?: string
 *     impersonating?: boolean
 *
 * ### 3. NextAuth config (auth.ts)
 *
 *   Add a "credentials" provider for dev login (in addition to your real one):
 *
 *   ```ts
 *   Credentials({
 *     id: "dev-login",
 *     name: "Dev Login",
 *     credentials: {
 *       userId: { label: "User ID", type: "text" },
 *       impersonatorId: { label: "Impersonator ID", type: "text" },
 *     },
 *     async authorize(credentials) {
 *       if (!isDevMode()) return null;
 *       const user = await prisma.user.findUnique({
 *         where: { id: credentials.userId as string },
 *       });
 *       if (!user) return null;
 *       return {
 *         id: user.id,
 *         email: user.email,
 *         name: user.name,
 *         image: user.image,
 *         isDevMode: true,
 *         impersonatorId: credentials.impersonatorId as string | undefined,
 *       };
 *     },
 *   }),
 *   ```
 *
 *   In jwt callback, forward isDevMode and impersonatorId to the token.
 *   In session callback, forward them to the session.
 *
 * ### 4. Layout
 *   Import and render `<DevToolbar />` conditionally when isDevMode().
 *
 * ### 5. Dev login page
 *   Create /app/dev-login/page.tsx that fetches users and renders
 *   `<DevLoginPage users={users} />`.
 */

export function isDevMode(): boolean {
  return process.env.AUTH_DEV_MODE === "true";
}
