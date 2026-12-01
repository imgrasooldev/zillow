"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";

import { Icon, type IconName } from "@/components/ui/Icon";
import { useHydrated } from "@/features/auth/components/useHydrated";
import type { FormState } from "@/features/auth/types";

import { ArtSvg } from "./ListingArt";
import { ListingCard } from "./ListingCard";
import type { MarketInfo } from "../market";
import { postAdAction } from "../server/actions";
import type {
  AreaUnit,
  CountryCode,
  Listing,
  PropertyType,
} from "../types/listing";
import { formatPrice, formatSize } from "../utils/format";

const STEPS = ["Property", "Details", "Photos", "Publish"];
const TO_SQFT: Record<AreaUnit, number> = {
  sqft: 1,
  sqm: 10.7639,
  marla: 225,
  kanal: 4500,
};
const UNIT_LABEL: Record<AreaUnit, string> = {
  sqft: "sqft",
  sqm: "sqm",
  marla: "Marla",
  kanal: "Kanal",
};
const STEP_OF_FIELD: Record<string, number> = {
  kind: 0,
  city: 0,
  area: 0,
  area_name: 0,
  reference: 0,
  size: 1,
  size_value: 1,
  size_unit: 1,
  price: 1,
  title: 1,
  description: 1,
  bedrooms: 1,
  bathrooms: 1,
};

function units(country: CountryCode, kind: string): AreaUnit[] {
  if (country === "pk")
    return kind === "apartment"
      ? ["sqft", "marla"]
      : ["marla", "kanal", "sqft"];
  if (country === "sa") return ["sqm", "sqft"];
  return ["sqft", "sqm"];
}

const trim2 = (n: number) => n.toFixed(2);

