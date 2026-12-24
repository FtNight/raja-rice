"use server";

import { revalidatePath } from "next/cache";
import { StockLogType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { assertAdminSession } from "@/lib/auth";
import {
  productSchema,
  stockAdjustSchema,
  stockThresholdSchema,
  storeSettingSchema,
} from "@/lib/validators";
import { slugify } from "@/lib/utils";
import { uploadImageFile } from "@/lib/storage";

export type AdminActionResult<T = undefined> = {
  success: boolean;
  error?: string;
  fieldErrors?: Record<string, string[]>;
  data?: T;
};

export async function saveProductAction(
  formData: FormData,
  productId?: string
): Promise<AdminActionResult<{ id: string }>> {
  let session;
  try {
    session = await assertAdminSession();
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Akses ditolak." };
  }

  let imageUrl = String(formData.get("imageUrl") ?? "").trim();
  const imageFile = formData.get("imageFile") as File | null;

  if (imageFile && imageFile.size > 0) {
    try {
      const uploaded = await uploadImageFile(imageFile, "products");
      imageUrl = uploaded.url;
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Gagal mengunggah foto produk.",
      };
    }
  }

  const raw = {
    name: String(formData.get("name") ?? ""),
    packageLabel: String(formData.get("packageLabel") ?? ""),
    weightGrams: formData.get("weightGrams"),
    description: String(formData.get("description") ?? ""),
    imageUrl,
    retailPrice: formData.get("retailPrice"),
    isActive: formData.get("isActive") === "true" || formData.get("isActive") === "on",
    wholesaleActive:
      formData.get("wholesaleActive") === "true" || formData.get("wholesaleActive") === "on",
    wholesalePrice: formData.get("wholesalePrice"),
    wholesaleMinQty: formData.get("wholesaleMinQty"),
    initialStock: productId ? undefined : formData.get("initialStock"),
    lowStockThreshold: formData.get("lowStockThreshold") ?? 5,
  };

  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      error: "Mohon periksa kembali isian formulir produk.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;

  try {
    if (productId) {
      const updated = await prisma.product.update({
        where: { id: productId },
        data: {
          name: data.name,
          packageLabel: data.packageLabel,
          weightGrams: data.weightGrams,
          description: data.description,
          imageUrl: data.imageUrl || null,
          retailPrice: data.retailPrice,
          isActive: data.isActive,
          wholesaleActive: data.wholesaleActive,
          wholesalePrice: data.wholesalePrice,
          wholesaleMinQty: data.wholesaleMinQty,
          lowStockThreshold: data.lowStockThreshold,
        },
      });

      revalidatePath("/");
      revalidatePath("/produk");
      revalidatePath(`/produk/${updated.slug}`);
      revalidatePath("/admin/produk");
      revalidatePath("/admin/stok");
      revalidatePath("/admin");
      return { success: true, data: { id: updated.id } };
    } else {
      const baseSlug = slugify(`${data.name} ${data.packageLabel}`);
      let slug = baseSlug;
      let counter = 1;
      while (await prisma.product.findUnique({ where: { slug } })) {
        counter++;
        slug = `${baseSlug}-${counter}`;
      }

      const initialStock = data.initialStock ?? 0;

      const created = await prisma.$transaction(async (tx) => {
        const prod = await tx.product.create({
          data: {
            name: data.name,
            slug,
            packageLabel: data.packageLabel,
            weightGrams: data.weightGrams,
            description: data.description,
            imageUrl: data.imageUrl || null,
            retailPrice: data.retailPrice,
            isActive: data.isActive,
            wholesaleActive: data.wholesaleActive,
            wholesalePrice: data.wholesalePrice,
            wholesaleMinQty: data.wholesaleMinQty,
            stock: initialStock,
            lowStockThreshold: data.lowStockThreshold,
          },
        });

        if (initialStock > 0) {
          await tx.stockLog.create({
            data: {
              productId: prod.id,
              change: initialStock,
              stockBefore: 0,
              stockAfter: initialStock,
              type: StockLogType.MANUAL_IN,
              reference: "PRODUK-BARU",
              note: "Stok awal saat penambahan produk baru",
              createdById: session.userId,
            },
          });
        }

        return prod;
      });

      revalidatePath("/");
      revalidatePath("/produk");
      revalidatePath("/admin/produk");
      revalidatePath("/admin/stok");
      revalidatePath("/admin");
      return { success: true, data: { id: created.id } };
    }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal menyimpan produk.",
    };
  }
}

export async function toggleProductActiveAction(
  productId: string,
  isActive: boolean
): Promise<AdminActionResult> {
  try {
    await assertAdminSession();
    const updated = await prisma.product.update({
      where: { id: productId },
      data: { isActive },
    });
    revalidatePath("/");
    revalidatePath("/produk");
    revalidatePath(`/produk/${updated.slug}`);
    revalidatePath("/admin/produk");
    revalidatePath("/admin");
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal mengubah status produk.",
    };
  }
}

