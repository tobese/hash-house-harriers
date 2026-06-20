import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { CreateClubForm } from "./form";

export default async function NewClubPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Create a New Kennel</h1>
      <p className="mt-1 text-sm text-slate-500">
        Start a new Hash House Harriers club
      </p>
      <CreateClubForm />
    </div>
  );
}
