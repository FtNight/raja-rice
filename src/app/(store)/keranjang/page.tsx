import { prisma } from "@/lib/prisma";
import { CartClient } from "@/components/CartClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Keranjang Belanja",
};

export default async function CartPage() {
  let freshProducts: Awaited<ReturnType<typeof prisma.product.findMany>> = [];
  try {
    freshProducts = await prisma.product.findMany();
  } catch {
    freshProducts = [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-forest-800">
          Keranjang Belanja
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Periksa kembali pesanan Anda. Harga eceran atau grosir dihitung otomatis
          sesuai jumlah setiap ukuran kemasan.
        </p>
      </div>
      <CartClient freshProducts={freshProducts} />
    </div>
  );
}
