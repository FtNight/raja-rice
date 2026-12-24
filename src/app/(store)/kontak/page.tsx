import { Clock, Mail, MapPin, MessageCircle, Phone, Building2 } from "lucide-react";
import { getStoreSettings } from "@/lib/settings";
import { formatWhatsappLink, isPlaceholder } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Kontak & Lokasi",
};

export default async function ContactPage() {
  const settings = await getStoreSettings();
  const waLink = formatWhatsappLink(
    settings.whatsapp,
    `Halo ${settings.storeName}, saya ingin bertanya mengenai pemesanan beras C4 Raja Delanggu.`
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="text-xs font-semibold uppercase tracking-widest text-gold-600">
          Hubungi Kami
        </span>
        <h1 className="mt-2 font-serif text-4xl font-bold text-forest-800">
          Kontak &amp; Lokasi Pengambilan
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-stone-600 sm:text-base">
          Silakan hubungi kami untuk pertanyaan stok, pemesanan grosir, maupun
          pengaturan waktu pengambilan pesanan.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="card p-6 sm:p-8 space-y-5">
          <h2 className="font-serif text-2xl font-bold text-forest-800">
            Informasi Kontak
          </h2>
          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  Telepon
                </p>
                <p className="mt-0.5 font-medium text-forest-800">{settings.phone}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  WhatsApp
                </p>
                <p className="mt-0.5 font-medium text-forest-800">{settings.whatsapp}</p>
                {waLink && (
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Chat via WhatsApp
                  </a>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-50 text-gold-600">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  Email
                </p>
                <p className="mt-0.5 break-all font-medium text-forest-800">
                  {settings.email}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  Jam Operasional
                </p>
                <p className="mt-0.5 font-medium text-forest-800">
                  {settings.operationalHours}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6 sm:p-8">
            <div className="flex items-center gap-2.5">
              <MapPin className="h-5 w-5 text-forest-700" />
              <h2 className="font-serif text-xl font-bold text-forest-800">
                Lokasi Ambil Sendiri
              </h2>
            </div>
            <p className="mt-3 text-sm font-medium text-stone-800">
              {settings.pickupAddress}
            </p>
            <p className="mt-3 rounded-xl border border-stone-200 bg-ivory p-3.5 text-xs leading-relaxed text-stone-600">
              <strong className="text-forest-800">Instruksi Pengambilan:</strong>{" "}
              {settings.pickupInstructions}
            </p>
          </div>

          <div className="card p-6 sm:p-8">
            <div className="flex items-center gap-2.5">
              <Building2 className="h-5 w-5 text-gold-600" />
              <h2 className="font-serif text-xl font-bold text-forest-800">
                Informasi Rekening Resmi
              </h2>
            </div>
            {isPlaceholder(settings.bankAccountNumber) ? (
              <p className="mt-3 text-sm text-stone-500">
                Informasi rekening bank sedang disiapkan oleh pengelola toko.
              </p>
            ) : (
              <dl className="mt-3 space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-stone-500">Nama Bank</dt>
                  <dd className="font-semibold text-forest-800">{settings.bankName}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone-500">Nomor Rekening</dt>
                  <dd className="font-bold text-forest-800">
                    {settings.bankAccountNumber}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone-500">Atas Nama</dt>
                  <dd className="font-semibold text-forest-800">
                    {settings.bankAccountHolder}
                  </dd>
                </div>
              </dl>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
