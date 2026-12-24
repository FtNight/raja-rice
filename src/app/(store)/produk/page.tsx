import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Katalog Produk",
};

export default async function ProductsPage() {
  let products: Awaited<ReturnType<typeof prisma.product.findMany>> = [];
  try {
    products = await prisma.product.findMany({
      where: { isActive: true },
      orderBy: [{ weightGrams: "asc" }, { createdAt: "asc" }],
    });
  } catch {
    products = [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-widest text-gold-600">
          Katalog RAJA RICE
        </span>
        <h1 className="mt-1 font-serif text-3xl font-bold text-forest-800 sm:text-4xl">
          Produk Beras C4 Raja Delanggu
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
          Pilih ukuran kemasan yang sesuai dengan kebutuhan Anda. Harga grosir akan
          diterapkan secara otomatis bila tersedia dan jumlah pembelian memenuhi syarat.
        </p>
      </div>

      {products.length > 0 ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
          <p className="font-medium text-forest-800">Belum ada produk aktif saat ini.</p>
          <p className="mt-1 text-sm text-stone-500">
            Silakan kembali beberapa saat lagi atau hubungi pengelola toko.
          </p>
        </div>
      )}
    </div>
  );
}
