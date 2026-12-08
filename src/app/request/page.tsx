import { getCurrentUser } from "@/lib/auth";
import { RequestForm } from "./RequestForm";

export default async function RequestPage() {
  const user = await getCurrentUser();
  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <h1 className="text-3xl font-bold">Tell us about your website</h1>
      <p className="mt-3 text-slate-600">
        The more detail you give, the better your first draft. You can refine everything later by
        chatting with us — and you won&apos;t pay anything until you approve the result.
      </p>
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <RequestForm loggedIn={Boolean(user)} userName={user?.name} />
      </div>
    </div>
  );
}
