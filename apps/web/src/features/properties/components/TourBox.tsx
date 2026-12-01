"use client";

import { useState } from "react";

import { Icon } from "@/components/ui/Icon";

const SLOTS = ["10:00 am", "12:30 pm", "4:00 pm", "6:30 pm"];

/** Prototype "Tour this home" box: next five days and four time slots. Booking itself comes later. */
export function TourBox({ days }: { days: { label: string; day: number }[] }) {
  const [mode, setMode] = useState(0);
  const [day, setDay] = useState(Math.min(2, days.length - 1));
  const [slot, setSlot] = useState(2);
  const [sent, setSent] = useState(false);

  return (
    <div className="box">
      <b style={{ fontSize: 18 }}>Tour this home</b>
      <div className="seg" style={{ margin: "12px 0 4px", width: "100%" }}>
        {["In person", "Video chat"].map((m, i) => (
          <span
            key={m}
            role="button"
            tabIndex={0}
            className={i === mode ? "on" : undefined}
            style={{ flex: 1, justifyContent: "center", cursor: "pointer" }}
            onClick={() => setMode(i)}
            onKeyDown={(e) => e.key === "Enter" && setMode(i)}
          >
            {m}
          </span>
        ))}
      </div>
      <div className="days">
        {days.map((d, i) => (
          <span
            key={d.label + d.day}
            role="button"
            tabIndex={0}
            className={i === day ? "on" : undefined}
            style={{ cursor: "pointer" }}
            onClick={() => setDay(i)}
            onKeyDown={(e) => e.key === "Enter" && setDay(i)}
          >
            {d.label}
            <b>{d.day}</b>
          </span>
        ))}
      </div>
      <div className="slots">
        {SLOTS.map((t, i) => (
          <span
            key={t}
            role="button"
            tabIndex={0}
            className={i === slot ? "on" : undefined}
            style={{ cursor: "pointer" }}
            onClick={() => setSlot(i)}
            onKeyDown={(e) => e.key === "Enter" && setSlot(i)}
          >
            {t}
          </span>
        ))}
      </div>
      <button type="button" className="btn w100" onClick={() => setSent(true)}>
        <Icon name="cal" />
        Request a tour
      </button>
      <div
        className="m"
        style={{ fontSize: 12.5, textAlign: "center", marginTop: 8 }}
        role="status"
      >
        {sent
          ? "Booking tours online is coming soon. Please check back shortly."
          : "Free, no obligation. Cancel any time."}
      </div>
    </div>
  );
}
