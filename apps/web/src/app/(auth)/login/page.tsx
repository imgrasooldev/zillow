import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { COUNTRY_INFO } from "@/components/ui/Flag";
import { AuthShell, TermsNote } from "@/features/auth/components/AuthShell";
import {
  EmailLoginForm,
  PhoneLoginForm,
} from "@/features/auth/components/LoginPanel";
import { SocialButtons } from "@/features/auth/components/SocialButtons";

export const metadata: Metadata = { title: "Log in" };

async function LoginBody({
  searchParams,
}: {
  searchParams: PageProps<"/login">["searchParams"];
}) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : "";
  const mode = params.with === "phone" ? "phone" : "email";
  const tab = (value: string) =>
    `/login?with=${value}${next ? `&next=${encodeURIComponent(next)}` : ""}`;
  return (
    <>
      <p className="m" style={{ margin: 0 }}>
        New to Basera?{" "}
        <Link
          style={{ color: "var(--p)", fontWeight: 800 }}
          href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`}
        >
          Create an account
        </Link>
      </p>
      <SocialButtons country="ae" />
      <div className="x-or">or</div>
      <div className="seg" style={{ marginBottom: 16 }}>
        <Link href={tab("email")} replace>
          <span className={mode === "email" ? "on" : undefined}>Email</span>
        </Link>
        <Link href={tab("phone")} replace>
          <span className={mode === "phone" ? "on" : undefined}>
            Mobile number
          </span>
        </Link>
      </div>
      {mode === "email" ? (
        <EmailLoginForm next={next || "/account"} />
      ) : (
        <PhoneLoginForm
          next={next || "/account"}
          placeholder={COUNTRY_INFO.ae.phone}
        />
      )}
    </>
  );
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthShell>
      <h1>Welcome back</h1>
      <Suspense fallback={<p className="m">Loading…</p>}>
        <LoginBody searchParams={searchParams} />
      </Suspense>
      <TermsNote />
    </AuthShell>
  );
}
