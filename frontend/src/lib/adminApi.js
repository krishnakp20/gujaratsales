"use client";

// Browser calls from the admin panel. They go to /api/admin/* on this site,
// which Next.js (and nginx in production) passes to the FastAPI backend.
const KEY = "gs_admin";

export function getSession() {
  if (typeof window === "undefined") return null;
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}

export function saveSession(s) { localStorage.setItem(KEY, JSON.stringify(s)); }

export function signOut() {
  localStorage.removeItem(KEY);
  window.location.href = "/admin/login";
}

export async function adminApi(path, { method = "GET", body } = {}) {
  const s = getSession();
  const res = await fetch(`/api/admin${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(s?.token ? { Authorization: `Bearer ${s.token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (res.status === 401 && path !== "/login") { signOut(); throw new Error("Please sign in again"); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const d = data.detail;
    throw new Error(Array.isArray(d) ? d.map((x) => `${x.loc?.slice(-1)[0]}: ${x.msg}`).join(", ") : d || `Error ${res.status}`);
  }
  return data;
}

// Sends one picture to the server; the reply is { url }.
export async function uploadPhoto(blob) {
  const fd = new FormData();
  fd.append("file", blob, "photo");
  const res = await fetch("/api/admin/photos", { method: "POST", headers: { Authorization: `Bearer ${getSession()?.token}` }, body: fd });
  if (res.status === 401) { signOut(); throw new Error("Please sign in again"); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(typeof data.detail === "string" ? data.detail : "The photo could not be uploaded. Please try again.");
  return data;
}

export function fmtDate(v, withTime = true) {
  if (!v) return "";
  const d = new Date(v);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) +
    (withTime ? " " + d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "");
}

export function rs(v) {
  if (v === null || v === undefined || v === "") return "-";
  return "₹" + Number(v).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export const STATUS_LABEL = {
  pending: "Pending", paid: "Paid", packed: "Packed", shipped: "Shipped",
  delivered: "Delivered", cancelled: "Cancelled", returned: "Returned",
  unpaid: "Unpaid", to_check: "Payment to be checked", failed: "Failed", refunded: "Refunded",
};

export const PAY_METHOD = { cod: "Cash on delivery", upi: "UPI", razorpay: "Online (Razorpay)" };
