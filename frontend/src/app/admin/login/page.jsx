"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { adminApi, saveSession } from "@/lib/adminApi";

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
      <div className="adm-brand big"><img src="/logo.svg" alt="" className="adm-logo" /> Gujarat Sales</div>
      <h1>Admin sign in</h1>
      <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus /></label>
      <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
      {err && <div className="adm-err">{err}</div>}
      <button className="abtn" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