export async function adjustStockAction(formData: FormData): Promise<AdminActionResult> {
  let session;
  try {
    session = await assertAdminSession();
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Akses ditolak." };
  }

  const parsed = stockAdjustSchema.safeParse({
    productId: String(formData.get("productId") ?? ""),
    action: String(formData.get("action") ?? "IN"),
    quantity: formData.get("quantity"),
    note: String(formData.get("note") ?? ""),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Mohon isi jumlah dan catatan penyesuaian stok dengan benar.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { productId, action, quantity, note } = parsed.data;

  try {
    await prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({ where: { id: productId } });
      if (!product) {
        throw new Error("Produk tidak ditemukan.");
      }

      const before = product.stock;
      let after = before;
      let change = 0;
      let type: StockLogType = StockLogType.MANUAL_IN;

      if (action === "IN") {
        if (quantity <= 0) throw new Error("Jumlah stok masuk minimal 1 pak.");
        after = before + quantity;
        change = quantity;
        type = StockLogType.MANUAL_IN;
      } else if (action === "OUT") {
        if (quantity <= 0) throw new Error("Jumlah pengurangan stok minimal 1 pak.");
        if (before - quantity < 0) {
          throw new Error(`Stok tidak mencukupi untuk dikurangi. Stok saat ini: ${before} pak.`);
        }
        after = before - quantity;
        change = -quantity;
        type = StockLogType.MANUAL_OUT;
      } else {
        // ADJUST (set langsung)
        after = quantity;
        change = after - before;
        type = StockLogType.MANUAL_ADJUST;
      }

      await tx.product.update({
        where: { id: productId },
        data: { stock: after },
      });

      await tx.stockLog.create({
        data: {
          productId,
          change,
          stockBefore: before,
          stockAfter: after,
          type,
          reference: "MANUAL-ADMIN",
          note,
          createdById: session.userId,
        },
      });
    });

    revalidatePath("/");
    revalidatePath("/produk");
    revalidatePath("/admin/stok");
    revalidatePath("/admin/produk");
    revalidatePath("/admin");
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal memperbarui stok.",
    };
  }
}

export async function updateLowStockThresholdAction(
  productId: string,
  lowStockThreshold: number
): Promise<AdminActionResult> {
  try {
    await assertAdminSession();
    const parsed = stockThresholdSchema.safeParse({ productId, lowStockThreshold });
    if (!parsed.success) {
      return { success: false, error: "Batas minimum stok tidak valid." };
    }

    await prisma.product.update({
      where: { id: parsed.data.productId },
      data: { lowStockThreshold: parsed.data.lowStockThreshold },
    });

    revalidatePath("/admin/stok");
    revalidatePath("/admin");
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal menyimpan batas minimum stok.",
    };
  }
}

export async function updateStoreSettingsAction(
  formData: FormData
): Promise<AdminActionResult> {
  try {
    await assertAdminSession();
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Akses ditolak." };
  }

  const raw = {
    storeName: String(formData.get("storeName") ?? ""),
    businessName: String(formData.get("businessName") ?? ""),
    tagline: String(formData.get("tagline") ?? ""),
    description: String(formData.get("description") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    whatsapp: String(formData.get("whatsapp") ?? ""),
    email: String(formData.get("email") ?? ""),
    operationalHours: String(formData.get("operationalHours") ?? ""),
    socialInstagram: String(formData.get("socialInstagram") ?? ""),
    socialFacebook: String(formData.get("socialFacebook") ?? ""),
    socialTiktok: String(formData.get("socialTiktok") ?? ""),
    bankName: String(formData.get("bankName") ?? ""),
    bankAccountNumber: String(formData.get("bankAccountNumber") ?? ""),
    bankAccountHolder: String(formData.get("bankAccountHolder") ?? ""),
    pickupAddress: String(formData.get("pickupAddress") ?? ""),
    pickupInstructions: String(formData.get("pickupInstructions") ?? ""),
    localShippingFee: formData.get("localShippingFee") ?? 0,
    shippingNote: String(formData.get("shippingNote") ?? ""),
  };

  const parsed = storeSettingSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      error: "Mohon lengkapi semua kolom pengaturan toko dengan benar.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await prisma.storeSetting.upsert({
      where: { id: "default" },
      update: parsed.data,
      create: { id: "default", ...parsed.data },
    });

    revalidatePath("/");
    revalidatePath("/tentang");
    revalidatePath("/kontak");
    revalidatePath("/checkout");
    revalidatePath("/admin/pengaturan");
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal menyimpan pengaturan toko.",
    };
  }
}
