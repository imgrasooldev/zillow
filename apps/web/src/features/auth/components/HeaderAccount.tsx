import Link from "next/link";

import { getCurrentUser } from "../server/session";

export function SignInLink() {
  return (
    <Link className="lg" href="/login">
      Log in<span className="lgx"> or sign up</span>
    </Link>
  );
}

/** Header sign-in area (Souk Red: "Log in or sign up", or the user's initials). Inside <Suspense>. */
export async function HeaderAccount() {
  const user = await getCurrentUser();
  if (!user) return <SignInLink />;
  const initials = user.full_name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <Link
      className="ume"
      href="/account"
      aria-label={`My account (${user.full_name})`}
    >
      <i>{initials}</i>
      {user.full_name.split(" ")[0]}
    </Link>
  );
}
