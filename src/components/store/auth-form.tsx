import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Mail } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { adminCheck } from "@/lib/store/queries";
export function AuthForm({ register = false }: { register?: boolean }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [reset, setReset] = useState(false);
  const navigate = useNavigate();
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (reset) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin + "/reset-password",
        });
        if (error) throw error;
        setMessage("Jika akun terdaftar, tautan pengaturan password akan dikirim ke email kamu.");
      } else if (register) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin, data: { full_name: name } },
        });
        if (error) throw error;
        if (!data.session)
          setMessage("Periksa email kamu dan klik tautan konfirmasi untuk mengaktifkan akun.");
        else await navigate({ to: "/dashboard" });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        const admin = await adminCheck();
        await navigate({ to: admin ? "/admin" : "/dashboard" });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Tidak dapat masuk. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-layout">
      <span className="eyebrow text-primary">WELCOME TO SCHIZO</span>
      <h1 className="display mt-3">
        {reset ? "ATUR PASSWORD." : register ? "JADI BAGIAN SCHIZO." : "SELAMAT DATANG."}
      </h1>
      <p>
        {reset
          ? "Masukkan email akun untuk menerima tautan pengaturan password."
          : register
            ? "Buat akun untuk menyimpan pesanan dan desain kamu."
            : "Masuk untuk melanjutkan pesanan kamu."}
      </p>
      {message && (
        <div className="alert-box">
          <Mail className="size-5 mb-2" />
          {message}
        </div>
      )}
      {error && (
        <p className="error-text mb-5" role="alert">
          {error}
        </p>
      )}
      <form onSubmit={(e) => void submit(e)}>
        {register && !reset && (
          <div className="field-group">
            <label className="form-label" htmlFor="name">
              Nama lengkap
            </label>
            <input
              id="name"
              className="field"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
            />
          </div>
        )}
        <div className="field-group">
          <label className="form-label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            className="field"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="nama@email.com"
            required
          />
        </div>
        {!reset && (
          <div className="field-group">
            <label className="form-label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={register ? "new-password" : "current-password"}
              minLength={8}
              required
            />
            {!register && (
              <Button
                type="button"
                variant="link"
                className="px-0 text-xs mt-1"
                onClick={() => setReset(true)}
              >
                Lupa atau belum punya password?
              </Button>
            )}
          </div>
        )}
        <Button type="submit" className="w-full h-11" disabled={busy}>
          {busy ? "Mohon tunggu..." : reset ? "Kirim Tautan" : register ? "Daftar" : "Masuk"}
          <ArrowRight />
        </Button>
      </form>
      <p className="helper text-center mt-6">
        {reset ? (
          <Button
            variant="link"
            onClick={() => {
              setReset(false);
              setMessage("");
            }}
          >
            Kembali ke Masuk
          </Button>
        ) : register ? (
          <>
            Sudah punya akun?{" "}
            <Link to="/auth" className="text-primary">
              Masuk
            </Link>
          </>
        ) : (
          <>
            Belum punya akun?{" "}
            <Link to="/register" className="text-primary">
              Daftar sekarang
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
