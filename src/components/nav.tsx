import Link from "next/link";
import { auth, signOut } from "@/lib/auth";

export async function Nav() {
  const session = await auth();

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-xl font-bold text-hash">
          Hash House Harriers
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/clubs" className="font-medium text-slate-600 hover:text-slate-900">
            Clubs
          </Link>
          <Link href="/runs" className="font-medium text-slate-600 hover:text-slate-900">
            Runs
          </Link>
          {session?.user ? (
            <>
              <Link href="/my-clubs" className="font-medium text-slate-600 hover:text-slate-900">
                My Kennels
              </Link>
              <span className="text-slate-400">{session.user.name ?? session.user.email}</span>
              <form
                action={async () => {
                  "use server";
                  await signOut();
                }}
              >
                <button type="submit" className="rounded bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-200">
                  Sign Out
                </button>
              </form>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded bg-hash px-3 py-1.5 text-sm font-medium text-white hover:bg-hash-dark"
            >
              Sign In
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
