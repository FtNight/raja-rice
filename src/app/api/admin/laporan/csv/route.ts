import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getDateRange } from "@/lib/report-utils";

export const dynamic = "force-dynamic";

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const sp = req.nextUrl.searchParams;
  const period = sp.get("period") || "monthly";
  const fromParam = sp.get("from") || undefined;
  const toParam = sp.get("to") || undefined;

  const { start, end, label } = getDateRange(period, fromParam, toParam);

  const orders = await prisma.order.findMany({
    where: {
      status: "SELESAI",
      paymentStatus: "PAID",
      completedAt: {
        gte: start,
        lte: end,
      },
    },
    include: { items: true },
    orderBy: { completedAt: "asc" },
  });

  const headers = [
    "No Invoice",
    "Tanggal Selesai",
    "Nama Penerima",
    "Metode Pengiriman",
    "Metode Pembayaran",
    "Produk",
    "Kemasan",
    "Tipe Harga",
    "Jumlah (Pak)",
    "Harga Satuan (Rp)",
    "Subtotal Item (Rp)",
    "Ongkir Pesanan (Rp)",
    "Total Pesanan (Rp)",
  ];

  const rows: string[] = [headers.map(escapeCsvCell).join(",")];

  for (const order of orders) {
    const completedDate = order.completedAt
      ? new Intl.DateTimeFormat("id-ID", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        }).format(order.completedAt)
      : "-";

    order.items.forEach((item, idx) => {
      rows.push(
        [
          order.invoiceNumber,
          completedDate,
          order.recipientName,
          order.deliveryMethod === "PICKUP" ? "Ambil Sendiri" : "Diantar",
          order.paymentMethod === "TRANSFER" ? "Transfer Bank" : "COD",
          item.productName,
          item.packageLabel,
          item.priceType === "WHOLESALE" ? "Grosir" : "Eceran",
          item.quantity,
          item.unitPrice,
          item.subtotal,
          idx === 0 ? order.shippingCost : 0,
          idx === 0 ? order.totalAmount : 0,
        ]
          .map(escapeCsvCell)
          .join(",")
      );
    });
  }

  // BOM UTF-8 agar terbuka rapi di Microsoft Excel
  const csvContent = "\uFEFF" + rows.join("\r\n");
  const safeFileLabel = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="laporan-penjualan-raja-rice-${safeFileLabel}.csv"`,
    },
  });
}
