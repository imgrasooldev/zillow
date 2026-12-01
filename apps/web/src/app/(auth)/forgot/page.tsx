import type { Metadata } from "next";
import Link from "next/link";

import { AuthShell } from "@/features/auth/components/AuthShell";
import { ForgotForm } from "@/features/auth/components/ForgotForm";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPage() {
  return (
    <AuthShell>
      <Link className="m" href="/login">
        ‹ Back to log in
      </Link>
      <h1 style={{ marginTop: 14 }}>Reset your password</h1>
      <p className="m">
        Enter the email or mobile number on your account. We will send you a
        6-digit code.
      </p>
      <ForgotForm />
    </AuthShell>
  );
}
