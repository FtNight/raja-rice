"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  ArrowDownCircle,
  ArrowUpCircle,
  CheckCircle2,
  Loader2,
  SlidersHorizontal,
} from "lucide-react";
import { adjustStockAction, updateLowStockThresholdAction } from "@/actions/admin";
import { formatDateTime, STOCK_LOG_TYPE_META } from "@/lib/utils";
import type { StockLogType } from "@prisma/client";

export interface StockProductItem {
  id: string;
  name: string;
  packageLabel: string;
  stock: number;
  lowStockThreshold: number;
}

export interface StockLogRow {
  id: string;
  productName: string;
  packageLabel: string;
  change: number;
  stockBefore: number;
  stockAfter: number;
  type: StockLogType;
  reference: string | null;
  note: string | null;
  createdByName: string | null;
  createdAt: string;
}

export function StockManagerClient({
  products,
  logs,
}: {
  products: StockProductItem[];
  logs: StockLogRow[];
}) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState(products[0]?.id ?? "");
  const [action, setAction] = useState<"IN" | "OUT" | "ADJUST">("IN");
  const [quantity, setQuantity] = useState("10");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const fd = new FormData();
    fd.set("productId", selectedId);
    fd.set("action", action);
    fd.set("quantity", quantity);
    fd.set("note", note);

    const res = await adjustStockAction(fd);
    setLoading(false);

    if (!res.success) {
      setError(res.error || "Gagal memperbarui stok.");
      return;
    }

    setNote("");
    setSuccess("Stok berhasil diperbarui dan tercatat di riwayat pergerakan stok.");
    router.refresh();
  };

  const handleThresholdUpdate = async (productId: string, val: string) => {
    const parsed = parseInt(val, 10);
    if (Number.isNaN(parsed) || parsed < 0) return;
    const res = await updateLowStockThresholdAction(productId, parsed);
    if (!res.success) {
      alert(res.error || "Gagal menyimpan batas minimum stok.");
      return;
    }
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-forest-800">
          Manajemen Stok &amp; Riwayat
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Stok setiap ukuran kemasan dikelola terpisah. Setiap perubahan tercatat otomatis dalam riwayat pergerakan stok.
        </p>
      </div>

      {/* Kartu Stok Per Kemasan */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => {
          const isLow = p.stock <= p.lowStockThreshold;
          return (
            <div
              key={p.id}
              className={`card p-5 ${isLow ? "border-amber-300 bg-amber-50/40" : ""}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                    Kemasan {p.packageLabel}
                  </span>
                  <h2 className="mt-0.5 font-serif text-lg font-bold text-forest-800">
                    {p.name}
                  </h2>
                </div>
                {isLow && <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />}
              </div>

              <div className="mt-4 flex items-baseline gap-2">
                <span
                  className={`text-4xl font-bold ${
                    p.stock === 0
                      ? "text-red-600"
                      : isLow
                        ? "text-amber-700"
                        : "text-forest-700"
                  }`}
                >
                  {p.stock}
                </span>
                <span className="text-sm text-stone-500">pak tersedia</span>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-stone-200/80 pt-3">
                <label className="text-xs text-stone-600">Batas Minimum Peringatan:</label>
                <input
                  type="number"
                  min={0}
                  defaultValue={p.lowStockThreshold}
                  onBlur={(e) => handleThresholdUpdate(p.id, e.target.value)}
                  className="w-20 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-center text-sm font-semibold text-forest-800 focus:border-forest-600 focus:outline-none"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Form Penyesuaian Stok */}
      <div className="card p-6">
        <h2 className="font-serif text-xl font-bold text-forest-800">
          Tambah / Kurangi / Sesuaikan Stok
        </h2>

        <form onSubmit={handleAdjust} className="mt-4 space-y-4">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-12">
            <div className="md:col-span-4">
              <label className="label-field">Pilih Produk / Kemasan</label>
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="input-field"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {p.packageLabel} (Stok: {p.stock})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4">
              <label className="label-field">Jenis Tindakan</label>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => setAction("IN")}
                  className={`flex flex-col items-center justify-center rounded-lg border py-2 text-xs font-semibold ${
                    action === "IN"
                      ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                      : "border-stone-200 text-stone-600 hover:bg-stone-50"
                  }`}
                >
                  <ArrowUpCircle className="mb-0.5 h-4 w-4" />
                  Tambah
                </button>
                <button
                  type="button"
                  onClick={() => setAction("OUT")}
                  className={`flex flex-col items-center justify-center rounded-lg border py-2 text-xs font-semibold ${
                    action === "OUT"
                      ? "border-amber-600 bg-amber-50 text-amber-800"
                      : "border-stone-200 text-stone-600 hover:bg-stone-50"
                  }`}
                >
                  <ArrowDownCircle className="mb-0.5 h-4 w-4" />
                  Kurangi
                </button>
                <button
                  type="button"
                  onClick={() => setAction("ADJUST")}
                  className={`flex flex-col items-center justify-center rounded-lg border py-2 text-xs font-semibold ${
                    action === "ADJUST"
                      ? "border-forest-600 bg-forest-50 text-forest-800"
                      : "border-stone-200 text-stone-600 hover:bg-stone-50"
                  }`}
                >
                  <SlidersHorizontal className="mb-0.5 h-4 w-4" />
                  Set Ulang
                </button>
              </div>
            </div>

            <div className="md:col-span-4">
              <label className="label-field">
                {action === "ADJUST" ? "Jumlah Stok Baru (pak)" : "Jumlah (pak)"}
              </label>
              <input
                type="number"
                required
                min={action === "ADJUST" ? 0 : 1}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className="label-field">Catatan / Alasan Perubahan (Wajib)</label>
              <input
                type="text"
                required
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Contoh: Restok baru dari penggilingan, kemasan rusak, atau koreksi hitung fisik"
                className="input-field"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary py-2.5">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                "Simpan Perubahan Stok"
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Tabel Riwayat Pergerakan Stok */}
      <div className="card p-6">
        <h2 className="font-serif text-xl font-bold text-forest-800">
          Riwayat Pergerakan Stok
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-ivory text-xs uppercase text-stone-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Waktu</th>
                <th className="px-4 py-3 font-semibold">Produk / Kemasan</th>
                <th className="px-4 py-3 font-semibold">Jenis</th>
                <th className="px-4 py-3 text-center font-semibold">Perubahan</th>
                <th className="px-4 py-3 text-center font-semibold">Sebelum &rarr; Sesudah</th>
                <th className="px-4 py-3 font-semibold">Catatan / Referensi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-stone-500">
                    Belum ada catatan pergerakan stok.
                  </td>
                </tr>
              ) : (
                logs.map((log) => {
                  const meta = STOCK_LOG_TYPE_META[log.type];
                  return (
                    <tr key={log.id} className="hover:bg-ivory/60">
                      <td className="px-4 py-3 text-xs text-stone-500 whitespace-nowrap">
                        {formatDateTime(log.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-forest-800">{log.productName}</p>
                        <p className="text-xs text-stone-500">{log.packageLabel}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center font-bold">
                        <span
                          className={
                            log.change > 0
                              ? "text-emerald-700"
                              : log.change < 0
                                ? "text-red-600"
                                : "text-stone-600"
                          }
                        >
                          {log.change > 0 ? `+${log.change}` : log.change}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center text-xs text-stone-600 whitespace-nowrap">
                        {log.stockBefore} &rarr; <strong>{log.stockAfter}</strong>
                      </td>
                      <td className="px-4 py-3 text-xs text-stone-600">
                        <p>{log.note || "-"}</p>
                        {log.reference && (
                          <p className="mt-0.5 font-medium text-stone-400">
                            Ref: {log.reference}
                            {log.createdByName ? ` • ${log.createdByName}` : ""}
                          </p>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
