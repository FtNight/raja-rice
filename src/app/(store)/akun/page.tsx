import Link from "next/link";
import { LogOut, Package, ShieldCheck, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { logoutAction } from "@/actions/auth";
import { AccountProfileForm } from "@/components/AccountProfileForm";
import {
  formatDateTime,
  formatRupiah,
  ORDER_STATUS_META,
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_META,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Akun Saya",
};

export default async function AccountPage() {
  const user = await requireUser("/masuk?redirect=/akun");

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-3xl font-bold text-forest-800">
            Halo, {user.name}
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Kelola informasi profil Anda dan pantau seluruh riwayat pesanan di sini.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {user.role === "ADMIN" && (
            <Link href="/admin" className="btn-gold">
              <ShieldCheck className="h-4 w-4" />
              Buka Dashboard Admin
            </Link>
          )}
          <form action={logoutAction}>
            <button type="submit" className="btn-secondary">
              <LogOut className="h-4 w-4" />
              Keluar
            </button>
          </form>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Profil */}
        <div className="lg:col-span-4">
          <div className="card p-6">
            <h2 className="font-serif text-xl font-bold text-forest-800">
              Profil &amp; Alamat
            </h2>
            <p className="mt-1 mb-5 text-xs text-stone-500">
              Data ini akan otomatis terisi saat Anda melakukan checkout.
            </p>
            <AccountProfileForm
              user={{
                name: user.name,
                email: user.email,
                phone: user.phone && !user.phone.startsWith("[") ? user.phone : "",
                address: user.address && !user.address.startsWith("[") ? user.address : "",
              }}
            />
          </div>
        </div>

        {/* Riwayat Pesanan */}
        <div className="lg:col-span-8">
          <div className="card p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-xl font-bold text-forest-800">
                Riwayat Pesanan ({orders.length})
              </h2>
              <Link
                href="/produk"
                className="text-sm font-semibold text-forest-700 hover:underline"
              >
                + Belanja Lagi
              </Link>
            </div>

            {orders.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-stone-300 bg-ivory p-10 text-center">
                <Package className="mx-auto h-10 w-10 text-stone-400" />
                <p className="mt-3 font-medium text-forest-800">
                  Belum ada pesanan
                </p>
                <p className="mt-1 text-sm text-stone-500">
                  Pesanan yang Anda buat akan muncul di daftar ini.
                </p>
                <Link href="/produk" className="btn-primary mt-5">
                  Mulai Belanja
                </Link>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {orders.map((order) => {
                  const statusMeta = ORDER_STATUS_META[order.status];
                  const paymentMeta = PAYMENT_STATUS_META[order.paymentStatus];
                  const itemCount = order.items.reduce((s, i) => s + i.quantity, 0);

                  return (
                    <Link
                      key={order.id}
                      href={`/akun/pesanan/${order.id}`}
                      className="block rounded-2xl border border-stone-200 bg-ivory-50 p-4 transition-all hover:border-forest-400 hover:shadow-soft sm:p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-forest-800">
                            {order.invoiceNumber}
                          </p>
                          <p className="text-xs text-stone-500">
                            {formatDateTime(order.createdAt)} &bull;{" "}
                            {PAYMENT_METHOD_LABEL[order.paymentMethod]}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                          >
                            {statusMeta.label}
                          </span>
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${paymentMeta.badgeClass}`}
                          >
                            {paymentMeta.label}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200/80 pt-3">
                        <div className="text-xs text-stone-600">
                          {order.items
                            .map((i) => `${i.packageLabel} × ${i.quantity}`)
                            .join(", ")}{" "}
                          ({itemCount} pak)
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-base font-bold text-forest-700">
                            {formatRupiah(order.totalAmount)}
                          </span>
                          <ArrowRight className="h-4 w-4 text-forest-600" />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
