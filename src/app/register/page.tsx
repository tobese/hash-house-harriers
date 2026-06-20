import { RegisterForm } from "./form";

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-2xl font-bold text-slate-900">Create Account</h1>
      <p className="mt-1 text-sm text-slate-500">
        Join the Hash House Harriers network
      </p>
      <RegisterForm />
    </div>
  );
}
