import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Tag } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { OrderAdminActions } from "@/components/admin/OrderAdminActions";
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
  title: "Detail Pesanan Admin",
};

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      user: { select: { id: true, name: true, email: true, phone: true } },
    },
  });

  if (!order) {
    notFound();
  }

  const statusMeta = ORDER_STATUS_META[order.status];
  const payMeta = PAYMENT_STATUS_META[order.paymentStatus];

  return (
    <div className="space-y-6">
      <Link
        href="/admin/pesanan"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-forest-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Daftar Pesanan
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Invoice Pesanan
          </p>
          <h1 className="mt-0.5 font-serif text-3xl font-bold text-forest-800">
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
            className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${payMeta.badgeClass}`}
          >
            {payMeta.label}
          </span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Detail Kiri */}
        <div className="space-y-6 lg:col-span-7">
          {/* Info Pembeli & Pengiriman */}
          <div className="card p-6 grid gap-6 sm:grid-cols-2 text-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                Data Penerima
              </p>
              <p className="mt-2 font-bold text-forest-800">{order.recipientName}</p>
              <p className="text-stone-600">{order.recipientPhone}</p>
              <p className="mt-1 text-xs text-stone-500">
                Akun: {order.user.name} ({order.user.email})
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                Pengiriman &amp; Pembayaran
              </p>
              <p className="mt-2 font-semibold text-forest-800">
                {order.deliveryMethod === "PICKUP"
                  ? "Ambil Sendiri di Lokasi Usaha"
                  : "Diantar ke Alamat"}
              </p>
              {order.deliveryMethod === "DELIVERY" && (
                <p className="mt-1 text-stone-700">{order.shippingAddress}</p>
              )}
              <p className="mt-2 text-xs font-semibold text-stone-600">
                Metode: {PAYMENT_METHOD_LABEL[order.paymentMethod]}
              </p>
            </div>
            {order.customerNote && (
              <div className="sm:col-span-2 rounded-lg border border-stone-200 bg-ivory p-3 text-xs text-stone-700">
                <strong>Catatan Pelanggan:</strong> {order.customerNote}
              </div>
            )}
            {order.rejectionReason && (
              <div className="sm:col-span-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                <strong>Alasan Penolakan Bukti Sebelumnya:</strong> {order.rejectionReason}
              </div>
            )}
            {order.cancelReason && (
              <div className="sm:col-span-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                <strong>Alasan Pembatalan:</strong> {order.cancelReason}
              </div>
            )}
          </div>

          {/* Item Pesanan */}
          <div className="card p-6">
            <h2 className="font-serif text-lg font-bold text-forest-800">
              Rincian Produk (Snapshot Harga Saat Transaksi)
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-200 bg-ivory text-xs uppercase text-stone-500">
                  <tr>
                    <th className="px-3 py-2.5 font-semibold">Produk</th>
                    <th className="px-3 py-2.5 font-semibold">Tipe Harga</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Harga</th>
                    <th className="px-3 py-2.5 text-center font-semibold">Qty</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-3 py-3">
                        <p className="font-medium text-forest-800">{item.productName}</p>
                        <p className="text-xs text-stone-500">Kemasan {item.packageLabel}</p>
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                            item.priceType === "WHOLESALE"
                              ? "border-gold-300 bg-gold-50 text-forest-800"
                              : "border-stone-200 bg-stone-50 text-stone-700"
                          }`}
                        >
                          {item.priceType === "WHOLESALE" && <Tag className="h-3 w-3 text-gold-600" />}
                          {PRICE_TYPE_LABEL[item.priceType]}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right">
                        {formatRupiah(item.unitPrice)}
                      </td>
                      <td className="px-3 py-3 text-center font-semibold">
                        {item.quantity}
                      </td>
                      <td className="px-3 py-3 text-right font-bold text-forest-800">
                        {formatRupiah(item.subtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <dl className="mt-4 space-y-1.5 border-t border-stone-200 pt-4 text-sm">
              <div className="flex justify-between text-stone-600">
                <dt>Subtotal Produk</dt>
                <dd>{formatRupiah(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-stone-600">
                <dt>Ongkos Kirim</dt>
                <dd>{formatRupiah(order.shippingCost)}</dd>
              </div>
              <div className="flex justify-between border-t border-stone-200 pt-2 text-lg font-bold text-forest-800">
                <dt>Total Tagihan</dt>
                <dd>{formatRupiah(order.totalAmount)}</dd>
              </div>
            </dl>
          </div>

          {/* Bukti Transfer */}
          {order.paymentMethod === "TRANSFER" && (
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-bold text-forest-800">
                  Bukti Transfer Pelanggan
                </h2>
                {order.paymentProofUrl && (
                  <a
                    href={order.paymentProofUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-forest-700 hover:underline"
                  >
                    Perbesar Gambar
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
              {order.paymentProofUrl ? (
                <div className="mt-4 overflow-hidden rounded-xl border border-stone-200 bg-ivory p-2">
                  <a href={order.paymentProofUrl} target="_blank" rel="noreferrer">
                    <img
                      src={order.paymentProofUrl}
                      alt="Bukti transfer pelanggan"
                      className="max-h-96 w-full rounded-lg object-contain"
                    />
                  </a>
                </div>
              ) : (
                <div className="mt-4 rounded-xl border border-dashed border-stone-300 bg-ivory p-6 text-center text-sm text-stone-500">
                  Pelanggan belum mengunggah foto bukti transfer.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Panel Aksi Kanan */}
        <div className="lg:col-span-5">
          <div className="card sticky top-24 p-6">
            <h2 className="mb-4 font-serif text-xl font-bold text-forest-800">
              Aksi Pengelola
            </h2>
            <OrderAdminActions
              orderId={order.id}
              deliveryMethod={order.deliveryMethod}
              paymentMethod={order.paymentMethod}
              paymentStatus={order.paymentStatus}
              status={order.status}
              hasProof={Boolean(order.paymentProofUrl)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