/** Prototype `pageSell`: four steps on the left, a live card preview on the right. */
export function SellForm({
  country,
  market,
  trustNote,
  currency,
}: {
  country: CountryCode;
  market: MarketInfo;
  trustNote: string;
  currency: string;
}) {
  const [state, action, pending] = useActionState(
    postAdAction,
    {} as FormState,
    "/sell",
  );
  const ready = useHydrated();
  const v = state.values ?? {};
  const cities = Object.keys(market.cities);

  const [step, setStep] = useState(() => {
    const bad = Object.keys(state.fields ?? {}).map(
      (f) => STEP_OF_FIELD[f] ?? 0,
    );
    return bad.length ? Math.min(...bad) : 0;
  });
  const [purpose, setPurpose] = useState(
    v.purpose === "rent" ? "rent" : "sale",
  );
  const [kind, setKindRaw] = useState(v.kind || "apartment");
  const [city, setCity] = useState(
    v.city && cities.includes(v.city) ? v.city : cities[0],
  );
  const areas = market.cities[city].map(([a]) => a);
  const [area, setArea] = useState(
    v.area && areas.includes(v.area) ? v.area : areas[0],
  );
  const [beds, setBeds] = useState(v.beds || "2");
  const [baths, setBaths] = useState(v.baths || "2");
  const unitList = units(country, kind);
  const [unit, setUnit] = useState<AreaUnit>(
    (v.unit as AreaUnit) || unitList[0],
  );
  const setKind = (next: string) => {
    setKindRaw(next);
    setUnit(units(country, next)[0]);
  };
  const [size, setSize] = useState(v.size || "");
  const [price, setPrice] = useState(v.price || "");
  const [title, setTitle] = useState(v.title || "");
  const [titleTouched, setTitleTouched] = useState(Boolean(v.title));
  const formRef = useRef<HTMLFormElement>(null);

  const plot = kind === "plot";
  const safeUnit = unitList.includes(unit) ? unit : unitList[0];
  const kindWord: Record<string, string> = {
    apartment: "apartment",
    villa: "villa",
    house: "house",
    plot: "plot",
    commercial: "commercial unit",
  };

  const preview: Listing = (() => {
    const value =
      Number(size) > 0
        ? Number(size)
        : safeUnit === "marla"
          ? 10
          : safeUnit === "kanal"
            ? 1
            : 1200;
    const sqft = value * TO_SQFT[safeUnit];
    return {
      id: `preview-${kind}-${area}`,
      country,
      city,
      area_name: area,
      purpose: purpose as Listing["purpose"],
      property_type: kind as PropertyType,
      status: "draft",
      title: "",
      price: {
        amount: String(Number(price) > 0 ? Number(price) : 0),
        currency: "",
      },
      size: {
        value: String(value),
        unit: safeUnit,
        sqft: trim2(sqft),
        sqm: trim2(sqft / 10.7639),
        marla: trim2(sqft / 225),
      },
      bedrooms: plot ? 0 : Number(beds),
      bathrooms: plot ? 0 : Number(baths),
      latitude: null,
      longitude: null,
      description: "",
      reference: null,
      created_at: new Date(0).toISOString(),
      updated_at: new Date(0).toISOString(),
    };
  })();

  const autoTitle = plot
    ? `${formatSize(preview)} plot in ${area}`
    : `${beds}-bed ${kindWord[kind]} in ${area}`;
  const shownTitle = titleTouched ? title : autoTitle;
  const card = { ...preview, title: shownTitle || autoTitle };

  const err = (name: string) => state.fields?.[name];

  const next = () => {
    const form = formRef.current;
    if (!form) return;
    const current = form.querySelector<HTMLElement>(`[data-step="${step}"]`);
    const invalid = current?.querySelector<HTMLInputElement>(
      "input:invalid, select:invalid",
    );
    if (invalid) {
      invalid.reportValidity();
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const pick = (
    name: string,
    value: string,
    current: string,
    onPick: (v: string) => void,
    icon: IconName,
    label: string,
  ) => (
    <label key={value}>
      <input
        type="radio"
        name={name}
        value={value}
        checked={current === value}
        onChange={() => onPick(value)}
      />
      <span>
        <Icon name={icon} />
        {label}
      </span>
    </label>
  );

  return (
    <div className="w x-side" style={{ marginTop: 28 }}>
      <div className="box">
        <div className="x-steps">
          {STEPS.map((t, i) => (
            <div key={t} className={i <= step ? "on" : undefined}>
              <i />
              <small>
                {i + 1}. {t}
              </small>
            </div>
          ))}
        </div>
        <form ref={formRef} action={action} noValidate={false}>
          <input type="hidden" name="country" value={country} />

          <div data-step={0} hidden={step !== 0}>
            <h2 style={{ fontSize: 26, marginBottom: 6 }}>
              What are you listing?
            </h2>
            <p className="m">It takes about 4 minutes.</p>
            <div className="x-form">
              <div className="seg" style={{ width: "max-content" }}>
                {[
                  ["sale", "Sell"],
                  ["rent", "Rent out"],
                ].map(([value, label]) => (
                  <span
                    key={value}
                    role="radio"
                    aria-checked={purpose === value}
                    tabIndex={0}
                    className={purpose === value ? "on" : undefined}
                    style={{ cursor: "pointer" }}
                    onClick={() => setPurpose(value)}
                    onKeyDown={(e) => e.key === "Enter" && setPurpose(value)}
                  >
                    {label}
                  </span>
                ))}
              </div>
              <input type="hidden" name="purpose" value={purpose} />
              <div
                className="x-pick"
                role="radiogroup"
                aria-label="Property type"
              >
                {pick("kind", "apartment", kind, setKind, "build", "Apartment")}
                {pick(
                  "kind",
                  "villa",
                  kind,
                  setKind,
                  "home",
                  country === "pk" ? "Villa" : "Villa / townhouse",
                )}
                {pick("kind", "house", kind, setKind, "home", "House")}
                {pick("kind", "plot", kind, setKind, "area", "Plot / land")}
              </div>
              {err("kind") && <div className="x-err">{err("kind")}</div>}
              <div className="x-row">
                <label>
                  City
                  <select
                    name="city"
                    value={city}
                    onChange={(e) => {
                      setCity(e.target.value);
                      setArea(market.cities[e.target.value][0][0]);
                    }}
                  >
                    {cities.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label>
                  {market.areaWord[0].toUpperCase() + market.areaWord.slice(1)}
                  <select
                    name="area"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                  >
                    {areas.map((a) => (
                      <option key={a}>{a}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label>
                {country === "ae"
                  ? "DLD permit number (Trakheesi)"
                  : country === "sa"
                    ? "REGA advertising licence"
                    : country === "pk"
                      ? "Plot / house number"
                      : "MLS number (optional)"}
                <input
                  name="reference"
                  defaultValue={v.reference}
                  maxLength={40}
                  placeholder={
                    country === "ae"
                      ? "71XXXXXXXX"
                      : country === "sa"
                        ? "12XXXXXXXX"
                        : country === "pk"
                          ? "e.g. 123-B"
                          : ""
                  }
                  aria-invalid={Boolean(err("reference"))}
                />
                {err("reference") && (
                  <span className="x-err">{err("reference")}</span>
                )}
              </label>
            </div>
          </div>

          <div data-step={1} hidden={step !== 1}>
            <h2 style={{ fontSize: 26, marginBottom: 14 }}>
              Tell buyers about it
            </h2>
            <div className="x-form">
              {!plot && (
                <div className="x-row">
                  <label>
                    Bedrooms
                    <select
                      name="beds"
                      value={beds}
                      onChange={(e) => setBeds(e.target.value)}
                    >
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                        <option key={n} value={n}>
                          {n === 0 ? "Studio" : n}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Bathrooms
                    <select
                      name="baths"
                      value={baths}
                      onChange={(e) => setBaths(e.target.value)}
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                        <option key={n}>{n}</option>
                      ))}
                    </select>
                  </label>
                </div>
              )}
              <div className="x-row">
                <label>
                  Size
                  <span style={{ display: "flex", gap: 6 }}>
                    <input
                      type="number"
                      name="size"
                      min="0.01"
                      step="any"
                      required
                      value={size}
                      onChange={(e) => setSize(e.target.value)}
                      aria-invalid={Boolean(err("size") || err("size_value"))}
                    />
                    <select
                      name="unit"
                      aria-label="Size unit"
                      value={safeUnit}
                      onChange={(e) => setUnit(e.target.value as AreaUnit)}
                      style={{ width: "auto" }}
                    >
                      {unitList.map((u) => (
                        <option key={u} value={u}>
                          {UNIT_LABEL[u]}
                        </option>
                      ))}
                    </select>
                  </span>
                  {(err("size") || err("size_value")) && (
                    <span className="x-err">
                      {err("size") ?? err("size_value")}
                    </span>
                  )}
                </label>
                <label>
                  {purpose === "rent"
                    ? `Rent per ${country === "ae" || country === "sa" ? "year" : "month"}`
                    : "Asking price"}{" "}
                  ({currency})
                  <input
                    type="number"
                    name="price"
                    min="1"
                    step="any"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    aria-invalid={Boolean(err("price"))}
                  />
                  {err("price") && (
                    <span className="x-err">{err("price")}</span>
                  )}
                </label>
              </div>
              <div
                className="x-k"
                style={{ background: "var(--soft)", boxShadow: "none" }}
              >
                <Icon name="spark" />
                <b style={{ fontSize: 17, display: "block", marginTop: 6 }}>
                  {Number(price) > 0 ? formatPrice(card) : "Set a fair price"}
                </b>
                <small>
                  A clear title, the real size and a fair price get you more
                  calls. A price estimate for {area} is coming soon.
                </small>
              </div>
              <label>
                Title
                <input
                  name="title"
                  value={shownTitle}
                  maxLength={160}
                  onChange={(e) => {
                    setTitleTouched(true);
                    setTitle(e.target.value);
                  }}
                  aria-invalid={Boolean(err("title"))}
                />
                {err("title") && <span className="x-err">{err("title")}</span>}
              </label>
              <label>
                Description
                <textarea
                  name="description"
                  rows={4}
                  maxLength={4000}
                  defaultValue={v.description}
                  placeholder="Light, views, recent upgrades, what is nearby..."
                />
              </label>
            </div>
          </div>

          <div data-step={2} hidden={step !== 2}>
            <h2 style={{ fontSize: 26, marginBottom: 14 }}>
              Add photos and a tour
            </h2>
            <div className="x-up off" aria-disabled="true">
              <Icon name="plus" />
              <b>Photo upload is coming soon</b>
              For now your ad shows a drawing of the home. You can add photos
              later.
            </div>
            <div className="x-thumbs">
              {[0, 1, 2, 3, 4].map((k) => (
                <div key={k}>
                  <ArtSvg
                    seed={k * 7 + 3}
                    kind={
                      plot
                        ? "Plot"
                        : kind === "apartment"
                          ? "Apartment"
                          : "House"
                    }
                    uid={`sell${k}`}
                  />
                </div>
              ))}
            </div>
            <div className="x-g2" style={{ marginTop: 16 }}>
              <div className="x-k">
                <Icon name="cube" />
                <b style={{ fontSize: 16, display: "block", marginTop: 6 }}>
                  Free 3D tour
                </b>
                <small>Booking our photographer is coming soon.</small>
              </div>
              <div className="x-k">
                <Icon name="play" />
                <b style={{ fontSize: 16, display: "block", marginTop: 6 }}>
                  Video walkthrough
                </b>
                <small>Adding a YouTube or TikTok link is coming soon.</small>
              </div>
            </div>
          </div>

          <div data-step={3} hidden={step !== 3}>
            <h2 style={{ fontSize: 26, marginBottom: 6 }}>
              Review and publish
            </h2>
            <p className="m">Check the details. {trustNote}</p>
            <table>
              <tbody>
                <tr>
                  <td>Listing</td>
                  <td className="r">
                    <b>{card.title}</b>
                  </td>
                </tr>
                <tr>
                  <td>Location</td>
                  <td className="r">
                    {area}, {city}
                  </td>
                </tr>
                <tr>
                  <td>{purpose === "rent" ? "Rent" : "Price"}</td>
                  <td className="r">
                    <b>{Number(price) > 0 ? formatPrice(card) : "–"}</b>
                  </td>
                </tr>
                <tr>
                  <td>Size</td>
                  <td className="r">
                    {Number(size) > 0 ? formatSize(card) : "–"}
                  </td>
                </tr>
              </tbody>
            </table>
            <div
              className="x-pick"
              style={{ gridTemplateColumns: "repeat(3,1fr)", marginTop: 18 }}
            >
              <label>
                <input type="radio" name="plan" value="basic" defaultChecked />
                <span>
                  <b>Basic</b>Free<small className="m">30 days</small>
                </span>
              </label>
              {[
                ["Featured", "3× more views"],
                ["Premium", "Top of search"],
              ].map(([name, text]) => (
                <label key={name} title="Coming soon">
                  <input
                    type="radio"
                    name="plan"
                    value={name.toLowerCase()}
                    disabled
                  />
                  <span style={{ opacity: 0.6 }}>
                    <b>{name}</b>Coming soon<small className="m">{text}</small>
                  </span>
                </label>
              ))}
            </div>
            {state.error && (
              <div className="x-err" role="alert" style={{ marginTop: 14 }}>
                {state.error}
              </div>
            )}
          </div>

          <div className="x-row x-sp" style={{ marginTop: 22 }}>
            {step > 0 ? (
              <button
                type="button"
                className="btn line"
                onClick={() => setStep((s) => s - 1)}
                style={{ flex: "none" }}
              >
                Back
              </button>
            ) : (
              <Link
                className="btn line"
                href="/estimate"
                style={{ flex: "none" }}
              >
                Get an estimate first
              </Link>
            )}
            {step < STEPS.length - 1 ? (
              <button
                key="next"
                type="button"
                className="btn"
                onClick={next}
                disabled={!ready}
                style={{ flex: "none" }}
              >
                Continue
              </button>
            ) : (
              <button
                key="publish"
                type="submit"
                className="btn"
                disabled={pending || !ready}
                style={{ flex: "none" }}
              >
                {pending ? "Publishing…" : "Publish listing"}
              </button>
            )}
          </div>
        </form>
      </div>

      <div style={{ position: "sticky", top: 12 }}>
        <div
          className="m"
          style={{
            fontWeight: 800,
            fontSize: 12.5,
            letterSpacing: ".1em",
            marginBottom: 8,
          }}
        >
          LIVE PREVIEW
        </div>
        <div style={{ pointerEvents: "none" }} aria-hidden="true">
          <ListingCard
            listing={card}
            uid="sellprev"
            footRight="Just listed"
            priceLabel={Number(price) > 0 ? undefined : "Your price"}
          />
        </div>
        <div className="x-k" style={{ marginTop: 14 }}>
          <small>What happens next</small>
          <b style={{ fontSize: 18, display: "block", margin: "4px 0" }}>
            Checked, then live
          </b>
          <small>
            The Basera team checks every ad before it goes live. You can follow
            it in My Properties.
          </small>
        </div>
      </div>
    </div>
  );
}
