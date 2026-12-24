"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, Save } from "lucide-react";
import { updateProfileAction } from "@/actions/auth";

export function AccountProfileForm({
  user,
}: {
  user: { name: string; email: string; phone: string; address: string };
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const res = await updateProfileAction(formData);
    setLoading(false);

    if (!res.success) {
      setError(res.error || "Gagal menyimpan profil.");
      return;
    }

    setMessage("Profil dan alamat berhasil diperbarui.");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {message && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      <div>
        <label className="label-field">Email</label>
        <input type="email" value={user.email} disabled className="input-field" />
      </div>

      <div>
        <label htmlFor="profile-name" className="label-field">
          Nama Lengkap
        </label>
        <input
          id="profile-name"
          name="name"
          type="text"
          defaultValue={user.name}
          required
          className="input-field"
        />
      </div>

      <div>
        <label htmlFor="profile-phone" className="label-field">
          Nomor HP / WhatsApp
        </label>
        <input
          id="profile-phone"
          name="phone"
          type="tel"
          defaultValue={user.phone}
          required
          className="input-field"
        />
      </div>

      <div>
        <label htmlFor="profile-address" className="label-field">
          Alamat Pengiriman Utama
        </label>
        <textarea
          id="profile-address"
          name="address"
          rows={3}
          defaultValue={user.address}
          className="input-field"
          placeholder="Tulis alamat lengkap untuk mempercepat checkout berikutnya"
        />
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Menyimpan...
          </>
        ) : (
          <>
            <Save className="h-4 w-4" />
            Simpan Profil
          </>
        )}
      </button>
    </form>
  );
}
