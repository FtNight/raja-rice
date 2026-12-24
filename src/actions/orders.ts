"use server";

import { revalidatePath } from "next/cache";
import { OrderStatus, PaymentStatus, StockLogType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { assertAdminSession, assertUserSession } from "@/lib/auth";
import { calculateItemPricing } from "@/lib/pricing";
import { checkoutSchema } from "@/lib/validators";
import { generateInvoiceNumber } from "@/lib/utils";
import { uploadImageFile } from "@/lib/storage";
import { getStoreSettings } from "@/lib/settings";

export type OrderActionResult<T = undefined> = {
  success: boolean;
  error?: string;
  fieldErrors?: Record<string, string[]>;
  data?: T;
};

export async function createOrderAction(payload: {
  recipientName: string;
  recipientPhone: string;
  deliveryMethod: "DELIVERY" | "PICKUP";
  shippingAddress: string;
  paymentMethod: "TRANSFER" | "COD";
  customerNote: string;
  items: Array<{ productId: string; quantity: number }>;
}): Promise<OrderActionResult<{ orderId: string; invoiceNumber: string }>> {
  let session;
  try {
    session = await assertUserSession();
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Silakan masuk terlebih dahulu.",
    };
  }

  const parsed = checkoutSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      error: "Mohon lengkapi data pesanan dengan benar.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const {
    recipientName,
    recipientPhone,
    deliveryMethod,
    shippingAddress,
    paymentMethod,
    customerNote,
    items,
  } = parsed.data;

  // Gabungkan item duplikat berdasarkan productId
  const qtyByProduct = new Map<string, number>();
  for (const item of items) {
    qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) ?? 0) + item.quantity);
  }

  const settings = await getStoreSettings();
  const shippingCost = deliveryMethod === "PICKUP" ? 0 : Math.max(0, settings.localShippingFee);

  try {
    const result = await prisma.$transaction(async (tx) => {
      const productIds = Array.from(qtyByProduct.keys());
      const products = await tx.product.findMany({
        where: { id: { in: productIds } },
      });

      if (products.length !== productIds.length) {
        throw new Error("Salah satu produk di keranjang sudah tidak tersedia.");
      }

      const productMap = new Map(products.map((p) => [p.id, p]));

      let subtotal = 0;
      const orderItemsData: Array<{
        productId: string;
        productName: string;
        packageLabel: string;
        weightGrams: number;
        quantity: number;
        unitPrice: number;
        priceType: "RETAIL" | "WHOLESALE";
        subtotal: number;
        stockBefore: number;
        stockAfter: number;
      }> = [];

      for (const [productId, quantity] of qtyByProduct.entries()) {
        const product = productMap.get(productId);
        if (!product || !product.isActive) {
          throw new Error(
            `Produk ${product?.name ?? ""} sedang tidak aktif dan tidak dapat dipesan.`
          );
        }

        // Pengurangan stok atomik bersyarat agar tidak terjadi race condition
        const updated = await tx.product.updateMany({
          where: {
            id: product.id,
            stock: { gte: quantity },
          },
          data: {
            stock: { decrement: quantity },
          },
        });

        if (updated.count === 0) {
          throw new Error(
            `Stok untuk ${product.name} (${product.packageLabel}) tidak mencukupi. Sisa stok saat ini: ${product.stock} pak.`
          );
        }

        const pricing = calculateItemPricing(product, quantity);
        subtotal += pricing.subtotal;

        orderItemsData.push({
          productId: product.id,
          productName: product.name,
          packageLabel: product.packageLabel,
          weightGrams: product.weightGrams,
          quantity,
          unitPrice: pricing.unitPrice,
          priceType: pricing.priceType,
          subtotal: pricing.subtotal,
          stockBefore: product.stock,
          stockAfter: product.stock - quantity,
        });
      }

      // Generate nomor invoice unik
      let invoiceNumber = generateInvoiceNumber();
      for (let i = 0; i < 5; i++) {
        const exists = await tx.order.findUnique({ where: { invoiceNumber } });
        if (!exists) break;
        invoiceNumber = generateInvoiceNumber();
      }

      const initialStatus: OrderStatus =
        paymentMethod === "TRANSFER"
          ? OrderStatus.MENUNGGU_PEMBAYARAN
          : OrderStatus.MENUNGGU_KONFIRMASI;

      const order = await tx.order.create({
        data: {
          invoiceNumber,
          userId: session.userId,
          recipientName,
          recipientPhone,
          deliveryMethod,
          shippingAddress: deliveryMethod === "DELIVERY" ? shippingAddress : null,
          paymentMethod,
          paymentStatus: PaymentStatus.UNPAID,
          status: initialStatus,
          subtotal,
          shippingCost,
          totalAmount: subtotal + shippingCost,
          customerNote: customerNote || null,
          items: {
            create: orderItemsData.map((item) => ({
              productId: item.productId,
              productName: item.productName,
              packageLabel: item.packageLabel,
              weightGrams: item.weightGrams,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              priceType: item.priceType,
              subtotal: item.subtotal,
            })),
          },
        },
      });

      // Catat riwayat pengurangan stok
      await tx.stockLog.createMany({
        data: orderItemsData.map((item) => ({
          productId: item.productId,
          change: -item.quantity,
          stockBefore: item.stockBefore,
          stockAfter: item.stockAfter,
          type: StockLogType.ORDER_OUT,
          reference: invoiceNumber,
          note: `Pesanan baru ${invoiceNumber} (${recipientName})`,
          createdById: session.userId,
        })),
      });

      return order;
    });

    revalidatePath("/produk");
    revalidatePath("/akun");
    revalidatePath("/admin");
    revalidatePath("/admin/pesanan");
    revalidatePath("/admin/stok");

    return {
      success: true,
      data: { orderId: result.id, invoiceNumber: result.invoiceNumber },
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal membuat pesanan. Silakan coba lagi.",
    };
  }
}

