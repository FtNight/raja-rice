"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Loader2,
  Plus,
  Tag,
  Upload,
  X,
} from "lucide-react";
import { saveProductAction, toggleProductActiveAction } from "@/actions/admin";
import { formatRupiah } from "@/lib/utils";

export interface AdminProductRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  packageLabel: string;
  weightGrams: number;
  imageUrl: string | null;
  retailPrice: number;
  isActive: boolean;
  wholesaleActive: boolean;
  wholesalePrice: number | null;
  wholesaleMinQty: number | null;
  stock: number;
  lowStockThreshold: number;
}

export function ProductManagerClient({
  products,
}: {
  products: AdminProductRow[];
}) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminProductRow | null>(null);
  const [wholesaleActive, setWholesaleActive] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setWholesaleActive(false);
    setIsActive(true);
    setPreviewUrl(null);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (p: AdminProductRow) => {
    setEditing(p);
    setWholesaleActive(p.wholesaleActive);
    setIsActive(p.isActive);
    setPreviewUrl(p.imageUrl);
    setError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    formData.set("isActive", isActive ? "true" : "false");
    formData.set("wholesaleActive", wholesaleActive ? "true" : "false");

    const res = await saveProductAction(formData, editing?.id);
    setSaving(false);

    if (!res.success) {
      setError(res.error || "Gagal menyimpan produk.");
      return;
    }

    setModalOpen(false);
    setSuccessMsg(
      editing ? "Produk & harga berhasil diperbarui." : "Produk baru berhasil ditambahkan."
    );
    setTimeout(() => setSuccessMsg(null), 3500);
    router.refresh();
  };

  const handleToggleActive = async (p: AdminProductRow) => {
    const res = await toggleProductActiveAction(p.id, !p.isActive);
    if (!res.success) {
      alert(res.error || "Gagal mengubah status produk.");
      return;
    }
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-3xl font-bold text-forest-800">
            Manajemen Produk &amp; Harga
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Kelola produk, foto kemasan, harga eceran, serta pengaturan harga grosir per ukuran kemasan.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          Tambah Produk Baru
        </button>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {products.map((p) => (
          <div key={p.id} className="card overflow-hidden flex flex-col">
            <div className="flex gap-4 p-5">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-ivory-200">
                <img
                  src={p.imageUrl || "/images/product-2-5kg.jpg"}
                  alt={p.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-forest-50 px-2.5 py-0.5 text-xs font-semibold text-forest-700 border border-forest-200">
                    {p.packageLabel}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold border ${
                      p.isActive
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : "bg-stone-100 text-stone-600 border-stone-300"
                    }`}
                  >
                    {p.isActive ? "Aktif" : "Nonaktif"}
                  </span>
                </div>
                <h2 className="mt-2 font-serif text-lg font-bold text-forest-800">
                  {p.name}
                </h2>
                <p className="mt-0.5 text-xs text-stone-500">
                  Stok saat ini: <strong>{p.stock} pak</strong> (batas min: {p.lowStockThreshold})
                </p>
              </div>
            </div>

            <div className="border-t border-stone-100 bg-ivory-50 px-5 py-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-stone-600">Harga Eceran</span>
                <span className="font-bold text-forest-800">
                  {formatRupiah(p.retailPrice)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-stone-600">
                  <Tag className="h-3.5 w-3.5 text-gold-600" />
                  Harga Grosir
                </span>
                {p.wholesaleActive && p.wholesalePrice && p.wholesaleMinQty ? (
                  <span className="text-right font-semibold text-emerald-800">
                    {formatRupiah(p.wholesalePrice)} (min. {p.wholesaleMinQty} pak)
                  </span>
                ) : (
                  <span className="rounded-full bg-stone-200/70 px-2.5 py-0.5 text-xs font-medium text-stone-600">
                    Nonaktif
                  </span>
                )}
              </div>
            </div>

            <div className="flex gap-2 border-t border-stone-200/70 bg-white px-5 py-3.5">
              <button
                type="button"
                onClick={() => openEdit(p)}
                className="btn-primary flex-1 py-2 text-xs"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit Produk &amp; Harga Grosir
              </button>
              <button
                type="button"
                onClick={() => handleToggleActive(p)}
                className="btn-secondary px-3 py-2 text-xs"
              >
                {p.isActive ? "Nonaktifkan" : "Aktifkan"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Tambah/Edit Produk */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <h2 className="font-serif text-2xl font-bold text-forest-800">
                {editing ? "Edit Produk & Harga" : "Tambah Produk Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-5">
              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="label-field">Nama Produk</label>
                  <input
                    name="name"
                    type="text"
                    required
                    defaultValue={editing?.name ?? "Beras Istimewa C4 Raja Delanggu"}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">Label Ukuran Kemasan</label>
                  <input
                    name="packageLabel"
                    type="text"
                    required
                    defaultValue={editing?.packageLabel ?? ""}
                    placeholder="Contoh: 2,5 kg atau 5 kg"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">Berat (gram)</label>
                  <input
                    name="weightGrams"
                    type="number"
                    required
                    min={100}
                    defaultValue={editing?.weightGrams ?? 2500}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="label-field">Deskripsi Produk</label>
                <textarea
                  name="description"
                  rows={3}
                  required
                  defaultValue={editing?.description ?? ""}
                  className="input-field"
                />
              </div>

              {/* Upload Foto */}
              <div className="rounded-xl border border-stone-200 bg-ivory p-4">
                <label className="label-field">Foto Produk</label>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-white">
                    <img
                      src={previewUrl || "/images/product-2-5kg.jpg"}
                      alt="Preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-forest-300 bg-white px-3.5 py-2 text-xs font-semibold text-forest-700 hover:bg-forest-50">
                      <Upload className="h-3.5 w-3.5" />
                      Unggah Foto Baru (JPG/PNG/WEBP, maks 5MB)
                      <input
                        name="imageFile"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) setPreviewUrl(URL.createObjectURL(f));
                        }}
                      />
                    </label>
                    <input
                      name="imageUrl"
                      type="text"
                      defaultValue={editing?.imageUrl ?? ""}
                      placeholder="Atau isi URL gambar"
                      className="input-field text-xs py-2"
                    />
                  </div>
                </div>
              </div>

              {/* Harga Eceran & Stok Awal */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="label-field">Harga Eceran (Rp)</label>
                  <input
                    name="retailPrice"
                    type="number"
                    required
                    min={1000}
                    defaultValue={editing?.retailPrice ?? 35000}
                    className="input-field"
                  />
                </div>
                {!editing && (
                  <div>
                    <label className="label-field">Stok Awal (pak)</label>
                    <input
                      name="initialStock"
                      type="number"
                      min={0}
                      defaultValue={0}
                      className="input-field"
                    />
                  </div>
                )}
                <div>
                  <label className="label-field">Batas Min. Stok</label>
                  <input
                    name="lowStockThreshold"
                    type="number"
                    min={0}
                    defaultValue={editing?.lowStockThreshold ?? 5}
                    className="input-field"
                  />
                </div>
              </div>

              {/* Pengaturan Harga Grosir */}
              <div className="rounded-xl border border-gold-300/70 bg-gold-50/70 p-4 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-forest-900">
                      Aktifkan Harga Grosir
                    </p>
                    <p className="text-xs text-stone-600">
                      Harga grosir berlaku otomatis jika jumlah beli untuk kemasan ini memenuhi batas minimal.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={wholesaleActive}
                    onClick={() => setWholesaleActive((prev) => !prev)}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                      wholesaleActive ? "bg-forest-600" : "bg-stone-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        wholesaleActive ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                {wholesaleActive && (
                  <div className="grid gap-4 sm:grid-cols-2 border-t border-gold-200 pt-4">
                    <div>
                      <label className="label-field">Harga Grosir per Pak (Rp)</label>
                      <input
                        name="wholesalePrice"
                        type="number"
                        required={wholesaleActive}
                        min={1000}
                        defaultValue={editing?.wholesalePrice ?? ""}
                        placeholder="Contoh: 32000"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="label-field">Minimal Pembelian (pak)</label>
                      <input
                        name="wholesaleMinQty"
                        type="number"
                        required={wholesaleActive}
                        min={2}
                        defaultValue={editing?.wholesaleMinQty ?? ""}
                        placeholder="Contoh: 10"
                        className="input-field"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Status Aktif Produk */}
              <div className="flex items-center justify-between rounded-xl border border-stone-200 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-forest-800">
                    Tampilkan Produk di Toko
                  </p>
                  <p className="text-xs text-stone-500">
                    Produk nonaktif tidak akan muncul di katalog pelanggan.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isActive}
                  onClick={() => setIsActive((prev) => !prev)}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                    isActive ? "bg-forest-600" : "bg-stone-300"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      isActive ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <div className="flex justify-end gap-3 border-t border-stone-200 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary"
                >
                  Batal
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    "Simpan Perubahan"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
