import Link from "next/link";
import { LoginForm } from "./form";

export default function LoginPage() {
  const isDevMode = process.env.AUTH_DEV_MODE === "true";

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-2xl font-bold text-slate-900">Sign In</h1>
      <p className="mt-1 text-sm text-slate-500">
        Welcome back, hasher
      </p>
      {isDevMode && (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3">
          <p className="text-xs font-medium text-amber-800">
            Dev mode active
          </p>
          <Link
            href="/dev-login"
            className="mt-1 inline-block text-xs font-semibold text-amber-700 underline hover:text-amber-800"
          >
            Login without credentials &rarr;
          </Link>
        </div>
      )}
      <LoginForm />
    </div>
  );
}