export async function uploadPaymentProofAction(
  orderId: string,
  formData: FormData
): Promise<OrderActionResult<{ url: string }>> {
  let session;
  try {
    session = await assertUserSession();
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Silakan masuk terlebih dahulu.",
    };
  }

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    return { success: false, error: "Pesanan tidak ditemukan." };
  }

  if (order.userId !== session.userId && session.role !== "ADMIN") {
    return { success: false, error: "Anda tidak memiliki izin untuk pesanan ini." };
  }

  if (order.paymentMethod !== "TRANSFER") {
    return { success: false, error: "Pesanan ini tidak menggunakan metode transfer bank." };
  }

  if (order.status === "DIBATALKAN" || order.status === "SELESAI") {
    return {
      success: false,
      error: "Bukti transfer tidak dapat diunggah untuk pesanan yang sudah selesai atau dibatalkan.",
    };
  }

  if (order.paymentStatus === "PAID") {
    return { success: false, error: "Pembayaran pesanan ini sudah dikonfirmasi lunas." };
  }

  const file = formData.get("proof") as File | null;
  if (!file) {
    return { success: false, error: "Pilih foto bukti transfer terlebih dahulu." };
  }

  try {
    const uploaded = await uploadImageFile(file, "proofs");

    await prisma.order.update({
      where: { id: orderId },
      data: {
        paymentProofUrl: uploaded.url,
        paymentProofUploadedAt: new Date(),
        paymentStatus: PaymentStatus.WAITING_VERIFICATION,
        status: OrderStatus.MENUNGGU_KONFIRMASI,
        rejectionReason: null,
      },
    });

    revalidatePath(`/akun/pesanan/${orderId}`);
    revalidatePath(`/admin/pesanan/${orderId}`);
    revalidatePath("/admin/pesanan");
    revalidatePath("/admin");

    return { success: true, data: { url: uploaded.url } };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal mengunggah bukti transfer.",
    };
  }
}

export async function adminConfirmPaymentAction(orderId: string): Promise<OrderActionResult> {
  try {
    await assertAdminSession();
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Akses ditolak." };
  }

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    return { success: false, error: "Pesanan tidak ditemukan." };
  }

  if (order.status === "DIBATALKAN") {
    return { success: false, error: "Pesanan yang sudah dibatalkan tidak dapat dikonfirmasi." };
  }

  const nextStatus: OrderStatus =
    order.status === "MENUNGGU_PEMBAYARAN" || order.status === "MENUNGGU_KONFIRMASI"
      ? OrderStatus.DIPROSES
      : order.status;

  await prisma.order.update({
    where: { id: orderId },
    data: {
      paymentStatus: PaymentStatus.PAID,
      paidAt: new Date(),
      rejectionReason: null,
      status: nextStatus,
    },
  });

  revalidatePath(`/admin/pesanan/${orderId}`);
  revalidatePath(`/akun/pesanan/${orderId}`);
  revalidatePath("/admin/pesanan");
  revalidatePath("/admin");
  revalidatePath("/admin/laporan");

  return { success: true };
}

