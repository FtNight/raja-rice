import Link from "next/link";
import { Download, Banknote, Package, CheckCircle2, Tag } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDateRange } from "@/lib/report-utils";
import { formatDateTime, formatRupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Laporan Penjualan",
};

const periodOptions = [
  { key: "daily", label: "Harian" },
  { key: "weekly", label: "Mingguan" },
  { key: "monthly", label: "Bulanan" },
  { key: "yearly", label: "Tahunan" },
];

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string; from?: string; to?: string }>;
}) {
  const sp = await searchParams;
  const period = sp.period || "monthly";
  const fromParam = sp.from || "";
  const toParam = sp.to || "";

  const { start, end, label } = getDateRange(
    period,
    fromParam || undefined,
    toParam || undefined
  );

  // Hanya pesanan SELESAI & LUNAS yang dihitung ke Pendapatan Bersih
  const completedOrders = await prisma.order.findMany({
    where: {
      status: "SELESAI",
      paymentStatus: "PAID",
      completedAt: {
        gte: start,
        lte: end,
      },
    },
    include: { items: true },
    orderBy: { completedAt: "desc" },
  });

  const totalRevenue = completedOrders.reduce((s, o) => s + o.totalAmount, 0);
  const totalShipping = completedOrders.reduce((s, o) => s + o.shippingCost, 0);
  const netProductRevenue = totalRevenue - totalShipping;

  let retailRevenue = 0;
  let retailQty = 0;
  let wholesaleRevenue = 0;
  let wholesaleQty = 0;

  const byPackage = new Map<string, { qty: number; revenue: number }>();
  const byProduct = new Map<string, { name: string; packageLabel: string; qty: number; revenue: number }>();

  for (const order of completedOrders) {
    for (const item of order.items) {
      if (item.priceType === "WHOLESALE") {
        wholesaleRevenue += item.subtotal;
        wholesaleQty += item.quantity;
      } else {
        retailRevenue += item.subtotal;
        retailQty += item.quantity;
      }

      const pkgKey = item.packageLabel;
      const pkg = byPackage.get(pkgKey) ?? { qty: 0, revenue: 0 };
      byPackage.set(pkgKey, {
        qty: pkg.qty + item.quantity,
        revenue: pkg.revenue + item.subtotal,
      });

      const prodKey = `${item.productName}__${item.packageLabel}`;
      const prod = byProduct.get(prodKey) ?? {
        name: item.productName,
        packageLabel: item.packageLabel,
        qty: 0,
        revenue: 0,
      };
      byProduct.set(prodKey, {
        ...prod,
        qty: prod.qty + item.quantity,
        revenue: prod.revenue + item.subtotal,
      });
    }
  }

  const bestSellers = Array.from(byProduct.values()).sort((a, b) => b.qty - a.qty);
  const packageSummary = Array.from(byPackage.entries());

  const csvQuery = new URLSearchParams({ period });
  if (fromParam) csvQuery.set("from", fromParam);
  if (toParam) csvQuery.set("to", toParam);

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-3xl font-bold text-forest-800">
            Laporan Penjualan
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Periode aktif: <strong>{label}</strong>. Hanya pesanan berstatus{" "}
            <strong>Selesai &amp; Lunas</strong> yang dihitung sebagai pendapatan.
          </p>
        </div>
        <a
          href={`/api/admin/laporan/csv?${csvQuery.toString()}`}
          className="btn-gold"
        >
          <Download className="h-4 w-4" />
          Ekspor ke CSV (Excel)
        </a>
      </div>

      {/* Filter Periode */}
      <div className="card p-4 space-y-4">
        <div className="flex flex-wrap gap-2">
          {periodOptions.map((opt) => (
            <Link
              key={opt.key}
              href={`/admin/laporan?period=${opt.key}`}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                period === opt.key
                  ? "bg-forest-600 text-white"
                  : "border border-stone-200 bg-ivory text-stone-700 hover:bg-forest-50"
              }`}
            >
              {opt.label}
            </Link>
          ))}
        </div>

        <form className="flex flex-wrap items-end gap-3 border-t border-stone-100 pt-4">
          <input type="hidden" name="period" value="custom" />
          <div>
            <label className="label-field text-xs">Dari Tanggal</label>
            <input
              type="date"
              name="from"
              defaultValue={fromParam}
              required
              className="input-field py-2 text-xs"
            />
          </div>
          <div>
            <label className="label-field text-xs">Sampai Tanggal</label>
            <input
              type="date"
              name="to"
              defaultValue={toParam}
              required
              className="input-field py-2 text-xs"
            />
          </div>
          <button type="submit" className="btn-primary py-2 text-xs">
            Terapkan Rentang
          </button>
        </form>
      </div>

      {/* KPI Rekap */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Total Pendapatan
            </span>
            <Banknote className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-2 text-2xl font-bold text-forest-800">
            {formatRupiah(totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Produk: {formatRupiah(netProductRevenue)} &bull; Ongkir: {formatRupiah(totalShipping)}
          </p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Pesanan Selesai
            </span>
            <CheckCircle2 className="h-4 w-4 text-forest-700" />
          </div>
          <p className="mt-2 text-2xl font-bold text-forest-800">
            {completedOrders.length}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Total {retailQty + wholesaleQty} pak terjual
          </p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Penjualan Eceran
            </span>
            <Package className="h-4 w-4 text-stone-600" />
          </div>
          <p className="mt-2 text-xl font-bold text-forest-800">
            {formatRupiah(retailRevenue)}
          </p>
          <p className="mt-1 text-xs text-stone-500">{retailQty} pak</p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-stone-500">
              Penjualan Grosir
            </span>
            <Tag className="h-4 w-4 text-gold-600" />
          </div>
          <p className="mt-2 text-xl font-bold text-forest-800">
            {formatRupiah(wholesaleRevenue)}
          </p>
          <p className="mt-1 text-xs text-stone-500">{wholesaleQty} pak</p>
        </div>
      </div>

      {/* Ringkasan Kemasan & Produk Terlaris */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-serif text-xl font-bold text-forest-800">
            Jumlah Kemasan Terjual
          </h2>
          {packageSummary.length === 0 ? (
            <p className="mt-4 text-sm text-stone-500">
              Belum ada data penjualan pada periode ini.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {packageSummary.map(([pkg, val]) => (
                <div
                  key={pkg}
                  className="flex items-center justify-between rounded-xl border border-stone-200 bg-ivory px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-forest-800">Kemasan {pkg}</p>
                    <p className="text-xs text-stone-500">{val.qty} pak terjual</p>
                  </div>
                  <p className="font-bold text-forest-700">{formatRupiah(val.revenue)}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6">
          <h2 className="font-serif text-xl font-bold text-forest-800">
            Produk Terlaris
          </h2>
          {bestSellers.length === 0 ? (
            <p className="mt-4 text-sm text-stone-500">
              Belum ada data penjualan pada periode ini.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {bestSellers.map((item, idx) => (
                <div
                  key={`${item.name}-${item.packageLabel}`}
                  className="flex items-center justify-between rounded-xl border border-stone-200 bg-ivory px-4 py-3 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-forest-700 text-xs font-bold text-gold-300">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="font-semibold text-forest-800">{item.name}</p>
                      <p className="text-xs text-stone-500">
                        Kemasan {item.packageLabel} &bull; {item.qty} pak
                      </p>
                    </div>
                  </div>
                  <p className="font-bold text-forest-700">
                    {formatRupiah(item.revenue)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Daftar Transaksi Selesai */}
      <div className="card overflow-hidden">
        <div className="border-b border-stone-200 px-6 py-4">
          <h2 className="font-serif text-xl font-bold text-forest-800">
            Rincian Transaksi Selesai ({completedOrders.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-ivory text-xs uppercase text-stone-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Invoice</th>
                <th className="px-4 py-3 font-semibold">Tgl Selesai</th>
                <th className="px-4 py-3 font-semibold">Pembeli</th>
                <th className="px-4 py-3 font-semibold">Rincian Item</th>
                <th className="px-4 py-3 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 bg-white">
              {completedOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-stone-500">
                    Tidak ada transaksi selesai pada periode ini.
                  </td>
                </tr>
              ) : (
                completedOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/pesanan/${o.id}`}
                        className="font-semibold text-forest-700 hover:underline"
                      >
                        {o.invoiceNumber}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-xs text-stone-500">
                      {o.completedAt ? formatDateTime(o.completedAt) : "-"}
                    </td>
                    <td className="px-4 py-3 font-medium text-stone-800">
                      {o.recipientName}
                    </td>
                    <td className="px-4 py-3 text-xs text-stone-600">
                      {o.items
                        .map(
                          (i) =>
                            `${i.packageLabel} × ${i.quantity} (${
                              i.priceType === "WHOLESALE" ? "Grosir" : "Eceran"
                            })`
                        )
                        .join(", ")}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-forest-800">
                      {formatRupiah(o.totalAmount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
