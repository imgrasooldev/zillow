"use client";

import Link from "next/link";
import { useActionState } from "react";

import { loginAction, sendOtpAction } from "../server/actions";
import type { FormState } from "../types";
import { useHydrated } from "./useHydrated";

const empty: FormState = {};

function KeepSignedIn() {
  return (
    <label className="x-ck">
      <input type="checkbox" name="remember" defaultChecked />
      Keep me signed in
    </label>
  );
}

/** Prototype login form, email mode. */
export function EmailLoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(loginAction, empty, "/login");
  const ready = useHydrated();
  return (
    <form className="x-form" action={action} noValidate>
      <input type="hidden" name="next" value={next} />
      <label>
        Email
        <input
          type="email"
          name="email"
          required
          placeholder="you@example.com"
          autoComplete="username"
          defaultValue={state.values?.email}
          aria-invalid={state.fields?.email ? true : undefined}
        />
      </label>
      <label>
        <span className="x-row x-sp">
          Password
          <Link href="/forgot" style={{ color: "var(--p)", flex: "none" }}>
            Forgot password?
          </Link>
        </span>
        <input
          type="password"
          name="password"
          required
          minLength={8}
          placeholder="At least 8 characters"
          autoComplete="current-password"
        />
      </label>
      <KeepSignedIn />
      <div className="x-err" role="alert">
        {state.error ?? state.fields?.email ?? state.fields?.password ?? ""}
      </div>
      <button className="btn w100" type="submit" disabled={pending || !ready}>
        {pending ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}

/** Prototype login form, mobile mode: sends a code and moves to /verify. */
export function PhoneLoginForm({
  next,
  placeholder,
}: {
  next: string;
  placeholder: string;
}) {
  const [state, action, pending] = useActionState(
    sendOtpAction,
    empty,
    "/login?with=phone",
  );
  const ready = useHydrated();
  return (
    <form className="x-form" action={action} noValidate>
      <input type="hidden" name="next" value={next} />
      <label>
        Mobile number
        <input
          name="phone"
          type="tel"
          required
          placeholder={placeholder}
          autoComplete="tel"
          defaultValue={state.values?.phone}
          aria-invalid={state.fields?.phone ? true : undefined}
        />
      </label>
      <KeepSignedIn />
      <div className="x-err" role="alert">
        {state.error ?? state.fields?.phone ?? ""}
      </div>
      <button className="btn w100" type="submit" disabled={pending || !ready}>
        {pending ? "Sending code…" : "Send code"}
      </button>
    </form>
  );
}
