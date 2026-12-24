import { PrismaClient, UserRole, StockLogType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Mulai mengisi data awal (seed) RAJA RICE...");

  // 1. Pengaturan Toko awal (tanpa mengarang data asli)
  await prisma.storeSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      storeName: "RAJA RICE",
      businessName: "C4 Raja Delanggu",
      tagline: "Beras Pilihan C4 Raja Delanggu untuk Kebutuhan Harian dan Usaha Anda",
      description:
        "RAJA RICE adalah toko resmi pemesanan online untuk usaha beras C4 Raja Delanggu. Kami menyediakan beras pilihan dalam kemasan praktis 2,5 kg dan 5 kg untuk kebutuhan rumah tangga (eceran) maupun pembelian dalam jumlah besar (grosir). [Profil lengkap usaha dapat diperbarui melalui Dashboard Admin > Pengaturan Toko.]",
      phone: "[Belum diatur oleh Admin]",
      whatsapp: "[Belum diatur oleh Admin]",
      email: "[Belum diatur oleh Admin]",
      operationalHours: "[Belum diatur oleh Admin]",
      socialInstagram: "",
      socialFacebook: "",
      socialTiktok: "",
      bankName: "[Belum diatur oleh Admin]",
      bankAccountNumber: "[Belum diatur oleh Admin]",
      bankAccountHolder: "[Belum diatur oleh Admin]",
      pickupAddress: "[Belum diatur oleh Admin]",
      pickupInstructions:
        "[Belum diatur oleh Admin — silakan hubungi pengelola toko sebelum datang mengambil pesanan.]",
      localShippingFee: 0,
      shippingNote:
        "[Belum diatur oleh Admin — ongkos kirim lokal dapat disesuaikan dari Pengaturan Toko.]",
    },
  });

  // 2. Akun Admin awal (demo / awal)
  const adminEmail = "admin@gmail.com";
  const adminPasswordHash = await bcrypt.hash("admin", 10);
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Admin RAJA RICE",
      email: adminEmail,
      passwordHash: adminPasswordHash,
      phone: "[Belum diatur oleh Admin]",
      address: "[Belum diatur oleh Admin]",
      role: UserRole.ADMIN,
    },
  });

  // 3. Akun Pelanggan contoh (demo)
  const customerEmail = "pelanggan@rajarice.id";
  const customerPasswordHash = await bcrypt.hash("Pelanggan2025!", 10);
  await prisma.user.upsert({
    where: { email: customerEmail },
    update: {},
    create: {
      name: "Budi Santoso",
      email: customerEmail,
      passwordHash: customerPasswordHash,
      phone: "080000000000",
      address: "[Contoh Alamat Pelanggan — silakan ubah di menu Akun]",
      role: UserRole.CUSTOMER,
    },
  });

  // 4. Produk awal C4 Raja Delanggu (grosir NONAKTIF saat awal)
  const initialProducts = [
    {
      name: "Beras Istimewa C4 Raja Delanggu",
      slug: "beras-c4-raja-delanggu-2-5-kg",
      description:
        "Beras Istimewa C4 Raja Delanggu dalam kemasan praktis 2,5 kg. Cocok untuk kebutuhan keluarga sehari-hari, mudah disimpan, dan menjaga kesegaran bulir beras lebih lama.",
      packageLabel: "2,5 kg",
      weightGrams: 2500,
      imageUrl: "/images/product-2-5kg.jpg",
      retailPrice: 35000,
      isActive: true,
      wholesaleActive: false,
      wholesalePrice: null,
      wholesaleMinQty: null,
      stock: 30,
      lowStockThreshold: 5,
    },
    {
      name: "Beras Istimewa C4 Raja Delanggu",
      slug: "beras-c4-raja-delanggu-5-kg",
      description:
        "Beras Istimewa C4 Raja Delanggu dalam kemasan 5 kg yang ideal untuk keluarga maupun kebutuhan dapur rutin. Dikemas rapi agar bersih, praktis, dan siap langsung digunakan.",
      packageLabel: "5 kg",
      weightGrams: 5000,
      imageUrl: "/images/product-5kg.jpg",
      retailPrice: 70000,
      isActive: true,
      wholesaleActive: false,
      wholesalePrice: null,
      wholesaleMinQty: null,
      stock: 25,
      lowStockThreshold: 5,
    },
  ];

  for (const prod of initialProducts) {
    const existing = await prisma.product.findUnique({
      where: { slug: prod.slug },
    });

    if (!existing) {
      const created = await prisma.product.create({
        data: prod,
      });

      await prisma.stockLog.create({
        data: {
          productId: created.id,
          change: prod.stock,
          stockBefore: 0,
          stockAfter: prod.stock,
          type: StockLogType.MANUAL_IN,
          reference: "SEED-AWAL",
          note: `Stok awal produk kemasan ${prod.packageLabel}`,
          createdById: admin.id,
        },
      });
    }
  }

  console.log("Seed RAJA RICE selesai!");
  console.log("Akun Admin    :", adminEmail, "/ admin");
  console.log("Akun Pelanggan:", customerEmail, "/ Pelanggan2025!");
}

main()
  .catch((e) => {
    console.error("Gagal menjalankan seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
