import { OrderStatus, PaymentMethod, PaymentStatus, PriceType, StockLogType } from "@prisma/client";

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function formatDateOnly(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/,/g, "-")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function generateInvoiceNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `INV-${y}${m}${d}-${suffix}`;
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function isPlaceholder(value: string | null | undefined): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  return trimmed.length === 0 || trimmed.startsWith("[Belum diatur");
}

export function formatWhatsappLink(whatsapp: string, message?: string): string | null {
  if (isPlaceholder(whatsapp)) return null;
  let digits = whatsapp.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    digits = "62" + digits.slice(1);
  }
  if (!digits || digits.length < 9) return null;
  const base = `https://wa.me/${digits}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string; description: string }
> = {
  MENUNGGU_PEMBAYARAN: {
    label: "Menunggu Pembayaran",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    description: "Silakan lakukan pembayaran dan unggah bukti transfer.",
  },
  MENUNGGU_KONFIRMASI: {
    label: "Menunggu Konfirmasi",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    description: "Pesanan atau bukti transfer sedang diperiksa oleh admin.",
  },
  DIPROSES: {
    label: "Sedang Diproses",
    badgeClass: "bg-forest-50 text-forest-700 border-forest-200",
    description: "Pesanan sedang disiapkan dan dikemas oleh toko.",
  },
  DIKIRIM: {
    label: "Sedang Dikirim",
    badgeClass: "bg-blue-50 text-blue-800 border-blue-200",
    description: "Pesanan dalam perjalanan ke alamat penerima.",
  },
  SIAP_DIAMBIL: {
    label: "Siap Diambil",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    description: "Pesanan sudah siap diambil di lokasi usaha.",
  },
  SELESAI: {
    label: "Selesai",
    badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-300",
    description: "Pesanan telah selesai diterima.",
  },
  DIBATALKAN: {
    label: "Dibatalkan",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
    description: "Pesanan ini telah dibatalkan.",
  },
};

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; badgeClass: string }
> = {
  UNPAID: {
    label: "Belum Dibayar",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  WAITING_VERIFICATION: {
    label: "Menunggu Verifikasi",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  PAID: {
    label: "Lunas",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  REJECTED: {
    label: "Bukti Ditolak",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
  },
  REFUNDED: {
    label: "Dikembalikan",
    badgeClass: "bg-stone-100 text-stone-700 border-stone-300",
  },
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  TRANSFER: "Transfer Bank",
  COD: "Bayar di Tempat (COD)",
};

export const PRICE_TYPE_LABEL: Record<PriceType, string> = {
  RETAIL: "Harga Eceran",
  WHOLESALE: "Harga Grosir",
};

export const STOCK_LOG_TYPE_META: Record<
  StockLogType,
  { label: string; badgeClass: string }
> = {
  MANUAL_IN: {
    label: "Stok Masuk",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  MANUAL_OUT: {
    label: "Pengurangan Manual",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  MANUAL_ADJUST: {
    label: "Penyesuaian Stok",
    badgeClass: "bg-blue-50 text-blue-800 border-blue-200",
  },
  ORDER_OUT: {
    label: "Pesanan Keluar",
    badgeClass: "bg-stone-100 text-stone-700 border-stone-300",
  },
  ORDER_CANCEL_RETURN: {
    label: "Kembali (Batal)",
    badgeClass: "bg-forest-50 text-forest-700 border-forest-200",
  },
};

export function sanitizeRedirectPath(raw: string | null | undefined, fallback = "/"): string {
  if (!raw || typeof raw !== "string") return fallback;
  if (!raw.startsWith("/") || raw.startsWith("//")) return fallback;
  return raw;
}
