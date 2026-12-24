import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid."),
  password: z.string().min(1, "Password wajib diisi."),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(80, "Nama terlalu panjang."),
  email: z.string().trim().email("Format email tidak valid.").max(120),
  phone: z
    .string()
    .trim()
    .min(8, "Nomor HP / WhatsApp minimal 8 digit.")
    .max(20, "Nomor HP terlalu panjang."),
  password: z.string().min(6, "Password minimal 6 karakter.").max(100),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(80),
  phone: z.string().trim().min(8, "Nomor HP minimal 8 digit.").max(20),
  address: z.string().trim().max(500).optional().default(""),
});

export const productSchema = z
  .object({
    name: z.string().trim().min(3, "Nama produk minimal 3 karakter.").max(120),
    packageLabel: z.string().trim().min(1, "Ukuran kemasan wajib diisi.").max(40),
    weightGrams: z.coerce.number().int().min(100, "Berat minimal 100 gram.").max(100000),
    description: z.string().trim().min(10, "Deskripsi minimal 10 karakter.").max(2000),
    imageUrl: z.string().trim().max(500).optional().default(""),
    retailPrice: z.coerce.number().int().min(1000, "Harga eceran minimal Rp1.000."),
    isActive: z.boolean().default(true),
    wholesaleActive: z.boolean().default(false),
    wholesalePrice: z.preprocess(
      (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
      z.number().int().min(1000, "Harga grosir minimal Rp1.000.").nullable()
    ),
    wholesaleMinQty: z.preprocess(
      (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
      z.number().int().min(2, "Minimal pembelian grosir paling sedikit 2 pak.").nullable()
    ),
    initialStock: z.coerce.number().int().min(0, "Stok tidak boleh negatif.").optional(),
    lowStockThreshold: z.coerce.number().int().min(0, "Batas minimum tidak boleh negatif.").default(5),
  })
  .superRefine((data, ctx) => {
    if (data.wholesaleActive) {
      if (!data.wholesalePrice || data.wholesalePrice <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Harga grosir wajib diisi saat harga grosir diaktifkan.",
          path: ["wholesalePrice"],
        });
      }
      if (!data.wholesaleMinQty || data.wholesaleMinQty < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Minimal jumlah beli grosir wajib minimal 2 pak.",
          path: ["wholesaleMinQty"],
        });
      }
      if (data.wholesalePrice && data.wholesalePrice >= data.retailPrice) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Harga grosir sebaiknya lebih rendah dari harga eceran.",
          path: ["wholesalePrice"],
        });
      }
    }
  });

export const stockAdjustSchema = z.object({
  productId: z.string().min(1, "Produk wajib dipilih."),
  action: z.enum(["IN", "OUT", "ADJUST"]),
  quantity: z.coerce.number().int().min(0, "Jumlah tidak boleh negatif."),
  note: z.string().trim().min(2, "Alasan atau catatan wajib diisi.").max(300),
});

export const stockThresholdSchema = z.object({
  productId: z.string().min(1),
  lowStockThreshold: z.coerce.number().int().min(0, "Batas minimum tidak boleh negatif."),
});

export const checkoutSchema = z
  .object({
    recipientName: z.string().trim().min(2, "Nama penerima wajib diisi.").max(100),
    recipientPhone: z.string().trim().min(8, "Nomor HP / WhatsApp wajib diisi.").max(20),
    deliveryMethod: z.enum(["DELIVERY", "PICKUP"]),
    shippingAddress: z.string().trim().max(500).optional().default(""),
    paymentMethod: z.enum(["TRANSFER", "COD"]),
    customerNote: z.string().trim().max(500).optional().default(""),
    items: z
      .array(
        z.object({
          productId: z.string().min(1),
          quantity: z.coerce.number().int().min(1).max(1000),
        })
      )
      .min(1, "Keranjang belanja kosong."),
  })
  .superRefine((data, ctx) => {
    if (data.deliveryMethod === "DELIVERY" && data.shippingAddress.trim().length < 10) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Alamat lengkap wajib diisi untuk pengiriman.",
        path: ["shippingAddress"],
      });
    }
  });

export const storeSettingSchema = z.object({
  storeName: z.string().trim().min(2, "Nama aplikasi/toko wajib diisi.").max(80),
  businessName: z.string().trim().min(2, "Nama usaha wajib diisi.").max(100),
  tagline: z.string().trim().min(3, "Tagline wajib diisi.").max(180),
  description: z.string().trim().min(10, "Deskripsi usaha minimal 10 karakter.").max(2000),
  phone: z.string().trim().min(1, "Nomor telepon wajib diisi.").max(80),
  whatsapp: z.string().trim().min(1, "Nomor WhatsApp wajib diisi.").max(80),
  email: z.string().trim().min(1, "Email wajib diisi.").max(120),
  operationalHours: z.string().trim().min(1, "Jam operasional wajib diisi.").max(160),
  socialInstagram: z.string().trim().max(200).optional().default(""),
  socialFacebook: z.string().trim().max(200).optional().default(""),
  socialTiktok: z.string().trim().max(200).optional().default(""),
  bankName: z.string().trim().min(1, "Nama bank wajib diisi.").max(80),
  bankAccountNumber: z.string().trim().min(1, "Nomor rekening wajib diisi.").max(80),
  bankAccountHolder: z.string().trim().min(1, "Nama pemilik rekening wajib diisi.").max(120),
  pickupAddress: z.string().trim().min(1, "Alamat pengambilan wajib diisi.").max(500),
  pickupInstructions: z.string().trim().min(1, "Instruksi pengambilan wajib diisi.").max(1000),
  localShippingFee: z.coerce.number().int().min(0, "Ongkos kirim tidak boleh negatif."),
  shippingNote: z.string().trim().max(500).optional().default(""),
});
