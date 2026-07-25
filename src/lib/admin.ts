import { redirect } from "next/navigation";
import type { Session } from "next-auth";
import { auth } from "@/auth";

export async function requireAdminSession(): Promise<Session> {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/admin");
  }
  const emails =
    process.env.ADMIN_EMAILS?.split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean) ?? [];
  const email = session.user.email?.toLowerCase();
  const allowed =
    Boolean(session.user.isAdmin) || (email !== undefined && emails.includes(email));
  if (!allowed) {
    redirect("/");
  }
  return session;
}
