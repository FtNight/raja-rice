"use client";

import Link from "next/link";
import { useEffect } from "react";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
} from "lucide-react";
import { useCart } from "./CartProvider";
import { calculateItemPricing } from "@/lib/pricing";
import { formatRupiah, PRICE_TYPE_LABEL } from "@/lib/utils";
import type { PublicProductCardData } from "./ProductCard";

interface CartClientProps {
  freshProducts: Array<PublicProductCardData & { isActive: boolean }>;
}

export function CartClient({ freshProducts }: CartClientProps) {
  const { items, isLoaded, updateQuantity, removeItem, syncProducts } = useCart();

  useEffect(() => {
    if (isLoaded && freshProducts.length > 0) {
      syncProducts(freshProducts);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded]);

  if (!isLoaded) {
    return (
      <div className="card p-10 text-center text-sm text-stone-500">
        Memuat keranjang belanja...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="card flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-forest-50 text-forest-700">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h2 className="mt-5 font-serif text-2xl font-bold text-forest-800">
          Keranjang Belanja Masih Kosong
        </h2>
        <p className="mt-2 max-w-md text-sm text-stone-600">
          Yuk pilih beras C4 Raja Delanggu kemasan 2,5 kg atau 5 kg sesuai
          kebutuhan Anda.
        </p>
        <Link href="/produk" className="btn-primary mt-6">
          Lihat Katalog Produk
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  let subtotalAll = 0;
  let totalSavingsAll = 0;

  const enriched = items.map((item) => {
    const pricing = calculateItemPricing(item, item.quantity);
    subtotalAll += pricing.subtotal;
    totalSavingsAll += pricing.totalSavings;
    const wholesaleConfigured =
      item.wholesaleActive &&
      item.wholesalePrice !== null &&
      item.wholesaleMinQty !== null;
    const neededForWholesale =
      wholesaleConfigured && item.quantity < (item.wholesaleMinQty as number)
        ? (item.wholesaleMinQty as number) - item.quantity
        : 0;
    return { item, pricing, neededForWholesale };
  });

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-8">
        {enriched.map(({ item, pricing, neededForWholesale }) => (
          <div
            key={item.productId}
            className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
          >
            <Link
              href={`/produk/${item.slug}`}
              className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-ivory-200"
            >
              <img
                src={item.imageUrl || "/images/product-2-5kg.jpg"}
                alt={item.name}
                className="h-full w-full object-cover"
              />
            </Link>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Link
                    href={`/produk/${item.slug}`}
                    className="font-serif text-lg font-bold text-forest-800 hover:text-forest-600"
                  >
                    {item.name}
                  </Link>
                  <p className="text-sm text-stone-500">
                    Kemasan {item.packageLabel}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.productId)}
                  className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600"
                  aria-label="Hapus item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    pricing.priceType === "WHOLESALE"
                      ? "border-gold-300 bg-gold-50 text-forest-800"
                      : "border-stone-200 bg-stone-50 text-stone-700"
                  }`}
                >
                  {pricing.priceType === "WHOLESALE" && <Tag className="h-3 w-3 text-gold-600" />}
                  {PRICE_TYPE_LABEL[pricing.priceType]}
                </span>
                <span className="text-sm font-semibold text-forest-700">
                  {formatRupiah(pricing.unitPrice)} / pak
                </span>
                {pricing.totalSavings > 0 && (
                  <span className="text-xs font-medium text-emerald-700">
                    (Hemat {formatRupiah(pricing.totalSavings)})
                  </span>
                )}
              </div>

              {neededForWholesale > 0 && (
                <p className="mt-2 text-xs text-forest-700">
                  Tambah <strong>{neededForWholesale} pak</strong> lagi untuk
                  mendapatkan harga grosir {formatRupiah(item.wholesalePrice!)}/pak.
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center rounded-lg border border-stone-300 bg-ivory">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                    className="flex h-8 w-8 items-center justify-center text-stone-700 hover:bg-stone-200/70 rounded-l-lg"
                    aria-label="Kurangi"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold text-forest-800">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                    disabled={item.stock > 0 && item.quantity >= item.stock}
                    className="flex h-8 w-8 items-center justify-center text-stone-700 hover:bg-stone-200/70 disabled:opacity-40 rounded-r-lg"
                    aria-label="Tambah"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="text-right">
                  <p className="text-[11px] text-stone-500">Subtotal</p>
                  <p className="text-base font-bold text-forest-800">
                    {formatRupiah(pricing.subtotal)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Ringkasan */}
      <div className="lg:col-span-4">
        <div className="card sticky top-24 p-6">
          <h2 className="font-serif text-xl font-bold text-forest-800">
            Ringkasan Belanja
          </h2>

          <div className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between text-stone-600">
              <span>Jumlah Produk</span>
              <span className="font-medium text-stone-800">
                {items.reduce((s, x) => s + x.quantity, 0)} pak
              </span>
            </div>
            {totalSavingsAll > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Total Hemat Grosir</span>
                <span className="font-semibold">-{formatRupiah(totalSavingsAll)}</span>
              </div>
            )}
            <div className="flex justify-between text-stone-600">
              <span>Ongkos Kirim</span>
              <span className="text-xs italic text-stone-500">
                Dihitung saat checkout
              </span>
            </div>
            <div className="border-t border-stone-200 pt-3 flex items-baseline justify-between">
              <span className="font-semibold text-stone-800">Total Belanja</span>
              <span className="text-2xl font-bold text-forest-700">
                {formatRupiah(subtotalAll)}
              </span>
            </div>
          </div>

          <Link href="/checkout" className="btn-primary mt-6 w-full py-3">
            Lanjut ke Checkout
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/produk" className="btn-secondary mt-2.5 w-full">
            Tambah Produk Lain
          </Link>
        </div>
      </div>
    </div>
  );
}
