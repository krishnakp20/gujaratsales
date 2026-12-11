"use client";

// Small shared pieces for the admin pages: loading placeholder and empty state.
import Icon from "@/components/Icon";

export function Loading({ rows = 5, tiles = false }) {
  return (
    <div className="adm-skel" aria-busy="true" aria-label="Loading">
      {tiles && <div className="tiles">{[...Array(6)].map((_, i) => <div key={i} className="tile"><span className="skel" style={{ width: "50%" }} /><span className="skel" style={{ width: "70%", height: 22 }} /></div>)}</div>}
      <div className="panel">
        {[...Array(rows)].map((_, i) => (
          <div key={i} className="skel-row"><span className="skel" /><span className="skel" /><span className="skel" /><span className="skel" /></div>
        ))}
      </div>
    </div>
  );
}

export function Empty({ icon = "inbox", children }) {
  return (
    <div className="adm-empty">
      <span><Icon name={icon} /></span>
      <p>{children}</p>
    </div>
  );
}
