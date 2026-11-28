import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { metadata } from "@/lib/store/model";
export const Route = createFileRoute("/reset-password")({
  head: () =>
    metadata("Password Baru", "Atur password baru akun Schizo dengan tautan pemulihan yang aman."),
  component: ResetPassword,
});
function ResetPassword() {
  const [recovery, setRecovery] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setRecovery(new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery");
  }, []);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) setError(error.message);
    else setDone(true);
  }
  return (
    <div className="auth-layout">
      <h1 className="display">PASSWORD BARU.</h1>
      <p>
        {done
          ? "Password berhasil diperbarui."
          : recovery
            ? "Masukkan password baru untuk akun kamu."
            : "Buka tautan pemulihan dari email untuk mengatur password."}
      </p>
      {error && (
        <p className="error-text" role="alert">
          {error}
        </p>
      )}
      {recovery && !done ? (
        <form onSubmit={(e) => void submit(e)}>
          <label className="form-label" htmlFor="new-password">
            Password baru
          </label>
          <input
            id="new-password"
            type="password"
            minLength={8}
            required
            className="field"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button className="mt-5 w-full" disabled={busy}>
            Simpan Password
          </Button>
        </form>
      ) : (
        <Button asChild>
          <Link to="/auth">Kembali ke Masuk</Link>
        </Button>
      )}
    </div>
  );
}
