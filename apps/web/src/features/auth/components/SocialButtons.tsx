"use client";

import { useState } from "react";

import { Icon } from "@/components/ui/Icon";

/** Prototype social sign-in buttons. Providers are not connected yet, so they say so. */
export function SocialButtons({ country = "ae" }: { country?: string }) {
  const [notice, setNotice] = useState<string | null>(null);
  const soon = (name: string) => () =>
    setNotice(
      `${name} sign-in is coming soon. Use email or your mobile number for now.`,
    );
  return (
    <>
      <div className="x-soc">
        <button type="button" onClick={soon("Google")}>
          <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z"
            />
            <path
              fill="#34A853"
              d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z"
            />
            <path
              fill="#FBBC05"
              d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2z"
            />
            <path
              fill="#EA4335"
              d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10c.8-2.4 3-4.1 5.6-4.1z"
            />
          </svg>
          Continue with Google
        </button>
        <button type="button" onClick={soon("Apple")}>
          <svg
            className="i"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9s-2-.9-3.4-.9A5 5 0 0 0 3.4 9.3c-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.4.8 2.2-1.3 3-2.5a10 10 0 0 0 1.4-2.8 4.3 4.3 0 0 1-2.6-4.2zM13.9 5c.7-.9 1.2-2 1-3.2-1 0-2.2.7-3 1.5-.6.7-1.2 1.9-1 3.1 1.1.1 2.3-.6 3-1.4z" />
          </svg>
          Continue with Apple
        </button>
        {country === "ae" && (
          <button type="button" onClick={soon("UAE PASS")}>
            <Icon name="shield" />
            Continue with UAE PASS
          </button>
        )}
        {country === "sa" && (
          <button type="button" onClick={soon("Nafath")}>
            <Icon name="shield" />
            Continue with Nafath
          </button>
        )}
      </div>
      {notice && (
        <p
          className="x-note"
          role="status"
          style={{ marginTop: -10, marginBottom: 14 }}
        >
          {notice}
        </p>
      )}
    </>
  );
}
