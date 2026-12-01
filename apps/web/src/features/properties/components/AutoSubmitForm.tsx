"use client";

import type { ComponentProps } from "react";

/** A GET form that re-runs the search as soon as a dropdown changes (prototype filter bar). */
export function AutoSubmitForm(props: ComponentProps<"form">) {
  return (
    <form
      {...props}
      onChange={(e) => {
        if (e.target instanceof HTMLSelectElement)
          e.currentTarget.requestSubmit();
      }}
    />
  );
}
