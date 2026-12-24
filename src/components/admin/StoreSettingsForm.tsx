"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, Save } from "lucide-react";
import type { StoreSetting } from "@prisma/client";
import { updateStoreSettingsAction } from "@/actions/admin";

export function StoreSettingsForm({ settings }: { settings: StoreSetting }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);

    const formData = new FormData(e.currentTarget);
    const res = await updateStoreSettingsAction(formData);
    setSaving(false);

    if (!res.success) {
      setError(res.error || "Gagal menyimpan pengaturan toko.");
      return;
    }

    setSuccess(true);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Pengaturan toko berhasil disimpan dan langsung diperbarui di seluruh halaman website.
          </span>
        </div>
      )}

      {/* Identitas Usaha */}
      <section className="card p-6 space-y-4">
        <h2 className="font-serif text-xl font-bold text-forest-800">
          1. Identitas &amp; Profil Usaha
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-field">Nama Aplikasi / Toko</label>
            <input
              name="storeName"
              required
              defaultValue={settings.storeName}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Nama Usaha</label>
            <input
              name="businessName"
              required
              defaultValue={settings.businessName}
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-field">Tagline Singkat</label>
            <input
              name="tagline"
              required
              defaultValue={settings.tagline}
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-field">Deskripsi Usaha</label>
            <textarea
              name="description"
              rows={4}
              required
              defaultValue={settings.description}
              className="input-field"
            />
          </div>
        </div>
      </section>

      {/* Kontak & Media Sosial */}
      <section className="card p-6 space-y-4">
        <h2 className="font-serif text-xl font-bold text-forest-800">
          2. Kontak &amp; Media Sosial
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-field">Nomor Telepon</label>
            <input
              name="phone"
              required
              defaultValue={settings.phone}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Nomor WhatsApp</label>
            <input
              name="whatsapp"
              required
              defaultValue={settings.whatsapp}
              placeholder="Contoh: 0812xxxxxxxx"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Email Usaha</label>
            <input
              name="email"
              required
              defaultValue={settings.email}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Jam Operasional</label>
            <input
              name="operationalHours"
              required
              defaultValue={settings.operationalHours}
              placeholder="Contoh: Senin – Sabtu, 08.00 – 17.00 WIB"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">URL Instagram (Opsional)</label>
            <input
              name="socialInstagram"
              defaultValue={settings.socialInstagram}
              placeholder="https://instagram.com/..."
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">URL Facebook (Opsional)</label>
            <input
              name="socialFacebook"
              defaultValue={settings.socialFacebook}
              placeholder="https://facebook.com/..."
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-field">URL TikTok (Opsional)</label>
            <input
              name="socialTiktok"
              defaultValue={settings.socialTiktok}
              placeholder="https://tiktok.com/@..."
              className="input-field"
            />
          </div>
        </div>
      </section>

      {/* Rekening Bank */}
      <section className="card p-6 space-y-4">
        <h2 className="font-serif text-xl font-bold text-forest-800">
          3. Informasi Rekening Transfer Bank
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label-field">Nama Bank</label>
            <input
              name="bankName"
              required
              defaultValue={settings.bankName}
              placeholder="Contoh: BRI / BCA / Mandiri"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Nomor Rekening</label>
            <input
              name="bankAccountNumber"
              required
              defaultValue={settings.bankAccountNumber}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Atas Nama Pemilik</label>
            <input
              name="bankAccountHolder"
              required
              defaultValue={settings.bankAccountHolder}
              className="input-field"
            />
          </div>
        </div>
      </section>

      {/* Pengiriman & Pengambilan */}
      <section className="card p-6 space-y-4">
        <h2 className="font-serif text-xl font-bold text-forest-800">
          4. Alamat Pengambilan &amp; Ongkos Kirim Lokal
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label-field">Alamat Pengambilan (Ambil Sendiri)</label>
            <textarea
              name="pickupAddress"
              rows={2}
              required
              defaultValue={settings.pickupAddress}
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-field">Instruksi Ambil Sendiri</label>
            <textarea
              name="pickupInstructions"
              rows={2}
              required
              defaultValue={settings.pickupInstructions}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Tarif Ongkos Kirim Lokal (Rp)</label>
            <input
              name="localShippingFee"
              type="number"
              min={0}
              required
              defaultValue={settings.localShippingFee}
              className="input-field"
            />
            <p className="mt-1 text-xs text-stone-500">
              Isi <strong>0</strong> jika ingin gratis ongkos kirim lokal.
            </p>
          </div>
          <div>
            <label className="label-field">Catatan Pengiriman</label>
            <input
              name="shippingNote"
              defaultValue={settings.shippingNote}
              className="input-field"
              placeholder="Misal: Khusus area Delanggu & sekitarnya"
            />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="btn-primary px-8 py-3">
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Menyimpan Pengaturan...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Simpan Semua Pengaturan
            </>
          )}
        </button>
      </div>
    </form>
  );
}
