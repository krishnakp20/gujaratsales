"use client";

import { useState } from "react";
import { artFor } from "@/lib/site";

// Product photos: large photo that zooms where the mouse points, with thumbnails.
export default function Gallery({ images = [], name, categorySlug, off = 0 }) {
  const [n, setN] = useState(0);
  const [zoom, setZoom] = useState(null);
  const im = images[n];

  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setZoom(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <div className="gal">
      <div className={`gal-main${zoom ? " zoom" : ""}`} onMouseMove={im ? move : undefined} onMouseLeave={() => setZoom(null)}
        style={im ? undefined : { background: artFor(categorySlug) }}>
        {im && <img key={im.url} src={im.url} alt={im.alt || name} style={zoom ? { transformOrigin: zoom } : undefined} />}
        {off > 0 && <span className="badge big">{off}% OFF</span>}
        {im && <span className="gal-hint">Move the mouse over the photo to zoom</span>}
      </div>
      {images.length > 1 && (
        <div className="gal-thumbs">
          {images.map((x, i) => (
            <button key={x.url} type="button" className={i === n ? "on" : ""} onClick={() => setN(i)} aria-label={`Photo ${i + 1}`}>
              <img src={x.url} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
