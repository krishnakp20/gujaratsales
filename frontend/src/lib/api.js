// Server-side calls to the FastAPI backend. Pages render on the server, so
// search engines see full product pages.
const API_URL = process.env.API_URL || "http://127.0.0.1:8200";

export async function api(path) {
  const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API ${path} failed: ${res.status}`);
  return res.json();
}

export function rupees(value) {
  if (value === null || value === undefined) return "";
  return "₹" + Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}
