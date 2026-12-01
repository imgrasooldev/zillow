import Link from "next/link";

import { getCurrentUser } from "../server/session";

/** Header sign-in area (prototype: "Log in" / "Sign up", or the user's initials). Inside <Suspense>. */
export async function HeaderAccount() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <>
        <Link className="lg7" href="/login">
          Log in
        </Link>
        <Link className="lg7 b" href="/register">
          Sign up
        </Link>
      </>
    );
  }
  const initials = user.full_name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <Link className="ume" href="/account" aria-label={`My account (${user.full_name})`}>
      <i>{initials}</i>
      {user.full_name.split(" ")[0]}
    </Link>
  );
}
