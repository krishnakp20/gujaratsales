"use client";

// Browser calls for the cart and checkout. The cart is kept by the backend and
// found by the gs_cart cookie, which the browser sends with these same-site calls.
export async function cartApi(path, { method = "GET", body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const d = data.detail;
    throw new Error(Array.isArray(d) ? "Please check the highlighted details." : d || "Something went wrong. Please try again.");
  }
  if (data && Array.isArray(data.items) && "count" in data) {
    window.dispatchEvent(new CustomEvent("gs-cart", { detail: data }));
  }
  return data;
}
