import { prisma } from "@/lib/prisma";
import { ProductManagerClient } from "@/components/admin/ProductManagerClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Produk & Harga",
};

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    orderBy: [{ weightGrams: "asc" }, { createdAt: "asc" }],
  });

  return <ProductManagerClient products={products} />;
}