export async function adminRejectPaymentProofAction(
  orderId: string,
  reason: string
): Promise<OrderActionResult> {
  try {
    await assertAdminSession();
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Akses ditolak." };
  }

  const trimmedReason = reason.trim();
  if (trimmedReason.length < 3) {
    return {
      success: false,
      error: "Alasan penolakan bukti transfer wajib diisi minimal 3 karakter.",
    };
  }

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    return { success: false, error: "Pesanan tidak ditemukan." };
  }

  if (order.status === "DIBATALKAN" || order.status === "SELESAI") {
    return { success: false, error: "Status pesanan ini tidak dapat diubah ke bukti ditolak." };
  }

  // Stok TIDAK dikembalikan saat bukti transfer ditolak agar pelanggan dapat unggah ulang
  await prisma.order.update({
    where: { id: orderId },
    data: {
      paymentStatus: PaymentStatus.REJECTED,
      status: OrderStatus.MENUNGGU_PEMBAYARAN,
      rejectionReason: trimmedReason,
    },
  });

  revalidatePath(`/admin/pesanan/${orderId}`);
  revalidatePath(`/akun/pesanan/${orderId}`);
  revalidatePath("/admin/pesanan");
  revalidatePath("/admin");

  return { success: true };
}

export async function adminUpdateOrderStatusAction(
  orderId: string,
  nextStatus: OrderStatus
): Promise<OrderActionResult> {
  try {
    await assertAdminSession();
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Akses ditolak." };
  }

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    return { success: false, error: "Pesanan tidak ditemukan." };
  }

  if (order.status === "DIBATALKAN") {
    return { success: false, error: "Pesanan yang dibatalkan tidak dapat diubah statusnya." };
  }

  if (nextStatus === "DIBATALKAN") {
    return {
      success: false,
      error: "Gunakan tombol Batalkan Pesanan dengan alasan yang jelas.",
    };
  }

  if (nextStatus === "SELESAI" && order.paymentStatus !== "PAID") {
    return {
      success: false,
      error:
        order.paymentMethod === "COD"
          ? "Konfirmasi pembayaran COD lunas terlebih dahulu sebelum menyelesaikan pesanan."
          : "Konfirmasi pembayaran lunas terlebih dahulu sebelum menyelesaikan pesanan.",
    };
  }

  await prisma.order.update({
    where: { id: orderId },
    data: {
      status: nextStatus,
      completedAt: nextStatus === "SELESAI" ? new Date() : order.completedAt,
    },
  });

  revalidatePath(`/admin/pesanan/${orderId}`);
  revalidatePath(`/akun/pesanan/${orderId}`);
  revalidatePath("/admin/pesanan");
  revalidatePath("/admin");
  revalidatePath("/admin/laporan");

  return { success: true };
}

export async function adminCancelOrderAction(
  orderId: string,
  reason: string
): Promise<OrderActionResult> {
  let session;
  try {
    session = await assertAdminSession();
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Akses ditolak." };
  }

  const trimmedReason = reason.trim();
  if (trimmedReason.length < 3) {
    return { success: false, error: "Alasan pembatalan wajib diisi minimal 3 karakter." };
  }

  try {
    await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: { items: true },
      });

      if (!order) {
        throw new Error("Pesanan tidak ditemukan.");
      }

      if (order.status === "DIBATALKAN") {
        throw new Error("Pesanan ini sudah pernah dibatalkan.");
      }

      if (order.status === "SELESAI") {
        throw new Error("Pesanan yang sudah selesai tidak dapat dibatalkan.");
      }

      // Kunci atomik agar pengembalian stok tidak pernah terjadi dua kali
      const lockResult = await tx.order.updateMany({
        where: {
          id: orderId,
          stockReturned: false,
        },
        data: {
          status: OrderStatus.DIBATALKAN,
          cancelReason: trimmedReason,
          cancelledAt: new Date(),
          stockReturned: true,
        },
      });

      if (lockResult.count === 1) {
        for (const item of order.items) {
          const prod = await tx.product.findUnique({ where: { id: item.productId } });
          if (!prod) continue;

          const updatedProd = await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });

          await tx.stockLog.create({
            data: {
              productId: item.productId,
              change: item.quantity,
              stockBefore: updatedProd.stock - item.quantity,
              stockAfter: updatedProd.stock,
              type: StockLogType.ORDER_CANCEL_RETURN,
              reference: order.invoiceNumber,
              note: `Pengembalian stok pembatalan ${order.invoiceNumber}: ${trimmedReason}`,
              createdById: session.userId,
            },
          });
        }
      } else {
        await tx.order.update({
          where: { id: orderId },
          data: {
            status: OrderStatus.DIBATALKAN,
            cancelReason: trimmedReason,
            cancelledAt: new Date(),
          },
        });
      }
    });

    revalidatePath(`/admin/pesanan/${orderId}`);
    revalidatePath(`/akun/pesanan/${orderId}`);
    revalidatePath("/admin/pesanan");
    revalidatePath("/admin/stok");
    revalidatePath("/admin");
    revalidatePath("/produk");

    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal membatalkan pesanan.",
    };
  }
}
