import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { compare } from "bcrypt-ts";
import { prisma } from "./prisma";

function isDevMode() {
  return process.env.AUTH_DEV_MODE === "true";
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [
    Google,
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = credentials.email as string;
        const password = credentials.password as string;

        const user = await prisma.user.findUnique({
          where: { email },
        });

        if (!user || !user.passwordHash) {
          return null;
        }

        const isValid = await compare(password, user.passwordHash);
        if (!isValid) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
        };
      },
    }),
    ...(isDevMode()
      ? [
          Credentials({
            id: "dev-login",
            name: "Dev Login",
            credentials: {
              userId: { label: "User ID", type: "text" },
              impersonatorId: { label: "Impersonator ID", type: "text" },
            },
            async authorize(credentials) {
              if (!isDevMode()) return null;
              if (!credentials?.userId) return null;

              const user = await prisma.user.findUnique({
                where: { id: credentials.userId as string },
              });

              if (!user) return null;

              return {
                id: user.id,
                email: user.email,
                name: user.name,
                image: user.image,
                isDevMode: true,
                impersonatorId: (credentials.impersonatorId as string) || null,
              };
            },
          }),
        ]
      : []),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        const dbUser = await prisma.user.findUnique({
          where: { id: user.id },
          include: { person: true },
        });
        token.isSuperadmin = dbUser?.isSuperadmin ?? false;
        token.personId = dbUser?.person?.id ?? null;
        token.isDevMode = user.isDevMode ?? false;
        token.impersonatorId = user.impersonatorId ?? null;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.isSuperadmin = token.isSuperadmin as boolean;
        session.user.personId = token.personId as string | null;
        session.user.isDevMode = token.isDevMode as boolean;
        session.user.impersonatorId = token.impersonatorId as string | null;
        session.user.impersonating = !!token.impersonatorId;
      }
      return session;
    },
  },
});
