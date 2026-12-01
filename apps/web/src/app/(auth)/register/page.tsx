import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { COUNTRY_INFO } from "@/components/ui/Flag";
import { AuthShell } from "@/features/auth/components/AuthShell";
import { RegisterForm } from "@/features/auth/components/RegisterForm";
import { SocialButtons } from "@/features/auth/components/SocialButtons";

export const metadata: Metadata = { title: "Create your account" };

async function RegisterBody({
  searchParams,
}: {
  searchParams: PageProps<"/register">["searchParams"];
}) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : "";
  const role = typeof params.role === "string" ? params.role : "buyer";
  return (
    <>
      <p className="m" style={{ margin: 0 }}>
        Already have one?{" "}
        <Link
          style={{ color: "var(--p)", fontWeight: 800 }}
          href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`}
        >
          Log in
        </Link>
      </p>
      <SocialButtons country="ae" />
      <div className="x-or">or sign up with email</div>
      <RegisterForm
        next={next || "/account"}
        role={role}
        phonePlaceholder={COUNTRY_INFO.ae.phone}
      />
    </>
  );
}

export default function RegisterPage({ searchParams }: PageProps<"/register">) {
  return (
    <AuthShell>
      <h1>Create your account</h1>
      <Suspense fallback={<p className="m">Loading…</p>}>
        <RegisterBody searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
