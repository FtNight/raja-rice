import Link from "next/link";
import { Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import type { OrderStatus, PaymentMethod, Prisma } from "@prisma/client";
import {
  formatDateTime,
  formatRupiah,
  ORDER_STATUS_META,
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_META,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Manajemen Pesanan",
};

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; payment?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const statusFilter = sp.status ?? "";
  const paymentFilter = sp.payment ?? "";

  const where: Prisma.OrderWhereInput = {};

  if (q) {
    where.OR = [
      { invoiceNumber: { contains: q, mode: "insensitive" } },
      { recipientName: { contains: q, mode: "insensitive" } },
      { user: { name: { contains: q, mode: "insensitive" } } },
    ];
  }

  if (
    statusFilter &&
    [
      "MENUNGGU_PEMBAYARAN",
      "MENUNGGU_KONFIRMASI",
      "DIPROSES",
      "DIKIRIM",
      "SIAP_DIAMBIL",
      "SELESAI",
      "DIBATALKAN",
    ].includes(statusFilter)
  ) {
    where.status = statusFilter as OrderStatus;
  }

  if (paymentFilter && ["TRANSFER", "COD"].includes(paymentFilter)) {
    where.paymentMethod = paymentFilter as PaymentMethod;
  }

  const orders = await prisma.order.findMany({
    where,
    include: {
      items: true,
      user: { select: { name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-forest-800">
          Manajemen Pesanan
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Periksa pesanan masuk, verifikasi bukti transfer, dan perbarui status pengiriman atau pengambilan.
        </p>
      </div>

      {/* Filter */}
      <form className="card grid gap-3 p-4 sm:grid-cols-12">
        <div className="relative sm:col-span-5">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Cari nomor invoice atau nama pelanggan..."
            className="input-field pl-9"
          />
        </div>
        <div className="sm:col-span-3">
          <select name="status" defaultValue={statusFilter} className="input-field">
            <option value="">Semua Status Pesanan</option>
            <option value="MENUNGGU_PEMBAYARAN">Menunggu Pembayaran</option>
            <option value="MENUNGGU_KONFIRMASI">Menunggu Konfirmasi</option>
            <option value="DIPROSES">Sedang Diproses</option>
            <option value="DIKIRIM">Sedang Dikirim</option>
            <option value="SIAP_DIAMBIL">Siap Diambil</option>
            <option value="SELESAI">Selesai</option>
            <option value="DIBATALKAN">Dibatalkan</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <select name="payment" defaultValue={paymentFilter} className="input-field">
            <option value="">Semua Metode</option>
            <option value="TRANSFER">Transfer Bank</option>
            <option value="COD">COD</option>
          </select>
        </div>
        <div className="flex gap-2 sm:col-span-2">
          <button type="submit" className="btn-primary flex-1 px-3">
            Filter
          </button>
          {(q || statusFilter || paymentFilter) && (
            <Link href="/admin/pesanan" className="btn-secondary px-3">
              Reset
            </Link>
          )}
        </div>
      </form>

      {/* Tabel */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-ivory text-xs uppercase text-stone-500">
              <tr>
                <th className="px-4 py-3.5 font-semibold">Invoice &amp; Waktu</th>
                <th className="px-4 py-3.5 font-semibold">Pelanggan</th>
                <th className="px-4 py-3.5 font-semibold">Metode</th>
                <th className="px-4 py-3.5 font-semibold">Status Pesanan</th>
                <th className="px-4 py-3.5 font-semibold">Pembayaran</th>
                <th className="px-4 py-3.5 text-right font-semibold">Total</th>
                <th className="px-4 py-3.5 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 bg-white">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-stone-500">
                    Tidak ada pesanan yang cocok dengan filter saat ini.
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const statusMeta = ORDER_STATUS_META[order.status];
                  const payMeta = PAYMENT_STATUS_META[order.paymentStatus];
                  return (
                    <tr key={order.id} className="hover:bg-ivory/60">
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-forest-800">{order.invoiceNumber}</p>
                        <p className="text-xs text-stone-500">
                          {formatDateTime(order.createdAt)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-stone-800">{order.recipientName}</p>
                        <p className="text-xs text-stone-500">
                          {order.deliveryMethod === "PICKUP" ? "Ambil Sendiri" : "Diantar"} &bull;{" "}
                          {order.items.reduce((s, i) => s + i.quantity, 0)} pak
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-stone-700">
                        {PAYMENT_METHOD_LABEL[order.paymentMethod]}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${payMeta.badgeClass}`}
                        >
                          {payMeta.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right font-bold text-forest-800">
                        {formatRupiah(order.totalAmount)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Link
                          href={`/admin/pesanan/${order.id}`}
                          className="btn-secondary px-3 py-1.5 text-xs"
                        >
                          Detail
                        </Link>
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
