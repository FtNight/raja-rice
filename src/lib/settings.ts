import { prisma } from "./prisma";
import type { StoreSetting } from "@prisma/client";

export const DEFAULT_STORE_SETTING: StoreSetting = {
  id: "default",
  storeName: "RAJA RICE",
  businessName: "C4 Raja Delanggu",
  tagline: "Beras Pilihan C4 Raja Delanggu untuk Kebutuhan Harian dan Usaha Anda",
  description:
    "RAJA RICE melayani pemesanan beras C4 Raja Delanggu dalam kemasan 2,5 kg dan 5 kg untuk kebutuhan rumah tangga maupun grosir.",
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
  pickupInstructions: "[Belum diatur oleh Admin]",
  localShippingFee: 0,
  shippingNote: "[Belum diatur oleh Admin]",
  updatedAt: new Date(),
};

export async function getStoreSettings(): Promise<StoreSetting> {
  try {
    const setting = await prisma.storeSetting.findUnique({
      where: { id: "default" },
    });
    return setting ?? DEFAULT_STORE_SETTING;
  } catch {
    return DEFAULT_STORE_SETTING;
  }
}
