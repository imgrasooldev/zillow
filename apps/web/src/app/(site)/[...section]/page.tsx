import Link from "next/link";
import { Suspense } from "react";

/** Sections from the design that are not built yet (Plot Finder, Agents, Market...). */
async function ComingSoon({
  params,
}: {
  params: PageProps<"/[...section]">["params"];
}) {
  const { section } = await params;
  const name = section[0]
    .split("-")
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
  return (
    <section style={{ textAlign: "center", padding: "90px 20px" }}>
      <div className="ey">Coming soon</div>
      <h1 style={{ fontSize: 40, margin: "10px 0" }}>{name}</h1>
      <p className="m" style={{ maxWidth: 520, margin: "0 auto 22px" }}>
        This part of Basera is designed and is being built now. Meanwhile, you
        can search homes for sale and rent.
      </p>
      <Link className="btn" href="/">
        Search homes
      </Link>
    </section>
  );
}

export default function SectionPage({ params }: PageProps<"/[...section]">) {
  return (
    <div className="w">
      <Suspense fallback={null}>
        <ComingSoon params={params} />
      </Suspense>
    </div>
  );
}
