"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  XCircle,
  Truck,
  Store,
  Ban,
} from "lucide-react";
import type { DeliveryMethod, OrderStatus, PaymentMethod, PaymentStatus } from "@prisma/client";
import {
  adminCancelOrderAction,
  adminConfirmPaymentAction,
  adminRejectPaymentProofAction,
  adminUpdateOrderStatusAction,
} from "@/actions/orders";

interface OrderAdminActionsProps {
  orderId: string;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  hasProof: boolean;
}

export function OrderAdminActions({
  orderId,
  deliveryMethod,
  paymentMethod,
  paymentStatus,
  status,
  hasProof,
}: OrderAdminActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

  const runAction = async (
    fn: () => Promise<{ success: boolean; error?: string }>,
    okMsg: string
  ) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    const res = await fn();
    setLoading(false);
    if (!res.success) {
      setError(res.error || "Tindakan gagal dilakukan.");
      return false;
    }
    setSuccess(okMsg);
    router.refresh();
    return true;
  };

  if (status === "DIBATALKAN") {
    return (
      <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-sm text-stone-600">
        Pesanan ini sudah dibatalkan. Stok telah dikembalikan secara otomatis.
      </div>
    );
  }

  if (status === "SELESAI") {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
        Pesanan ini sudah selesai dan lunas. Nilai transaksi sudah masuk ke Laporan Penjualan.
      </div>
    );
  }

  return (
    <div className="space-y-4">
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

      {/* Aksi Pembayaran */}
      <div className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
          Tindakan Pembayaran ({paymentMethod === "TRANSFER" ? "Transfer Bank" : "COD"})
        </p>

        {paymentMethod === "TRANSFER" && paymentStatus !== "PAID" && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                runAction(
                  () => adminConfirmPaymentAction(orderId),
                  "Pembayaran berhasil dikonfirmasi lunas. Status pesanan menjadi Diproses."
                )
              }
              className="btn-primary flex-1"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              Konfirmasi Pembayaran
            </button>
            {hasProof && (
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setRejectOpen((v) => !v);
                  setCancelOpen(false);
                }}
                className="btn-danger"
              >
                <XCircle className="h-4 w-4" />
                Tolak Bukti
              </button>
            )}
          </div>
        )}

        {paymentMethod === "COD" && paymentStatus !== "PAID" && (
          <button
            type="button"
            disabled={loading}
            onClick={() =>
              runAction(
                () => adminConfirmPaymentAction(orderId),
                "Pembayaran COD berhasil dikonfirmasi lunas."
              )
            }
            className="btn-primary w-full"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            Konfirmasi Pembayaran COD Lunas
          </button>
        )}

        {paymentStatus === "PAID" && (
          <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
            Pembayaran sudah dikonfirmasi lunas.
          </p>
        )}
      </div>

      {/* Form Tolak Bukti */}
      {rejectOpen && (
        <div className="rounded-xl border border-red-200 bg-red-50/70 p-4 space-y-3">
          <label className="text-xs font-semibold text-red-900">
            Alasan Penolakan Bukti Transfer (Wajib)
          </label>
          <textarea
            rows={2}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Contoh: Foto buram / nominal transfer belum sesuai..."
            className="input-field bg-white"
          />
          <p className="text-[11px] text-red-700">
            Stok pesanan tetap aman agar pelanggan dapat mengunggah ulang bukti baru.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={async () => {
                const ok = await runAction(
                  () => adminRejectPaymentProofAction(orderId, rejectReason),
                  "Bukti transfer ditolak. Pelanggan dapat mengunggah ulang bukti baru."
                );
                if (ok) {
                  setRejectOpen(false);
                  setRejectReason("");
                }
              }}
              className="btn-danger bg-red-600 text-white hover:bg-red-700 border-red-600"
            >
              Kirim Penolakan
            </button>
            <button
              type="button"
              onClick={() => setRejectOpen(false)}
              className="btn-secondary"
            >
              Batal
            </button>
          </div>
        </div>
      )}

      {/* Alur Status Pesanan */}
      <div className="space-y-2.5 border-t border-stone-200 pt-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
          Perbarui Status Pesanan
        </p>

        <div className="grid gap-2 sm:grid-cols-2">
          {status !== "DIPROSES" && (
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                runAction(
                  () => adminUpdateOrderStatusAction(orderId, "DIPROSES"),
                  "Status pesanan diubah menjadi Sedang Diproses."
                )
              }
              className="btn-secondary text-xs"
            >
              Proses Pesanan
            </button>
          )}

          {deliveryMethod === "DELIVERY" && status !== "DIKIRIM" && (
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                runAction(
                  () => adminUpdateOrderStatusAction(orderId, "DIKIRIM"),
                  "Status pesanan diubah menjadi Sedang Dikirim."
                )
              }
              className="btn-secondary text-xs"
            >
              <Truck className="h-3.5 w-3.5" />
              Tandai Dikirim
            </button>
          )}

          {deliveryMethod === "PICKUP" && status !== "SIAP_DIAMBIL" && (
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                runAction(
                  () => adminUpdateOrderStatusAction(orderId, "SIAP_DIAMBIL"),
                  "Status pesanan diubah menjadi Siap Diambil."
                )
              }
              className="btn-secondary text-xs"
            >
              <Store className="h-3.5 w-3.5" />
              Tandai Siap Diambil
            </button>
          )}

          <button
            type="button"
            disabled={loading || paymentStatus !== "PAID"}
            title={
              paymentStatus !== "PAID"
                ? "Konfirmasi pembayaran lunas terlebih dahulu"
                : undefined
            }
            onClick={() =>
              runAction(
                () => adminUpdateOrderStatusAction(orderId, "SELESAI"),
                "Pesanan telah diselesaikan dan masuk ke Laporan Penjualan."
              )
            }
            className="btn-gold text-xs"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Selesaikan Pesanan
          </button>
        </div>
        {paymentStatus !== "PAID" && (
          <p className="text-[11px] text-amber-700">
            Tombol Selesaikan Pesanan aktif setelah pembayaran dikonfirmasi lunas.
          </p>
        )}
      </div>

      {/* Batalkan Pesanan */}
      <div className="border-t border-stone-200 pt-4">
        {!cancelOpen ? (
          <button
            type="button"
            disabled={loading}
            onClick={() => {
              setCancelOpen(true);
              setRejectOpen(false);
            }}
            className="btn-danger w-full text-xs"
          >
            <Ban className="h-3.5 w-3.5" />
            Batalkan Pesanan (Stok Dikembalikan Otomatis)
          </button>
        ) : (
          <div className="rounded-xl border border-red-200 bg-red-50/70 p-4 space-y-3">
            <label className="text-xs font-semibold text-red-900">
              Alasan Pembatalan Pesanan (Wajib)
            </label>
            <textarea
              rows={2}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Contoh: Dibatalkan atas permintaan pelanggan / melewati batas waktu bayar..."
              className="input-field bg-white"
            />
            <p className="text-[11px] text-red-700">
              Saat dibatalkan, seluruh stok item pesanan ini akan otomatis dikembalikan ke gudang dan tercatat di Riwayat Stok.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={async () => {
                  const ok = await runAction(
                    () => adminCancelOrderAction(orderId, cancelReason),
                    "Pesanan berhasil dibatalkan dan stok telah dikembalikan otomatis."
                  );
                  if (ok) {
                    setCancelOpen(false);
                    setCancelReason("");
                  }
                }}
                className="btn-danger bg-red-600 text-white hover:bg-red-700 border-red-600 text-xs"
              >
                Konfirmasi Batalkan Pesanan
              </button>
              <button
                type="button"
                onClick={() => setCancelOpen(false)}
                className="btn-secondary text-xs"
              >
                Kembali
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
