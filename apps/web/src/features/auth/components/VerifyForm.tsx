"use client";

import { useActionState, useEffect, useRef, useState } from "react";

import { resendOtpAction, verifyOtpAction } from "../server/actions";
import type { FormState } from "../types";
import { useHydrated } from "./useHydrated";

const empty: FormState = {};
const RESEND_SECONDS = 30;

/** Prototype "Enter the code" form: six boxes, auto-advance, paste a whole code, resend timer. */
export function VerifyForm() {
  const [state, action, pending] = useActionState(
    verifyOtpAction,
    empty,
    "/verify",
  );
  const [resendState, resend, resending] = useActionState(
    resendOtpAction,
    empty,
  );
  const ready = useHydrated();
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [left, setLeft] = useState(RESEND_SECONDS);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (left <= 0) return;
    const timer = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);

  const put = (index: number, value: string) => {
    const clean = value.replace(/\D/g, "");
    if (clean.length > 1) {
      const next = clean.slice(0, 6).split("");
      setDigits(Array.from({ length: 6 }, (_, i) => next[i] ?? ""));
      boxes.current[Math.min(next.length, 5)]?.focus();
      return;
    }
    setDigits((d) => d.map((x, i) => (i === index ? clean : x)));
    if (clean && index < 5) boxes.current[index + 1]?.focus();
  };

  return (
    <>
      <form
        className="x-form"
        action={action}
        style={{ marginTop: 18 }}
        noValidate
      >
        <input type="hidden" name="code" value={digits.join("")} />
        <div className="x-otp" role="group" aria-label="6-digit code">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                boxes.current[i] = el;
              }}
              inputMode="numeric"
              autoComplete={i === 0 ? "one-time-code" : "off"}
              maxLength={i === 0 ? 6 : 1}
              aria-label={`Digit ${i + 1}`}
              value={d}
              autoFocus={i === 0}
              onChange={(e) => put(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Backspace" && !d && i > 0)
                  boxes.current[i - 1]?.focus();
              }}
            />
          ))}
        </div>
        <div className="x-err" role="alert">
          {state.error ?? state.fields?.code ?? resendState.error ?? ""}
        </div>
        {resendState.notice && (
          <p className="x-note" role="status" style={{ margin: 0 }}>
            {resendState.notice}
          </p>
        )}
        <button className="btn w100" type="submit" disabled={pending || !ready}>
          {pending ? "Checking…" : "Verify and continue"}
        </button>
      </form>
      <form
        action={() => {
          setLeft(RESEND_SECONDS);
          resend();
        }}
      >
        <p className="m" style={{ fontSize: 13.5, marginTop: 16 }}>
          Did not get it?{" "}
          <button
            type="submit"
            disabled={left > 0 || resending || !ready}
            style={{
              border: 0,
              background: "none",
              padding: 0,
              font: "inherit",
              color: "var(--p)",
              fontWeight: 800,
              cursor: left > 0 ? "default" : "pointer",
              opacity: left > 0 ? 0.6 : 1,
            }}
          >
            Send again
          </button>
          {left > 0 && ` in 0:${String(left).padStart(2, "0")}`}
        </p>
      </form>
    </>
  );
}
