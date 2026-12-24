"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle, Loader2, LogIn, UserPlus } from "lucide-react";
import { loginAction, registerAction } from "@/actions/auth";

export function LoginForm({ redirectTo }: { redirectTo?: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    if (redirectTo) formData.set("redirectTo", redirectTo);

    const res = await loginAction(formData);
    if (!res.success || !res.data) {
      setError(res.error || "Gagal masuk. Silakan coba lagi.");
      setLoading(false);
      return;
    }

    router.push(res.data.redirectTo);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label htmlFor="email" className="label-field">
          Alamat Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="input-field"
          placeholder="nama@email.com"
        />
      </div>

      <div>
        <label htmlFor="password" className="label-field">
          Kata Sandi
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="input-field"
          placeholder="Masukkan kata sandi"
        />
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full py-3">
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Memproses...
          </>
        ) : (
          <>
            <LogIn className="h-4 w-4" />
            Masuk ke Akun
          </>
        )}
      </button>

      <p className="text-center text-sm text-stone-600">
        Belum punya akun?{" "}
        <Link
          href={
            redirectTo
              ? `/daftar?redirect=${encodeURIComponent(redirectTo)}`
              : "/daftar"
          }
          className="font-semibold text-forest-700 hover:underline"
        >
          Daftar sekarang
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm({ redirectTo }: { redirectTo?: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    if (redirectTo) formData.set("redirectTo", redirectTo);

    const res = await registerAction(formData);
    if (!res.success || !res.data) {
      setError(res.error || "Gagal mendaftar. Silakan periksa data Anda.");
      setLoading(false);
      return;
    }

    router.push(res.data.redirectTo);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label htmlFor="name" className="label-field">
          Nama Lengkap
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          className="input-field"
          placeholder="Nama lengkap Anda"
        />
      </div>

      <div>
        <label htmlFor="email" className="label-field">
          Alamat Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="input-field"
          placeholder="nama@email.com"
        />
      </div>

      <div>
        <label htmlFor="phone" className="label-field">
          Nomor HP / WhatsApp
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          required
          className="input-field"
          placeholder="08xxxxxxxxxx"
        />
      </div>

      <div>
        <label htmlFor="password" className="label-field">
          Kata Sandi (minimal 6 karakter)
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          className="input-field"
          placeholder="Buat kata sandi"
        />
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full py-3">
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Mendaftarkan...
          </>
        ) : (
          <>
            <UserPlus className="h-4 w-4" />
            Buat Akun Pelanggan
          </>
        )}
      </button>

      <p className="text-center text-sm text-stone-600">
        Sudah memiliki akun?{" "}
        <Link
          href={
            redirectTo
              ? `/masuk?redirect=${encodeURIComponent(redirectTo)}`
              : "/masuk"
          }
          className="font-semibold text-forest-700 hover:underline"
        >
          Masuk di sini
        </Link>
      </p>
    </form>
  );
}
