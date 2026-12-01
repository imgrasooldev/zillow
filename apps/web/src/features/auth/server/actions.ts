"use server";

import { redirect } from "next/navigation";

import type { Problem } from "@/lib/api-client";

import type { FormState } from "../types";
import { authApi } from "./backend";
import {
  endSession,
  getPendingOtp,
  setPendingOtp,
  startSession,
} from "./session";

const ROLES = new Set(["buyer", "owner", "agent"]);

type ApiProblem = Problem & {
  field?: string;
  errors?: { field: string; message: string }[];
};

function text(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

/** Only allow redirects back into this site (no open redirects). */
function safeNext(value: string): string {
  return value.startsWith("/") && !value.startsWith("//") ? value : "/account";
}

function fromProblem(
  problem: ApiProblem,
  values: Record<string, string>,
): FormState {
  const fields: Record<string, string> = {};
  if (problem.field) fields[problem.field] = problem.detail;
  for (const e of problem.errors ?? []) fields[e.field] = e.message;
  return {
    error: Object.keys(fields).length ? undefined : problem.detail,
    fields,
    values,
  };
}

export async function loginAction(
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const email = text(form, "email");
  const password = form.get("password");
  if (!email || typeof password !== "string" || !password) {
    return { error: "Enter your email and password.", values: { email } };
  }
  const result = await authApi.login(email, password);
  if (!result.ok) return fromProblem(result.problem, { email });
  await startSession(result.data, form.get("remember") === "on");
  redirect(safeNext(text(form, "next")));
}

export async function sendOtpAction(
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const phone = text(form, "phone");
  if (!phone) return { fields: { phone: "Enter your mobile number." } };
  const sent = await authApi.requestOtp(phone);
  if (!sent.ok) return fromProblem(sent.problem, { phone });
  await setPendingOtp({
    phone,
    next: safeNext(text(form, "next")),
    remember: form.get("remember") === "on",
    devCode: sent.data.dev_code,
  });
  redirect("/verify");
}

export async function verifyOtpAction(
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const pending = await getPendingOtp();
  if (!pending) redirect("/login?with=phone");
  const code = text(form, "code").replace(/\D/g, "");
  if (code.length !== 6) return { fields: { code: "Enter all 6 digits." } };
  const result = await authApi.verifyOtp(pending.phone, code);
  if (!result.ok) {
    const problem = result.problem as ApiProblem & { attempts_left?: number };
    const left = problem.attempts_left;
    return {
      error:
        problem.status === 422 && left !== undefined
          ? `${problem.detail} ${left} ${left === 1 ? "try" : "tries"} left.`
          : problem.detail,
    };
  }
  await startSession(result.data, pending.remember);
  redirect(pending.next);
}

export async function resendOtpAction(previous: FormState): Promise<FormState> {
  const pending = await getPendingOtp();
  if (!pending) redirect("/login?with=phone");
  const sent = await authApi.requestOtp(pending.phone);
  if (!sent.ok)
    return { ...previous, notice: undefined, error: sent.problem.detail };
  await setPendingOtp({ ...pending, devCode: sent.data.dev_code });
  return { notice: "We sent a new code." };
}

export async function registerAction(
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const values = {
    full_name: text(form, "full_name"),
    email: text(form, "email"),
    phone: text(form, "phone"),
    role: ROLES.has(text(form, "role")) ? text(form, "role") : "buyer",
  };
  const password = form.get("password");
  if (typeof password !== "string" || password.length < 8) {
    return { fields: { password: "Use at least 8 characters." }, values };
  }
  if (form.get("terms") !== "on") {
    return {
      error: "Please accept the Terms and Privacy policy to continue.",
      values,
    };
  }
  const result = await authApi.register({
    full_name: values.full_name,
    email: values.email,
    password,
    role: values.role,
    ...(values.phone ? { phone: values.phone } : {}),
  });
  if (!result.ok) return fromProblem(result.problem, values);
  await startSession(result.data);
  redirect(safeNext(text(form, "next")));
}

/** Email password reset is not built yet; offer sign-in with a mobile code instead. */
export async function forgotAction(
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const id = text(form, "id");
  if (!id) return { fields: { id: "Enter your email or mobile number." } };
  if (/^[+\d][\d\s\-()]{7,}$/.test(id)) {
    const sent = await authApi.requestOtp(id);
    if (!sent.ok) return fromProblem(sent.problem, { id });
    await setPendingOtp({
      phone: id,
      next: "/account",
      remember: true,
      devCode: sent.data.dev_code,
    });
    redirect("/verify");
  }
  return {
    notice:
      "Password reset by email is coming soon. For now, sign in with a code sent to your mobile number.",
    values: { id },
  };
}

export async function logoutAction(): Promise<void> {
  await endSession();
  redirect("/");
}
