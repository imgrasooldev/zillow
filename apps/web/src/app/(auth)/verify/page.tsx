import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AuthShell } from "@/features/auth/components/AuthShell";
import { VerifyForm } from "@/features/auth/components/VerifyForm";
import { getPendingOtp } from "@/features/auth/server/session";

export const metadata: Metadata = { title: "Enter the code" };

/** Show the number with the middle hidden, e.g. +97150•••4321. */
function masked(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  return digits.length > 7
    ? `${digits.slice(0, 6)}•••${digits.slice(-4)}`
    : digits;
}

async function VerifyBody() {
  const pending = await getPendingOtp();
  if (!pending) redirect("/login?with=phone");
  return (
    <>
      <p className="m">
        We sent a 6-digit code to{" "}
        <b style={{ color: "var(--ink)" }}>{masked(pending.phone)}</b>.
        {pending.devCode && (
          <>
            {" "}
            Development code:{" "}
            <b style={{ color: "var(--ink)" }}>{pending.devCode}</b>
          </>
        )}
      </p>
      <VerifyForm />
    </>
  );
}

export default function VerifyPage() {
  return (
    <AuthShell>
      <Link className="m" href="/login?with=phone">
        ‹ Back
      </Link>
      <h1 style={{ marginTop: 14 }}>Enter the code</h1>
      <Suspense fallback={<p className="m">Loading…</p>}>
        <VerifyBody />
      </Suspense>
    </AuthShell>
  );
}
