"use client";

import { useState } from "react";

export default function LoginForm() {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="admin-login__form"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!pw) return setErr("Write the password.");
        setBusy(true);
        setErr("");
        const r = await fetch("/api/admin/login/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) });
        const d = await r.json().catch(() => ({}));
        if (r.ok) return window.location.assign("/admin/");
        setErr(d.error || "Login failed.");
        setBusy(false);
      }}
    >
      <input type="text" name="username" autoComplete="username" value="admin" readOnly hidden />
      <label className="form-field" htmlFor="pw">
        <span>Password</span>
        <input id="pw" type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} aria-invalid={err ? true : undefined} aria-describedby="pw-err" />
      </label>
      <p className="checkout__error" id="pw-err" role="alert">
        {err}
      </p>
      <button className="btn" type="submit" disabled={busy} aria-busy={busy}>
        {busy ? "Checking…" : "Log in"}
      </button>
    </form>
  );
}
