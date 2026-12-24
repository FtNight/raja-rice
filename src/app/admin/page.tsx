import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  Package,
  ShoppingCart,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SalesTrendChart, type TrendPoint } from "@/components/admin/SalesTrendChart";
import {
  formatDateTime,
  formatRupiah,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [
    paidOrders,
    totalOrdersCount,
    customerCount,
    activeProducts,
    recentOrders,
  ] = await Promise.all([
    prisma.order.findMany({
      where: { status: "SELESAI", paymentStatus: "PAID" },
      select: { totalAmount: true, createdAt: true, completedAt: true },
    }),
    prisma.order.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.product.findMany({ orderBy: { weightGrams: "asc" } }),
    prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  const totalRevenue = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const activeProductsCount = activeProducts.filter((p) => p.isActive).length;
  const lowStockProducts = activeProducts.filter(
    (p) => p.stock <= p.lowStockThreshold
  );

  // Tren penjualan 7 hari terakhir
  const today = new Date();
  const trendData: TrendPoint[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dayKey = d.toISOString().slice(0, 10);
    const label = new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
    }).format(d);

    const matching = paidOrders.filter((o) => {
      const refDate = o.completedAt ?? o.createdAt;
      return refDate.toISOString().slice(0, 10) === dayKey;
    });

    trendData.push({
      label,
      revenue: matching.reduce((s, x) => s + x.totalAmount, 0),
      orders: matching.length,
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-3xl font-bold text-forest-800">
            Ringkasan Dashboard
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Pantau penjualan, pesanan terbaru, dan ketersediaan stok beras C4 Raja Delanggu.
          </p>
        </div>
        <Link href="/admin/pesanan" className="btn-primary">
          Periksa Pesanan
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="card p-5 xl:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Pendapatan Selesai
            </span>
            <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700">
              <Banknote className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-xl font-bold text-forest-800">
            {formatRupiah(totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {paidOrders.length} pesanan selesai &amp; lunas
          </p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Total Pesanan
            </span>
            <div className="rounded-lg bg-forest-50 p-2 text-forest-700">
              <ShoppingCart className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-forest-800">
            {totalOrdersCount}
          </p>
          <p className="mt-1 text-xs text-stone-500">Semua status pesanan</p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Pelanggan
            </span>
            <div className="rounded-lg bg-forest-50 p-2 text-forest-700">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-forest-800">
            {customerCount}
          </p>
          <p className="mt-1 text-xs text-stone-500">Akun terdaftar</p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Produk Aktif
            </span>
            <div className="rounded-lg bg-gold-50 p-2 text-gold-600">
              <Package className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-forest-800">
            {activeProductsCount}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Dari {activeProducts.length} total varian
          </p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Stok Menipis
            </span>
            <div
              className={`rounded-lg p-2 ${
                lowStockProducts.length > 0
                  ? "bg-amber-50 text-amber-700"
                  : "bg-emerald-50 text-emerald-700"
              }`}
            >
              <AlertTriangle className="h-4 w-4" />
            </div>
          </div>
          <p
            className={`mt-3 text-2xl font-bold ${
              lowStockProducts.length > 0 ? "text-amber-700" : "text-emerald-700"
            }`}
          >
            {lowStockProducts.length}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {lowStockProducts.length > 0 ? "Perlu restok segera" : "Semua stok aman"}
          </p>
        </div>
      </div>

      {/* Grafik + Peringatan Stok */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card p-6 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-serif text-xl font-bold text-forest-800">
                Tren Penjualan (7 Hari Terakhir)
              </h2>
              <p className="text-xs text-stone-500">
                Menampilkan pendapatan dari pesanan yang telah selesai dan lunas.
              </p>
            </div>
            <Link
              href="/admin/laporan"
              className="text-xs font-semibold text-forest-700 hover:underline"
            >
              Laporan Lengkap
            </Link>
          </div>
          <SalesTrendChart data={trendData} />
        </div>

        <div className="card p-6 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold text-forest-800">
              Peringatan Stok
            </h2>
            <Link
              href="/admin/stok"
              className="text-xs font-semibold text-forest-700 hover:underline"
            >
              Kelola Stok
            </Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              Seluruh varian produk saat ini berada di atas batas minimum stok.
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {lowStockProducts.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-amber-200 bg-amber-50 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-forest-900">
                        {p.name}
                      </p>
                      <p className="text-xs text-stone-600">
                        Kemasan {p.packageLabel}
                      </p>
                    </div>
                    <span className="rounded-full bg-amber-200/80 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                      Sisa {p.stock}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] text-amber-800">
                    Batas minimum: {p.lowStockThreshold} pak
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Pesanan Terbaru */}
      <div className="card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold text-forest-800">
            Pesanan Terbaru
          </h2>
          <Link
            href="/admin/pesanan"
            className="text-sm font-semibold text-forest-700 hover:underline"
          >
            Lihat Semua
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="rounded-xl border border-dashed border-stone-300 bg-ivory p-8 text-center text-sm text-stone-500">
            Belum ada pesanan yang masuk.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
                <tr>
                  <th className="py-3 pr-4 font-semibold">Invoice</th>
                  <th className="py-3 px-4 font-semibold">Pelanggan</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold">Pembayaran</th>
                  <th className="py-3 px-4 text-right font-semibold">Total</th>
                  <th className="py-3 pl-4 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {recentOrders.map((order) => {
                  const statusMeta = ORDER_STATUS_META[order.status];
                  const payMeta = PAYMENT_STATUS_META[order.paymentStatus];
                  return (
                    <tr key={order.id} className="hover:bg-ivory/70">
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-forest-800">
                          {order.invoiceNumber}
                        </p>
                        <p className="text-xs text-stone-500">
                          {formatDateTime(order.createdAt)}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-stone-800">
                          {order.recipientName}
                        </p>
                        <p className="text-xs text-stone-500">
                          {order.items.reduce((s, i) => s + i.quantity, 0)} pak
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${payMeta.badgeClass}`}
                        >
                          {payMeta.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-forest-800">
                        {formatRupiah(order.totalAmount)}
                      </td>
                      <td className="py-3 pl-4 text-right">
                        <Link
                          href={`/admin/pesanan/${order.id}`}
                          className="text-xs font-semibold text-forest-700 hover:underline"
                        >
                          Periksa
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
