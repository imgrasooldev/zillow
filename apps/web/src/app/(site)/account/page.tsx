import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { logoutAction } from "@/features/auth/server/actions";
import { getCurrentUser } from "@/features/auth/server/session";

import styles from "./account.module.css";

export const metadata: Metadata = { title: "My account" };

const ROLE_LABEL: Record<string, string> = {
  buyer: "Buyer / renter",
  owner: "Owner",
  agent: "Agent",
  admin: "Basera team",
};

async function Profile() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");
  return (
    <section className={styles.card}>
      <div className={styles.head}>
        <span className={styles.avatar} aria-hidden="true">
          {user.full_name
            .split(" ")
            .map((p) => p[0])
            .join("")
            .slice(0, 2)
            .toUpperCase()}
        </span>
        <div>
          <h1>{user.full_name}</h1>
          <p>{user.roles.map((r) => ROLE_LABEL[r] ?? r).join(" · ")}</p>
        </div>
      </div>
      <dl className={styles.list}>
        <div>
          <dt>Email</dt>
          <dd>
            {user.email ?? "Not added"}
            {user.email && (
              <span className={user.email_verified ? styles.ok : styles.warn}>
                {user.email_verified ? "Verified" : "Not verified"}
              </span>
            )}
          </dd>
        </div>
        <div>
          <dt>Mobile</dt>
          <dd>
            {user.phone ?? "Not added"}
            {user.phone && (
              <span className={user.phone_verified ? styles.ok : styles.warn}>
                {user.phone_verified ? "Verified" : "Not verified"}
              </span>
            )}
          </dd>
        </div>
        <div>
          <dt>Member since</dt>
          <dd>
            {new Date(user.created_at).toLocaleDateString("en-GB", {
              dateStyle: "long",
            })}
          </dd>
        </div>
      </dl>
      <form action={logoutAction}>
        <button className={styles.logout}>Sign out</button>
      </form>
    </section>
  );
}

export default function AccountPage() {
  return (
    <div className="w">
      <Suspense
        fallback={<p style={{ marginTop: 32 }}>Loading your account…</p>}
      >
        <Profile />
      </Suspense>
    </div>
  );
}
