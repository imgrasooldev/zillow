"use client";

import Link from "next/link";
import { useActionState } from "react";

import { forgotAction } from "../server/actions";
import type { FormState } from "../types";
import { useHydrated } from "./useHydrated";

/** Prototype "Reset your password" form. */
export function ForgotForm() {
  const [state, action, pending] = useActionState(
    forgotAction,
    {} as FormState,
    "/forgot",
  );
  const ready = useHydrated();
  return (
    <form
      className="x-form"
      action={action}
      style={{ marginTop: 18 }}
      noValidate
    >
      <label>
        Email or mobile
        <input
          name="id"
          required
          placeholder="you@example.com"
          defaultValue={state.values?.id}
          aria-invalid={state.fields?.id ? true : undefined}
        />
      </label>
      <div className="x-err" role="alert">
        {state.error ?? state.fields?.id ?? ""}
      </div>
      {state.notice && (
        <p className="x-note" role="status" style={{ margin: 0 }}>
          {state.notice}{" "}
          <Link
            href="/login?with=phone"
            style={{ fontWeight: 800, color: "var(--p)" }}
          >
            Sign in with mobile
          </Link>
        </p>
      )}
      <button className="btn w100" type="submit" disabled={pending || !ready}>
        {pending ? "Sending…" : "Send code"}
      </button>
    </form>
  );
}
