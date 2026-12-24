"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, ShoppingBag, Tag } from "lucide-react";
import { useCart } from "./CartProvider";
import { formatRupiah } from "@/lib/utils";

export interface PublicProductCardData {
  id: string;
  name: string;
  slug: string;
  description: string;
  packageLabel: string;
  weightGrams: number;
  imageUrl: string | null;
  retailPrice: number;
  wholesaleActive: boolean;
  wholesalePrice: number | null;
  wholesaleMinQty: number | null;
  stock: number;
  lowStockThreshold: number;
}

export function ProductCard({ product }: { product: PublicProductCardData }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const isOutOfStock = product.stock <= 0;
  const isLowStock = !isOutOfStock && product.stock <= product.lowStockThreshold;
  const showWholesale =
    product.wholesaleActive &&
    product.wholesalePrice !== null &&
    product.wholesaleMinQty !== null;

  const handleAddToCart = () => {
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
      1
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="card group flex flex-col overflow-hidden transition-shadow hover:shadow-card">
      <Link
        href={`/produk/${product.slug}`}
        className="relative aspect-square w-full overflow-hidden bg-ivory-200"
      >
        <img
          src={product.imageUrl || "/images/product-2-5kg.jpg"}
          alt={`${product.name} kemasan ${product.packageLabel}`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          <span className="inline-flex w-fit items-center rounded-full bg-forest-700/90 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            Kemasan {product.packageLabel}
          </span>
          {showWholesale && (
            <span className="inline-flex w-fit items-center gap-1 rounded-full bg-gold-400 px-2.5 py-1 text-[11px] font-bold text-forest-900 shadow-sm">
              <Tag className="h-3 w-3" />
              Harga Grosir Tersedia
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/produk/${product.slug}`} className="hover:text-forest-600">
            <h3 className="font-serif text-lg font-semibold leading-snug text-forest-800">
              {product.name}
            </h3>
            <p className="mt-0.5 text-sm font-medium text-stone-500">
              Kemasan {product.packageLabel}
            </p>
          </Link>
        </div>

        <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-stone-600">
          {product.description}
        </p>

        <div className="mt-4 pt-4 border-t border-stone-100">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-stone-500">
                Harga Eceran
              </p>
              <p className="text-xl font-bold text-forest-700">
                {formatRupiah(product.retailPrice)}
              </p>
            </div>
            <div>
              {isOutOfStock ? (
                <span className="inline-flex rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                  Stok Habis
                </span>
              ) : isLowStock ? (
                <span className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                  Sisa {product.stock} pak
                </span>
              ) : (
                <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                  Tersedia ({product.stock})
                </span>
              )}
            </div>
          </div>

          {showWholesale && (
            <div className="mt-3 rounded-lg border border-gold-200 bg-gold-50 px-3 py-2 text-xs text-forest-800">
              Grosir{" "}
              <strong className="font-bold">
                {formatRupiah(product.wholesalePrice!)}/pak
              </strong>{" "}
              untuk min. {product.wholesaleMinQty} pak
            </div>
          )}

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`btn-primary flex-1 text-xs sm:text-sm ${
                added ? "!bg-emerald-700" : ""
              }`}
            >
              {added ? (
                <>
                  <Check className="h-4 w-4" />
                  Ditambahkan
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  {isOutOfStock ? "Stok Habis" : "Tambah"}
                </>
              )}
            </button>
            <Link href={`/produk/${product.slug}`} className="btn-secondary px-3.5 text-xs sm:text-sm">
              Detail
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
