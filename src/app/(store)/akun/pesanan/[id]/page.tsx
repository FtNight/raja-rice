import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  AlertTriangle,
  Building2,
  CheckCircle2,
  MapPin,
  Tag,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { getStoreSettings } from "@/lib/settings";
import { UploadProofForm } from "@/components/UploadProofForm";
import {
  formatDateTime,
  formatRupiah,
  ORDER_STATUS_META,
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_META,
  PRICE_TYPE_LABEL,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Detail Pesanan",
};

export default async function CustomerOrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ baru?: string }>;
}) {
  const user = await requireUser("/masuk");
  const { id } = await params;
  const query = await searchParams;

  const [order, settings] = await Promise.all([
    prisma.order.findUnique({
      where: { id },
      include: { items: true },
    }),
    getStoreSettings(),
  ]);

  if (!order || (order.userId !== user.id && user.role !== "ADMIN")) {
    notFound();
  }

  const statusMeta = ORDER_STATUS_META[order.status];
  const paymentMeta = PAYMENT_STATUS_META[order.paymentStatus];
  const canUploadProof =
    order.paymentMethod === "TRANSFER" &&
    order.paymentStatus !== "PAID" &&
    order.status !== "DIBATALKAN" &&
    order.status !== "SELESAI";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/akun"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-forest-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Riwayat Pesanan
      </Link>

      {query.baru === "1" && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
          <div>
            <p className="font-semibold">Pesanan berhasil dibuat!</p>
            <p className="text-sm">
              Nomor invoice Anda adalah <strong>{order.invoiceNumber}</strong>.
              {order.paymentMethod === "TRANSFER"
                ? " Silakan lakukan transfer sesuai nominal dan unggah bukti pembayaran di bawah ini."
                : " Pesanan COD Anda sedang menunggu konfirmasi dari pengelola toko."}
            </p>
          </div>
        </div>
      )}

      {/* Header Invoice */}
      <div className="card p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Nomor Invoice
            </p>
            <h1 className="mt-1 font-serif text-2xl font-bold text-forest-800 sm:text-3xl">
              {order.invoiceNumber}
            </h1>
            <p className="mt-1 text-xs text-stone-500">
              Dibuat pada {formatDateTime(order.createdAt)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span
              className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta.badgeClass}`}
            >
              {statusMeta.label}
            </span>
            <span
              className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${paymentMeta.badgeClass}`}
            >
              Pembayaran: {paymentMeta.label}
            </span>
          </div>
        </div>

        <p className="mt-4 text-sm text-stone-600">{statusMeta.description}</p>

        {/* Catatan penolakan / pembatalan */}
        {order.paymentStatus === "REJECTED" && order.rejectionReason && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">Bukti Transfer Ditolak</p>
              <p className="mt-0.5">Alasan: {order.rejectionReason}</p>
              <p className="mt-1 text-xs text-red-700">
                Stok pesanan Anda tetap aman. Silakan unggah ulang foto bukti transfer yang jelas di bawah ini.
              </p>
            </div>
          </div>
        )}

        {order.status === "DIBATALKAN" && order.cancelReason && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">Pesanan Dibatalkan</p>
              <p className="mt-0.5">Alasan: {order.cancelReason}</p>
            </div>
          </div>
        )}

        {/* Info pengiriman & pembayaran */}
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-stone-200 bg-ivory p-4 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Informasi Penerima &amp; Pengiriman
            </p>
            <p className="mt-2 font-semibold text-forest-800">{order.recipientName}</p>
            <p className="text-stone-600">{order.recipientPhone}</p>
            <p className="mt-2 text-xs font-semibold text-forest-700">
              {order.deliveryMethod === "PICKUP"
                ? "Ambil Sendiri di Lokasi Usaha"
                : "Diantar ke Alamat"}
            </p>
            {order.deliveryMethod === "DELIVERY" ? (
              <p className="mt-1 text-stone-700">{order.shippingAddress}</p>
            ) : (
              <div className="mt-1.5 flex items-start gap-1.5 text-stone-700">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" />
                <div>
                  <p>{settings.pickupAddress}</p>
                  <p className="mt-1 text-xs text-stone-500">
                    {settings.pickupInstructions}
                  </p>
                </div>
              </div>
            )}
            {order.customerNote && (
              <p className="mt-3 border-t border-stone-200 pt-2 text-xs text-stone-600">
                <strong>Catatan:</strong> {order.customerNote}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-stone-200 bg-ivory p-4 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Rincian Pembayaran
            </p>
            <p className="mt-2 font-semibold text-forest-800">
              {PAYMENT_METHOD_LABEL[order.paymentMethod]}
            </p>

            {order.paymentMethod === "TRANSFER" && (
              <div className="mt-3 rounded-lg border border-gold-200 bg-gold-50/70 p-3 text-xs text-forest-900">
                <div className="flex items-center gap-1.5 font-semibold">
                  <Building2 className="h-3.5 w-3.5 text-gold-600" />
                  Rekening Tujuan Transfer
                </div>
                <p className="mt-1">{settings.bankName}</p>
                <p className="font-bold tracking-wide text-sm">
                  {settings.bankAccountNumber}
                </p>
                <p>a.n. {settings.bankAccountHolder}</p>
              </div>
            )}

            <dl className="mt-4 space-y-1.5 border-t border-stone-200 pt-3">
              <div className="flex justify-between text-stone-600">
                <dt>Subtotal Produk</dt>
                <dd>{formatRupiah(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-stone-600">
                <dt>Ongkos Kirim</dt>
                <dd>{formatRupiah(order.shippingCost)}</dd>
              </div>
              <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-bold text-forest-800">
                <dt>Total Bayar</dt>
                <dd>{formatRupiah(order.totalAmount)}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Item Produk */}
        <div className="mt-6">
          <h2 className="font-serif text-lg font-bold text-forest-800">
            Daftar Produk Dipesan
          </h2>
          <div className="mt-3 overflow-x-auto rounded-xl border border-stone-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-ivory text-xs uppercase text-stone-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Produk</th>
                  <th className="px-4 py-3 font-semibold">Tipe Harga</th>
                  <th className="px-4 py-3 text-right font-semibold">Harga Satuan</th>
                  <th className="px-4 py-3 text-center font-semibold">Jumlah</th>
                  <th className="px-4 py-3 text-right font-semibold">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 bg-white">
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-forest-800">{item.productName}</p>
                      <p className="text-xs text-stone-500">
                        Kemasan {item.packageLabel}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          item.priceType === "WHOLESALE"
                            ? "border-gold-300 bg-gold-50 text-forest-800"
                            : "border-stone-200 bg-stone-50 text-stone-700"
                        }`}
                      >
                        {item.priceType === "WHOLESALE" && (
                          <Tag className="h-3 w-3 text-gold-600" />
                        )}
                        {PRICE_TYPE_LABEL[item.priceType]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-stone-700">
                      {formatRupiah(item.unitPrice)}
                    </td>
                    <td className="px-4 py-3 text-center font-medium text-stone-800">
                      {item.quantity} pak
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-forest-800">
                      {formatRupiah(item.subtotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Upload Bukti Transfer */}
        {order.paymentMethod === "TRANSFER" && (
          <div className="mt-8 border-t border-stone-200 pt-6">
            <h2 className="font-serif text-lg font-bold text-forest-800">
              Bukti Transfer Pembayaran
            </h2>
            <div className="mt-4 grid gap-6 md:grid-cols-2">
              <div>
                {order.paymentProofUrl ? (
                  <div className="rounded-xl border border-stone-200 bg-ivory p-3">
                    <p className="mb-2 text-xs font-medium text-stone-500">
                      Bukti terakhir diunggah:{" "}
                      {order.paymentProofUploadedAt
                        ? formatDateTime(order.paymentProofUploadedAt)
                        : "-"}
                    </p>
                    <a
                      href={order.paymentProofUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="block overflow-hidden rounded-lg border border-stone-200 bg-white"
                    >
                      <img
                        src={order.paymentProofUrl}
                        alt="Bukti transfer pelanggan"
                        className="max-h-72 w-full object-contain"
                      />
                    </a>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-stone-300 bg-ivory p-6 text-center text-sm text-stone-500">
                    Belum ada bukti transfer yang diunggah.
                  </div>
                )}
              </div>

              {canUploadProof && (
                <div>
                  <UploadProofForm
                    orderId={order.id}
                    isReupload={Boolean(order.paymentProofUrl)}
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
