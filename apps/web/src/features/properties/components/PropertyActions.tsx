"use client";

import { useState } from "react";

import { Icon } from "@/components/ui/Icon";

/** Save / Share / Hide row on the property page. Share works now; the other two come later. */
export function PropertyActions({ title }: { title: string }) {
  const [note, setNote] = useState("");

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setNote("Link copied");
    } catch {
      /* the visitor closed the share sheet */
    }
  };

  const soon = (what: string) => setNote(`${what} is coming soon`);

  return (
    <div className="acts" aria-live="polite">
      <button type="button" onClick={() => soon("Saving homes")}>
        <Icon name="heart" />
        Save
      </button>
      <button type="button" onClick={share}>
        <Icon name="mail" />
        {note === "Link copied" ? "Copied" : "Share"}
      </button>
      <button type="button" onClick={() => soon("Hiding homes")}>
        <Icon name="eye" />
        Hide
      </button>
      {note && note !== "Link copied" && (
        <span className="x-pill p" role="status">
          {note}
        </span>
      )}
    </div>
  );
}
