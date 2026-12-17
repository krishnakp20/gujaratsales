"use client";

import { useCallback, useEffect, useState } from "react";
import Icon from "@/components/Icon";

// Photo wall for the Gallery page. Click a photo to see it large; arrow keys
// and the side buttons move between photos, Escape closes.
export default function GalleryGrid({ photos }) {
  const [at, setAt] = useState(null);
  const n = photos.length;
  const move = useCallback((d) => setAt((i) => (i === null ? i : (i + d + n) % n)), [n]);

  useEffect(() => {
    if (at === null) return;
    const key = (e) => {
      if (e.key === "Escape") setAt(null);
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    };
    document.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", key); document.body.style.overflow = ""; };
  }, [at, move]);

  const p = at === null ? null : photos[at];

  return (
    <>
      <div className="gal-wall">
        {photos.map((ph, i) => (
          <button key={ph.url + i} type="button" className="gal-tile reveal" style={{ "--rd": `${(i % 4) * 60}ms` }} onClick={() => setAt(i)}>
            <img src={ph.url} alt={ph.caption || "Gujarat Sales"} loading="lazy" />
            {ph.caption && <span>{ph.caption}</span>}
          </button>
        ))}
      </div>

      {p && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={p.caption || "Photo"} onClick={() => setAt(null)}>
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={p.url} alt={p.caption || "Gujarat Sales"} />
            <figcaption>{p.caption}<small>{at + 1} / {n}</small></figcaption>
          </figure>
          <button type="button" className="lb-x" aria-label="Close" onClick={() => setAt(null)}><Icon name="close" /></button>
          {n > 1 && <>
            <button type="button" className="lb-nav prev" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); move(-1); }}><Icon name="back" /></button>
            <button type="button" className="lb-nav next" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); move(1); }}><Icon name="arrow" /></button>
          </>}
        </div>
      )}
    </>
  );
}
