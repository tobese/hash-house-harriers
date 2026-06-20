import { DefaultSession, DefaultUser } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      isSuperadmin: boolean;
      personId: string | null;
      isDevMode?: boolean;
      impersonatorId?: string | null;
      impersonating?: boolean;
    } & DefaultSession["user"];
  }

  interface User extends DefaultUser {
    isSuperadmin?: boolean;
    personId?: string | null;
    isDevMode?: boolean;
    impersonatorId?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    isSuperadmin: boolean;
    personId: string | null;
    isDevMode?: boolean;
    impersonatorId?: string | null;
  }
}
