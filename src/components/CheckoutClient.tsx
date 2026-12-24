"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  Banknote,
  Building2,
  CheckCircle2,
  Loader2,
  MapPin,
  Store,
  Tag,
  Truck,
} from "lucide-react";
import { useCart } from "./CartProvider";
import { calculateItemPricing } from "@/lib/pricing";
import { formatRupiah, PRICE_TYPE_LABEL } from "@/lib/utils";
import { createOrderAction } from "@/actions/orders";
import type { PublicProductCardData } from "./ProductCard";

interface CheckoutClientProps {
  user: {
    name: string;
    phone: string;
    address: string;
  };
  settings: {
    localShippingFee: number;
    shippingNote: string;
    pickupAddress: string;
    pickupInstructions: string;
    bankName: string;
    bankAccountNumber: string;
    bankAccountHolder: string;
  };
  freshProducts: Array<PublicProductCardData & { isActive: boolean }>;
}

export function CheckoutClient({
  user,
  settings,
  freshProducts,
}: CheckoutClientProps) {
  const router = useRouter();
  const { items, isLoaded, clearCart, syncProducts } = useCart();

  const [recipientName, setRecipientName] = useState(user.name);
  const [recipientPhone, setRecipientPhone] = useState(user.phone);
  const [deliveryMethod, setDeliveryMethod] = useState<"DELIVERY" | "PICKUP">("DELIVERY");
  const [shippingAddress, setShippingAddress] = useState(
    user.address.startsWith("[") ? "" : user.address
  );
  const [paymentMethod, setPaymentMethod] = useState<"TRANSFER" | "COD">("TRANSFER");
  const [customerNote, setCustomerNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isLoaded && freshProducts.length > 0) {
      syncProducts(freshProducts);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded]);

  if (!isLoaded) {
    return (
      <div className="card p-10 text-center text-sm text-stone-500">
        Menyiapkan halaman checkout...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="card p-12 text-center">
        <h2 className="font-serif text-2xl font-bold text-forest-800">
          Keranjang Belanja Anda Kosong
        </h2>
        <p className="mt-2 text-sm text-stone-600">
          Tambahkan produk terlebih dahulu sebelum melakukan checkout.
        </p>
        <Link href="/produk" className="btn-primary mt-6">
          Pilih Produk
        </Link>
      </div>
    );
  }

  let subtotal = 0;
  const computedItems = items.map((item) => {
    const pricing = calculateItemPricing(item, item.quantity);
    subtotal += pricing.subtotal;
    return { item, pricing };
  });

  const shippingCost = deliveryMethod === "PICKUP" ? 0 : Math.max(0, settings.localShippingFee);
  const totalAmount = subtotal + shippingCost;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const result = await createOrderAction({
        recipientName,
        recipientPhone,
        deliveryMethod,
        shippingAddress,
        paymentMethod,
        customerNote,
        items: items.map((x) => ({ productId: x.productId, quantity: x.quantity })),
      });

      if (!result.success || !result.data) {
        setError(result.error || "Gagal memproses pesanan.");
        setSubmitting(false);
        return;
      }

      clearCart();
      router.push(`/akun/pesanan/${result.data.orderId}?baru=1`);
      router.refresh();
    } catch {
      setError("Terjadi gangguan saat membuat pesanan. Silakan coba lagi.");
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-7">
        {error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Data Penerima */}
        <section className="card p-6">
          <h2 className="font-serif text-xl font-bold text-forest-800">
            1. Data Penerima
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="recipientName" className="label-field">
                Nama Lengkap Penerima
              </label>
              <input
                id="recipientName"
                type="text"
                required
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="input-field"
                placeholder="Contoh: Ibu Siti"
              />
            </div>
            <div>
              <label htmlFor="recipientPhone" className="label-field">
                Nomor HP / WhatsApp
              </label>
              <input
                id="recipientPhone"
                type="tel"
                required
                value={recipientPhone}
                onChange={(e) => setRecipientPhone(e.target.value)}
                className="input-field"
                placeholder="08xxxxxxxxxx"
              />
            </div>
          </div>
        </section>

        {/* Metode Pengiriman */}
        <section className="card p-6">
          <h2 className="font-serif text-xl font-bold text-forest-800">
            2. Pilihan Pengiriman
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setDeliveryMethod("DELIVERY")}
              className={`rounded-xl border p-4 text-left transition-all ${
                deliveryMethod === "DELIVERY"
                  ? "border-forest-600 bg-forest-50 ring-2 ring-forest-600/15"
                  : "border-stone-200 bg-white hover:border-stone-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <Truck className="h-5 w-5 text-forest-700" />
                <span className="text-xs font-semibold text-forest-700">
                  {settings.localShippingFee === 0
                    ? "Rp0 / Gratis"
                    : formatRupiah(settings.localShippingFee)}
                </span>
              </div>
              <p className="mt-2 text-sm font-semibold text-forest-800">
                Diantar ke Alamat
              </p>
              <p className="mt-0.5 text-xs text-stone-500">
                Pesanan dikirim ke alamat lengkap Anda.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setDeliveryMethod("PICKUP")}
              className={`rounded-xl border p-4 text-left transition-all ${
                deliveryMethod === "PICKUP"
                  ? "border-forest-600 bg-forest-50 ring-2 ring-forest-600/15"
                  : "border-stone-200 bg-white hover:border-stone-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <Store className="h-5 w-5 text-forest-700" />
                <span className="text-xs font-semibold text-emerald-700">Rp0</span>
              </div>
              <p className="mt-2 text-sm font-semibold text-forest-800">
                Ambil Sendiri
              </p>
              <p className="mt-0.5 text-xs text-stone-500">
                Ambil langsung di lokasi usaha.
              </p>
            </button>
          </div>

          {deliveryMethod === "DELIVERY" ? (
            <div className="mt-4">
              <label htmlFor="shippingAddress" className="label-field">
                Alamat Lengkap Pengiriman
              </label>
              <textarea
                id="shippingAddress"
                rows={3}
                required
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                className="input-field"
                placeholder="Nama jalan, nomor rumah, RT/RW, desa/kelurahan, kecamatan, patokan..."
              />
              {settings.shippingNote && (
                <p className="mt-2 text-xs text-stone-500">{settings.shippingNote}</p>
              )}
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-forest-200 bg-forest-50/70 p-4 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-forest-700" />
                <div>
                  <p className="font-semibold text-forest-800">Alamat Pengambilan</p>
                  <p className="mt-0.5 text-stone-700">{settings.pickupAddress}</p>
                  <p className="mt-2 text-xs text-stone-600">
                    <strong>Instruksi:</strong> {settings.pickupInstructions}
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Metode Pembayaran */}
        <section className="card p-6">
          <h2 className="font-serif text-xl font-bold text-forest-800">
            3. Pilihan Pembayaran
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setPaymentMethod("TRANSFER")}
              className={`rounded-xl border p-4 text-left transition-all ${
                paymentMethod === "TRANSFER"
                  ? "border-forest-600 bg-forest-50 ring-2 ring-forest-600/15"
                  : "border-stone-200 bg-white hover:border-stone-300"
              }`}
            >
              <Building2 className="h-5 w-5 text-forest-700" />
              <p className="mt-2 text-sm font-semibold text-forest-800">
                Transfer Bank
              </p>
              <p className="mt-0.5 text-xs text-stone-500">
                Unggah bukti transfer setelah pesanan dibuat.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod("COD")}
              className={`rounded-xl border p-4 text-left transition-all ${
                paymentMethod === "COD"
                  ? "border-forest-600 bg-forest-50 ring-2 ring-forest-600/15"
                  : "border-stone-200 bg-white hover:border-stone-300"
              }`}
            >
              <Banknote className="h-5 w-5 text-forest-700" />
              <p className="mt-2 text-sm font-semibold text-forest-800">
                COD (Bayar di Tempat)
              </p>
              <p className="mt-0.5 text-xs text-stone-500">
                Bayar tunai saat barang diterima / diambil.
              </p>
            </button>
          </div>

          {paymentMethod === "TRANSFER" ? (
            <div className="mt-4 rounded-xl border border-gold-200 bg-gold-50/70 p-4 text-sm text-forest-900">
              <p className="font-semibold">Informasi Rekening Tujuan</p>
              <dl className="mt-2 space-y-1 text-xs sm:text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-stone-600">Bank:</dt>
                  <dd className="font-semibold">{settings.bankName}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-stone-600">No. Rekening:</dt>
                  <dd className="font-bold tracking-wide">{settings.bankAccountNumber}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-stone-600">Atas Nama:</dt>
                  <dd className="font-semibold">{settings.bankAccountHolder}</dd>
                </div>
              </dl>
              <p className="mt-2.5 text-xs text-stone-600">
                Setelah menekan tombol konfirmasi, Anda dapat langsung mengunggah
                foto bukti transfer pada halaman detail pesanan.
              </p>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-stone-200 bg-ivory p-4 text-xs text-stone-600">
              Pesanan COD akan langsung diteruskan ke pengelola toko untuk
              diproses. Pembayaran dilakukan saat barang diterima atau diambil.
            </div>
          )}
        </section>

        {/* Catatan */}
        <section className="card p-6">
          <label htmlFor="customerNote" className="label-field font-serif text-lg font-bold text-forest-800">
            Catatan Pesanan (Opsional)
          </label>
          <textarea
            id="customerNote"
            rows={2}
            value={customerNote}
            onChange={(e) => setCustomerNote(e.target.value)}
            className="input-field mt-1"
            placeholder="Contoh: Mohon diantar sore hari atau hubungi sebelum datang..."
          />
        </section>
      </div>

      {/* Ringkasan Pesanan */}
      <div className="lg:col-span-5">
        <div className="card sticky top-24 p-6">
          <h2 className="font-serif text-xl font-bold text-forest-800">
            Ringkasan Pesanan
          </h2>

          <div className="mt-4 divide-y divide-stone-100">
            {computedItems.map(({ item, pricing }) => (
              <div key={item.productId} className="flex gap-3 py-3">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-ivory-200">
                  <img
                    src={item.imageUrl || "/images/product-2-5kg.jpg"}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-semibold text-forest-800">
                    {item.name}
                  </p>
                  <p className="text-xs text-stone-500">
                    Kemasan {item.packageLabel} &times; {item.quantity} pak
                  </p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                        pricing.priceType === "WHOLESALE"
                          ? "bg-gold-100 text-forest-800"
                          : "bg-stone-100 text-stone-600"
                      }`}
                    >
                      {pricing.priceType === "WHOLESALE" && <Tag className="h-2.5 w-2.5" />}
                      {PRICE_TYPE_LABEL[pricing.priceType]}
                    </span>
                    <span className="text-[11px] text-stone-500">
                      @ {formatRupiah(pricing.unitPrice)}
                    </span>
                  </div>
                </div>
                <div className="text-right text-sm font-semibold text-forest-800">
                  {formatRupiah(pricing.subtotal)}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-2.5 border-t border-stone-200 pt-4 text-sm">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal Produk</span>
              <span className="font-medium text-stone-800">{formatRupiah(subtotal)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>
                Ongkos Kirim ({deliveryMethod === "PICKUP" ? "Ambil Sendiri" : "Lokal"})
              </span>
              <span className="font-medium text-stone-800">
                {shippingCost === 0 ? "Rp0" : formatRupiah(shippingCost)}
              </span>
            </div>
            <div className="flex items-baseline justify-between border-t border-stone-200 pt-3">
              <span className="font-semibold text-stone-900">Total Pembayaran</span>
              <span className="text-2xl font-bold text-forest-700">
                {formatRupiah(totalAmount)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary mt-6 w-full py-3.5 text-base"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Memproses Pesanan...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-5 w-5" />
                Konfirmasi &amp; Buat Pesanan
              </>
            )}
          </button>
          <p className="mt-3 text-center text-xs text-stone-500">
            Total akhir dan ketersediaan stok akan diverifikasi ulang secara otomatis
            oleh sistem kami.
          </p>
        </div>
      </div>
    </form>
  );
}
