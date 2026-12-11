"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSpecialOffersClient, getSpecialOffersDatabase, staffSessionCookie } from "@/lib/special-offers-server";

const sessionDuration = 30 * 60;

export async function signIn(form: FormData) {
  const email = form.get("email");
  const password = form.get("password");
  const auth = createSpecialOffersClient();
  if (!auth || typeof email !== "string" || typeof password !== "string" ||
    !email.trim() || email.length > 254 || !password || password.length > 1024) {
    redirect("/login?error=1");
  }

  const { data, error } = await auth.auth.signInWithPassword({ email: email.trim(), password });
  const session = data.session;
  if (error || !session || !(await getSpecialOffersDatabase(session.access_token))) {
    redirect("/login?error=1");
  }

  (await cookies()).set(staffSessionCookie, session.access_token, {
    path: "/",
    secure: true,
    httpOnly: true,
    sameSite: "lax",
    maxAge: Math.min(session.expires_in, sessionDuration),
  });
  redirect("/admin/special-offers");
}

export async function signOut() {
  (await cookies()).set(staffSessionCookie, "", {
    path: "/", secure: true, httpOnly: true, sameSite: "lax", maxAge: 0,
  });
  redirect("/login");
}
