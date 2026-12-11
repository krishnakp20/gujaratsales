"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { adminApi, saveSession } from "@/lib/adminApi";
import Icon from "@/components/Icon";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      const s = await adminApi("/login", { method: "POST", body: { email, password } });
      saveSession(s);
      router.replace("/admin");
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="adm-login" onSubmit={submit}>
      <div className="adm-brand big"><img src="/logo.png" alt="" className="adm-logo" /> Gujarat Sales</div>
      <h1>Welcome back</h1>
      <p className="adm-muted adm-login-sub">Sign in to manage orders, products and customers.</p>
      <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus /></label>
      <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
      {err && <div className="adm-err">{err}</div>}
      <button className="abtn" disabled={busy}>{busy ? <><span className="spin" /> Signing in…</> : <><Icon name="lock" /> Sign in</>}</button>
    </form>
  );
}
