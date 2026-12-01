"use client";

import Link from "next/link";
import { useActionState } from "react";

import { Icon, type IconName } from "@/components/ui/Icon";

import { registerAction } from "../server/actions";
import type { FormState } from "../types";
import { useHydrated } from "./useHydrated";

const ROLES: { value: string; icon: IconName; label: string }[] = [
  { value: "buyer", icon: "search", label: "Buy or rent" },
  { value: "owner", icon: "home", label: "Owner" },
  { value: "agent", icon: "user", label: "Agent" },
];

/** Prototype "Create your account" form with role tiles. */
export function RegisterForm({
  next,
  role,
  phonePlaceholder,
}: {
  next: string;
  role: string;
  phonePlaceholder: string;
}) {
  const [state, action, pending] = useActionState(
    registerAction,
    {} as FormState,
    "/register",
  );
  const ready = useHydrated();
  const chosen = state.values?.role ?? role;
  const err = (name: string) => (state.fields?.[name] ? true : undefined);
  return (
    <form className="x-form" action={action} noValidate>
      <input type="hidden" name="next" value={next} />
      <div className="x-roles" role="radiogroup" aria-label="I want to">
        {ROLES.map((r) => (
          <label key={r.value}>
            <input
              type="radio"
              name="role"
              value={r.value}
              defaultChecked={chosen === r.value}
            />
            <Icon name={r.icon} />
            {r.label}
          </label>
        ))}
      </div>
      <label>
        Full name
        <input
          name="full_name"
          required
          placeholder="Your name"
          autoComplete="name"
          defaultValue={state.values?.full_name}
          aria-invalid={err("full_name")}
        />
      </label>
      <label>
        Email
        <input
          type="email"
          name="email"
          required
          placeholder="you@example.com"
          autoComplete="email"
          defaultValue={state.values?.email}
          aria-invalid={err("email")}
        />
      </label>
      <label>
        Mobile number
        <input
          name="phone"
          type="tel"
          required
          placeholder={phonePlaceholder}
          autoComplete="tel"
          defaultValue={state.values?.phone}
          aria-invalid={err("phone")}
        />
      </label>
      <label>
        Password
        <input
          type="password"
          name="password"
          required
          minLength={8}
          placeholder="At least 8 characters"
          autoComplete="new-password"
          aria-invalid={err("password")}
        />
      </label>
      <label className="x-ck">
        <input type="checkbox" name="terms" required />
        <span>
          I agree to the{" "}
          <Link href="/terms" style={{ textDecoration: "underline" }}>
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" style={{ textDecoration: "underline" }}>
            Privacy policy
          </Link>
        </span>
      </label>
      <div className="x-err" role="alert">
        {state.error ?? Object.values(state.fields ?? {})[0] ?? ""}
      </div>
      <button className="btn w100" type="submit" disabled={pending || !ready}>
        {pending ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}
