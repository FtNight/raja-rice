import { prisma } from "@/lib/prisma";
import { StockManagerClient } from "@/components/admin/StockManagerClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Stok & Riwayat",
};

export default async function AdminStockPage() {
  const [products, logs] = await Promise.all([
    prisma.product.findMany({
      orderBy: [{ weightGrams: "asc" }, { createdAt: "asc" }],
    }),
    prisma.stockLog.findMany({
      include: {
        product: { select: { name: true, packageLabel: true } },
        createdBy: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
  ]);

  return (
    <StockManagerClient
      products={products.map((p) => ({
        id: p.id,
        name: p.name,
        packageLabel: p.packageLabel,
        stock: p.stock,
        lowStockThreshold: p.lowStockThreshold,
      }))}
      logs={logs.map((l) => ({
        id: l.id,
        productName: l.product.name,
        packageLabel: l.product.packageLabel,
        change: l.change,
        stockBefore: l.stockBefore,
        stockAfter: l.stockAfter,
        type: l.type,
        reference: l.reference,
        note: l.note,
        createdByName: l.createdBy?.name ?? null,
        createdAt: l.createdAt.toISOString(),
      }))}
    />
  );
}
