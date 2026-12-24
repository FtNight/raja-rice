"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Check,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  ArrowRight,
  Package,
} from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { calculateItemPricing } from "@/lib/pricing";
import { formatRupiah, PRICE_TYPE_LABEL } from "@/lib/utils";
import type { PublicProductCardData } from "@/components/ProductCard";

export function ProductDetailClient({ product }: { product: PublicProductCardData }) {
  const { addItem } = useCart();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const isOutOfStock = product.stock <= 0;
  const maxQty = Math.max(1, product.stock);
  const pricing = calculateItemPricing(product, quantity);

  const wholesaleConfigured =
    product.wholesaleActive &&
    product.wholesalePrice !== null &&
    product.wholesalePrice > 0 &&
    product.wholesaleMinQty !== null &&
    product.wholesaleMinQty > 0;

  const remainingForWholesale =
    wholesaleConfigured && quantity < (product.wholesaleMinQty as number)
      ? (product.wholesaleMinQty as number) - quantity
      : 0;

  const handleDecrease = () => setQuantity((q) => Math.max(1, q - 1));
  const handleIncrease = () => setQuantity((q) => Math.min(maxQty, q + 1));

  const handleAdd = () => {
    if (isOutOfStock) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        packageLabel: product.packageLabel,
        imageUrl: product.imageUrl,
        retailPrice: product.retailPrice,
        wholesaleActive: product.wholesaleActive,
        wholesalePrice: product.wholesalePrice,
        wholesaleMinQty: product.wholesaleMinQty,
        stock: product.stock,
      },
      quantity
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        packageLabel: product.packageLabel,
        imageUrl: product.imageUrl,
        retailPrice: product.retailPrice,
        wholesaleActive: product.wholesaleActive,
        wholesalePrice: product.wholesalePrice,
        wholesaleMinQty: product.wholesaleMinQty,
        stock: product.stock,
      },
      quantity
    );
    router.push("/keranjang");
  };

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      {/* Image */}
      <div className="lg:col-span-6">
        <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-soft">
          <img
            src={product.imageUrl || "/images/product-2-5kg.jpg"}
            alt={`${product.name} kemasan ${product.packageLabel}`}
            className="aspect-square w-full object-cover"
          />
        </div>
      </div>

      {/* Details */}
      <div className="lg:col-span-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 px-3 py-1 text-xs font-semibold text-forest-700 border border-forest-200">
            <Package className="h-3.5 w-3.5" />
            Kemasan {product.packageLabel}
          </span>
          {isOutOfStock ? (
            <span className="inline-flex rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
              Stok Habis
            </span>
          ) : product.stock <= product.lowStockThreshold ? (
            <span className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
              Stok Menipis (Sisa {product.stock} pak)
            </span>
          ) : (
            <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              Tersedia ({product.stock} pak)
            </span>
          )}
        </div>

        <h1 className="mt-4 font-serif text-3xl font-bold text-forest-800 sm:text-4xl">
          {product.name}
        </h1>
        <p className="mt-1 text-sm font-medium text-stone-500">
          Ukuran kemasan: {product.packageLabel} ({product.weightGrams.toLocaleString("id-ID")} gram)
        </p>

        {/* Harga eceran */}
        <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Harga Eceran
          </p>
          <p className="mt-1 text-3xl font-bold text-forest-700">
            {formatRupiah(product.retailPrice)}
            <span className="ml-1 text-sm font-normal text-stone-500">/ pak</span>
          </p>

          {wholesaleConfigured && (
            <div className="mt-4 rounded-xl border border-gold-300/70 bg-gold-50 p-4">
              <div className="flex items-start gap-2.5">
                <Tag className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                <div>
                  <p className="text-sm font-semibold text-forest-800">
                    Ketentuan Harga Grosir Aktif
                  </p>
                  <p className="mt-0.5 text-sm text-forest-900">
                    Beli minimal{" "}
                    <strong>{product.wholesaleMinQty} pak</strong> kemasan{" "}
                    {product.packageLabel} untuk mendapatkan harga{" "}
                    <strong className="text-forest-700">
                      {formatRupiah(product.wholesalePrice!)} / pak
                    </strong>{" "}
                    (hemat{" "}
                    {formatRupiah(product.retailPrice - (product.wholesalePrice as number))}
                    /pak).
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Deskripsi */}
        <div className="mt-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-500">
            Deskripsi Produk
          </h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-stone-600 sm:text-base">
            {product.description}
          </p>
        </div>

        {/* Selector Qty & Preview Harga Live */}
        <div className="mt-7 rounded-2xl border border-stone-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-stone-800">Jumlah Pembelian</p>
              <p className="text-xs text-stone-500">Maksimal {product.stock} pak sesuai stok</p>
            </div>
            <div className="inline-flex items-center rounded-xl border border-stone-300 bg-ivory">
              <button
                type="button"
                onClick={handleDecrease}
                disabled={isOutOfStock || quantity <= 1}
                className="flex h-10 w-10 items-center justify-center text-stone-700 hover:bg-stone-200/70 disabled:opacity-40 rounded-l-xl"
                aria-label="Kurangi jumlah"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                type="number"
                min={1}
                max={maxQty}
                value={quantity}
                disabled={isOutOfStock}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  if (Number.isNaN(val)) return;
                  setQuantity(Math.min(maxQty, Math.max(1, val)));
                }}
                className="h-10 w-16 border-x border-stone-300 bg-white text-center text-sm font-semibold text-forest-800 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleIncrease}
                disabled={isOutOfStock || quantity >= maxQty}
                className="flex h-10 w-10 items-center justify-center text-stone-700 hover:bg-stone-200/70 disabled:opacity-40 rounded-r-xl"
                aria-label="Tambah jumlah"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 space-y-2 border-t border-stone-100 pt-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-stone-600">Skema Harga Berlaku</span>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                  pricing.priceType === "WHOLESALE"
                    ? "border-gold-300 bg-gold-50 text-forest-800"
                    : "border-stone-200 bg-stone-50 text-stone-700"
                }`}
              >
                {PRICE_TYPE_LABEL[pricing.priceType]}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-stone-600">Harga Satuan</span>
              <span className="font-semibold text-stone-800">
                {formatRupiah(pricing.unitPrice)} / pak
              </span>
            </div>
            {pricing.totalSavings > 0 && (
              <div className="flex items-center justify-between text-emerald-700">
                <span>Hemat Grosir</span>
                <span className="font-semibold">-{formatRupiah(pricing.totalSavings)}</span>
              </div>
            )}
            <div className="flex items-center justify-between border-t border-dashed border-stone-200 pt-3">
              <span className="font-semibold text-stone-800">
                Perkiraan Subtotal ({quantity} pak)
              </span>
              <span className="text-xl font-bold text-forest-700">
                {formatRupiah(pricing.subtotal)}
              </span>
            </div>

            {remainingForWholesale > 0 && (
              <p className="rounded-lg bg-forest-50 px-3 py-2 text-xs text-forest-700">
                Tambah <strong>{remainingForWholesale} pak</strong> lagi untuk
                mendapatkan Harga Grosir ({formatRupiah(product.wholesalePrice!)}/pak).
              </p>
            )}
          </div>

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={handleAdd}
              disabled={isOutOfStock}
              className={`btn-primary flex-1 py-3 ${added ? "!bg-emerald-700" : ""}`}
            >
              {added ? (
                <>
                  <Check className="h-4 w-4" />
                  Berhasil Ditambahkan ke Keranjang
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  {isOutOfStock ? "Stok Sedang Habis" : "Tambah ke Keranjang"}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={isOutOfStock}
              className="btn-secondary py-3"
            >
              Beli Langsung
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          {added && (
            <div className="mt-3 text-center">
              <Link
                href="/keranjang"
                className="text-sm font-semibold text-forest-700 underline underline-offset-4 hover:text-forest-800"
              >
                Lihat Keranjang Belanja &amp; Lanjut Checkout
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
