"use client";

import { useEffect, useRef, useState } from "react";

import { Icon } from "@/components/ui/Icon";

const MAX_SIDE = 2000;
const ACCEPT = "image/jpeg,image/png,image/webp";

interface Picked {
  file: File;
  url: string;
}

/** Shrink a photo in the browser (max 2000 px, JPEG) so uploads stay small on mobile data. */
async function shrink(file: File): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file, {
      imageOrientation: "from-image",
    });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas
      .getContext("2d")
      ?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((r) =>
      canvas.toBlob(r, "image/jpeg", 0.85),
    );
    if (!blob) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", {
      type: "image/jpeg",
    });
  } catch {
    return file; // the server checks and cleans it anyway
  }
}

/**
 * Prototype `.x-up` drop box + `.x-thumbs`. Keeps the chosen photos in a real
 * `<input type="file" name="photos">` so the surrounding form (Server Action) sends them.
 */
export function PhotoPicker({
  max = 30,
  existing = 0,
}: {
  max?: number;
  existing?: number;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<Picked[]>([]);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const room = max - existing;

  useEffect(() => {
    const el = input.current;
    if (!el) return;
    const transfer = new DataTransfer();
    for (const p of picked) transfer.items.add(p.file);
    el.files = transfer.files;
  }, [picked]);

  const urls = useRef<string[]>([]);
  useEffect(
    () => () => urls.current.forEach((u) => URL.revokeObjectURL(u)),
    [],
  );

  const add = async (files: FileList | File[]) => {
    const list = [...files].filter((f) => ACCEPT.split(",").includes(f.type));
    if (!list.length) {
      setNote("Use JPEG, PNG or WebP photos.");
      return;
    }
    const space = room - picked.length;
    setNote(
      list.length > space ? `Only ${Math.max(space, 0)} more photos fit.` : "",
    );
    setBusy(true);
    const small = await Promise.all(
      list.slice(0, Math.max(space, 0)).map(shrink),
    );
    setBusy(false);
    const added = small.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));
    urls.current.push(...added.map((a) => a.url));
    setPicked((current) => [...current, ...added]);
  };

  return (
    <>
      <label
        className="x-up"
        style={{ cursor: "pointer" }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void add(e.dataTransfer.files);
        }}
      >
        <Icon name="plus" />
        <b>
          {busy ? "Preparing photos…" : "Drag photos here or click to upload"}
        </b>
        At least 5 photos. Landscape works best.
        <input
          ref={input}
          type="file"
          name="photos"
          multiple
          accept={ACCEPT}
          style={{ display: "none" }}
          onChange={(e) => {
            const files = e.target.files ? [...e.target.files] : [];
            const fresh = files.filter(
              (f) => !picked.some((p) => p.file === f),
            );
            if (fresh.length) void add(fresh);
          }}
        />
      </label>
      {note && (
        <p className="x-err" role="status" style={{ marginTop: 8 }}>
          {note}
        </p>
      )}
      {picked.length > 0 && (
        <div className="x-thumbs">
          {picked.map((p, i) => (
            <div key={p.url} style={{ position: "relative" }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- local preview (blob: URL) */}
              <img
                src={p.url}
                alt={`Photo ${i + 1}`}
                className="art"
                style={{ objectFit: "cover" }}
              />
              {i === 0 && <span className="x-cover">Cover</span>}
              <button
                type="button"
                className="x-rm"
                aria-label={`Remove photo ${i + 1}`}
                onClick={() => {
                  URL.revokeObjectURL(p.url);
                  setPicked((cur) => cur.filter((x) => x !== p));
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
      <p className="m" style={{ fontSize: 12.5, marginTop: 8 }}>
        {picked.length} chosen · up to {room}. We remove location and camera
        data from every photo.
      </p>
    </>
  );
}
