"use client";

import { useRef, useState } from "react";
import { uploadPhoto } from "@/lib/adminApi";
import Icon from "@/components/Icon";

// Upload button for shop photos. Each picture is made smaller in the browser,
// saved on our server, and onAdd(link) is called with its link.
const MAX_SIDE = 1600;
const MAX_BYTES = 850 * 1024; // the server takes up to 900 KB

async function shrink(file) {
  const bmp = await createImageBitmap(file).catch(() => null);
  if (!bmp) throw new Error(`"${file.name}" could not be read. Please use a JPG, PNG or WebP photo.`);
  let side = Math.min(MAX_SIDE, Math.max(bmp.width, bmp.height));
  for (const q of [0.85, 0.75, 0.65, 0.6, 0.6]) {
    const k = side / Math.max(bmp.width, bmp.height);
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(bmp.width * k));
    c.height = Math.max(1, Math.round(bmp.height * k));
    const g = c.getContext("2d");
    g.drawImage(bmp, 0, 0, c.width, c.height);
    let blob = await new Promise((ok) => c.toBlob(ok, "image/webp", q));
    if (blob?.type !== "image/webp") { // Safari cannot make WebP: use JPG on white
      g.globalCompositeOperation = "destination-over";
      g.fillStyle = "#fff";
      g.fillRect(0, 0, c.width, c.height);
      blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", q));
    }
    if (blob && blob.size <= MAX_BYTES) return blob;
    side = Math.round(side * 0.8);
  }
  throw new Error(`"${file.name}" is too big. Please choose a smaller photo.`);
}

export default function PhotoUpload({ onAdd, onError, onBusy, multiple = false, label = "Upload photo" }) {
  const input = useRef(null);
  const [busy, setBusy] = useState("");

  async function pick(e) {
    const files = [...e.target.files];
    e.target.value = ""; // so the same file can be picked again
    if (!files.length) return;
    onError(""); onBusy?.(true);
    const failed = [];
    for (const [i, file] of files.entries()) {
      setBusy(files.length > 1 ? `Uploading ${i + 1} of ${files.length}…` : "Uploading…");
      try { onAdd((await uploadPhoto(await shrink(file))).url); }
      catch (ex) { failed.push(ex.message); }
    }
    if (failed.length) onError(failed.join(" "));
    setBusy(""); onBusy?.(false);
  }

  return (
    <>
      <input ref={input} type="file" accept="image/*" multiple={multiple} hidden onChange={pick} />
      <button type="button" className="abtn abtn-line sm" disabled={!!busy} onClick={() => input.current.click()}>
        <Icon name="image" /> {busy || label}
      </button>
    </>
  );
}
