import Link from "next/link";

export default function Home() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 text-center">
      <h1 className="text-5xl font-bold tracking-tight text-slate-900">
        Hash House Harriers
      </h1>
      <p className="mt-4 text-xl text-slate-500">
        A drinking club with a running problem
      </p>
      <p className="mt-2 text-slate-400">
        Manage your kennel, track runs, and keep your hashers organized
      </p>
      <div className="mt-10 flex items-center justify-center gap-4">
        <Link
          href="/clubs"
          className="rounded-lg bg-hash px-6 py-3 text-base font-semibold text-white shadow hover:bg-hash-dark"
        >
          Find a Club
        </Link>
        <Link
          href="/register"
          className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-base font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
        >
          Create Account
        </Link>
      </div>
      <div className="mt-20 grid grid-cols-1 gap-8 text-left sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Clubs</h3>
          <p className="mt-2 text-sm text-slate-500">
            Create and manage your kennel. Add members, assign roles, and keep everything in one place.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Runs</h3>
          <p className="mt-2 text-sm text-slate-500">
            Schedule hashes, assign hares, track attendance, and collect hash cash — all with run numbering.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Members</h3>
          <p className="mt-2 text-sm text-slate-500">
            Keep your roster of harriers and harriettes with their hash names, roles, and run history.
          </p>
        </div>
      </div>
    </div>
  );
}
