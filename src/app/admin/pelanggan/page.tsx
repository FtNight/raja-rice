import Link from "next/link";
import { Mail, Phone, ShoppingBag } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDateOnly, formatRupiah, ORDER_STATUS_META } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Data Pelanggan",
};

export default async function AdminCustomersPage() {
  const customers = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    include: {
      orders: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          invoiceNumber: true,
          totalAmount: true,
          status: true,
          paymentStatus: true,
          createdAt: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-forest-800">
          Manajemen Pelanggan
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Daftar seluruh pelanggan terdaftar beserta ringkasan dan riwayat transaksi mereka.
        </p>
      </div>

      {customers.length === 0 ? (
        <div className="card p-12 text-center text-sm text-stone-500">
          Belum ada pelanggan yang terdaftar.
        </div>
      ) : (
        <div className="space-y-4">
          {customers.map((customer) => {
            const totalOrders = customer.orders.length;
            const totalCompletedValue = customer.orders
              .filter((o) => o.status === "SELESAI" && o.paymentStatus === "PAID")
              .reduce((sum, o) => sum + o.totalAmount, 0);

            return (
              <div key={customer.id} className="card p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-forest-800">
                      {customer.name}
                    </h2>
                    <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-xs text-stone-600">
                      <span className="inline-flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5 text-forest-600" />
                        {customer.email}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-forest-600" />
                        {customer.phone || "-"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-stone-400">
                      Terdaftar sejak {formatDateOnly(customer.createdAt)}
                    </p>
                  </div>

                  <div className="flex gap-4 sm:text-right">
                    <div className="rounded-xl border border-stone-200 bg-ivory px-4 py-2.5">
                      <p className="text-[11px] font-medium text-stone-500">
                        Total Pesanan
                      </p>
                      <p className="text-lg font-bold text-forest-800">{totalOrders}</p>
                    </div>
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5">
                      <p className="text-[11px] font-medium text-emerald-700">
                        Nilai Selesai
                      </p>
                      <p className="text-lg font-bold text-emerald-900">
                        {formatRupiah(totalCompletedValue)}
                      </p>
                    </div>
                  </div>
                </div>

                {customer.orders.length > 0 && (
                  <div className="mt-4 border-t border-stone-100 pt-4">
                    <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Riwayat Pembelian Terbaru
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {customer.orders.slice(0, 6).map((o) => {
                        const meta = ORDER_STATUS_META[o.status];
                        return (
                          <Link
                            key={o.id}
                            href={`/admin/pesanan/${o.id}`}
                            className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-ivory px-3 py-1.5 text-xs hover:border-forest-400"
                          >
                            <span className="font-semibold text-forest-800">
                              {o.invoiceNumber}
                            </span>
                            <span className="text-stone-500">
                              {formatRupiah(o.totalAmount)}
                            </span>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}
                            >
                              {meta.label}
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
