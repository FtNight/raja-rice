import Link from "next/link";
import {
  ArrowRight,
  PackageCheck,
  Scale,
  ShoppingBag,
  Sparkles,
  Store,
  AlertCircle,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/settings";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ akses?: string }>;
}) {
  const params = await searchParams;
  const settings = await getStoreSettings();

  let products: Awaited<ReturnType<typeof prisma.product.findMany>> = [];
  try {
    products = await prisma.product.findMany({
      where: { isActive: true },
      orderBy: [{ weightGrams: "asc" }, { createdAt: "asc" }],
      take: 4,
    });
  } catch {
    products = [];
  }

  return (
    <div>
      {params.akses === "ditolak" && (
        <div className="border-b border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-red-700">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>Halaman Dashboard Admin hanya dapat diakses oleh akun pengelola toko.</span>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-stone-200/80 bg-ivory-50">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 md:py-20 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-300/60 bg-gold-50 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-forest-800">
              <Sparkles className="h-3.5 w-3.5 text-gold-600" />
              {settings.businessName}
            </span>
            <h1 className="mt-5 font-serif text-4xl font-bold leading-tight tracking-tight text-forest-800 sm:text-5xl">
              Beras Istimewa C4 Raja Delanggu, Langsung ke Meja Makan Anda
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
              {settings.tagline}. Tersedia dalam kemasan praktis 2,5 kg dan 5 kg
              untuk kebutuhan harian keluarga maupun pembelian grosir usaha Anda.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/produk" className="btn-primary px-6 py-3 text-sm sm:text-base">
                <ShoppingBag className="h-4 w-4" />
                Belanja Sekarang
              </Link>
              <Link href="/tentang" className="btn-secondary px-6 py-3 text-sm sm:text-base">
                Tentang Usaha Kami
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-stone-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-forest-600" />
                Kemasan 2,5 kg &amp; 5 kg
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-gold-400" />
                Eceran &amp; Grosir
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-600" />
                Transfer Bank &amp; COD
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-stone-200/80 bg-ivory-200 shadow-card">
              <img
                src="/images/hero-rice.jpg"
                alt="Beras Istimewa C4 Raja Delanggu"
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-2xl border border-white/60 bg-white/92 px-4 py-3 backdrop-blur-sm sm:left-6 sm:right-auto sm:min-w-[260px]">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-600">
                    Pilihan Utama
                  </p>
                  <p className="font-serif text-base font-bold text-forest-800">
                    Beras C4 Raja Delanggu
                  </p>
                </div>
                <div className="ml-4 h-9 w-9 shrink-0 rounded-xl bg-forest-700 flex items-center justify-center text-gold-300">
                  <PackageCheck className="h-5 w-5" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Keunggulan Ringkas */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="card p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
              <PackageCheck className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-serif text-lg font-bold text-forest-800">
              Beras Pilihan C4 Raja Delanggu
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Disediakan langsung oleh usaha {settings.businessName} dengan
              perhatian penuh pada kebersihan dan kerapian setiap kemasan.
            </p>
          </div>
          <div className="card p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-50 text-gold-600">
              <Scale className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-serif text-lg font-bold text-forest-800">
              Kemasan Praktis 2,5 kg &amp; 5 kg
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Pilih ukuran yang sesuai dengan kebutuhan dapur Anda, mulai dari
              kemasan ringkas 2,5 kg hingga kemasan keluarga 5 kg.
            </p>
          </div>
          <div className="card p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
              <Store className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-serif text-lg font-bold text-forest-800">
              Melayani Eceran &amp; Grosir
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Pemesanan mudah untuk pembelian satuan maupun dalam jumlah banyak.
              Tersedia pilihan antar ke alamat atau ambil sendiri di lokasi usaha.
            </p>
          </div>
        </div>
      </section>

      {/* Produk Unggulan */}
      <section className="border-y border-stone-200/80 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-gold-600">
                Katalog Pilihan
              </span>
              <h2 className="mt-1 font-serif text-3xl font-bold text-forest-800">
                Produk Unggulan Kami
              </h2>
              <p className="mt-2 text-sm text-stone-600">
                Harga jelas dan transparan. Stok diperbarui langsung sesuai ketersediaan gudang.
              </p>
            </div>
            <Link
              href="/produk"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:text-forest-800"
            >
              Lihat Semua Produk
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {products.length > 0 ? (
            <div className="mx-auto mt-10 grid max-w-5xl gap-6 sm:grid-cols-2">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-2xl border border-dashed border-stone-300 bg-ivory p-10 text-center">
              <p className="text-sm text-stone-600">
                Produk belum tersedia atau database belum terhubung. Pastikan variabel{" "}
                <code className="rounded bg-stone-200 px-1.5 py-0.5 text-xs">
                  DATABASE_URL
                </code>{" "}
                sudah diatur dan data awal (seed) sudah dijalankan.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Tentang Usaha */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-stone-200 bg-ivory-200">
              <img
                src="/images/product-5kg.jpg"
                alt="Kemasan Beras C4 Raja Delanggu"
                className="aspect-square w-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-7">
            <span className="text-xs font-semibold uppercase tracking-widest text-gold-600">
              Tentang Usaha
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-forest-800">
              {settings.businessName}
            </h2>
            <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-stone-600">
              {settings.description}
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-stone-200 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  Jam Operasional
                </p>
                <p className="mt-1 text-sm font-medium text-forest-800">
                  {settings.operationalHours}
                </p>
              </div>
              <div className="rounded-xl border border-stone-200 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  Lokasi Pengambilan
                </p>
                <p className="mt-1 text-sm font-medium text-forest-800">
                  {settings.pickupAddress}
                </p>
              </div>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/tentang" className="btn-secondary">
                Selengkapnya
              </Link>
              <Link href="/kontak" className="btn-primary">
                Hubungi Kami
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-forest-700 px-6 py-12 text-center text-white sm:px-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
            Pesan Sekarang
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
            Siap Memesan Beras C4 Raja Delanggu?
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-forest-100/90 sm:text-base">
            Pesan langsung secara online tanpa ribet. Pilih pengiriman ke alamat
            atau ambil sendiri di lokasi usaha dengan metode pembayaran Transfer Bank
            atau COD.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/produk" className="btn-gold px-7 py-3 text-sm sm:text-base">
              Mulai Belanja
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/kontak"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20 sm:text-base"
            >
              Lihat Kontak &amp; Alamat
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
