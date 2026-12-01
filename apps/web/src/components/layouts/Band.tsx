import Link from "next/link";
import type { ReactNode } from "react";

/** Prototype `band()`: the grey title strip at the top of inner pages. */
export function Band({
  eyebrow,
  title,
  text,
  crumb,
  home,
}: {
  eyebrow: string;
  title: string;
  text?: ReactNode;
  crumb?: string;
  /** First crumb (the country's full name in the prototype). */
  home: string;
}) {
  return (
    <section className="x-band">
      <div className="w">
        <div className="x-crumb">
          <Link href="/">{home}</Link>›<span>{crumb ?? title}</span>
        </div>
        <div className="ey">{eyebrow}</div>
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
    </section>
  );
}
