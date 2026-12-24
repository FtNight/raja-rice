import Link from "next/link";
import { MapPin, Clock, PackageCheck, ShoppingBag } from "lucide-react";
import { getStoreSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Tentang Kami",
};

export default async function AboutPage() {
  const settings = await getStoreSettings();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="text-xs font-semibold uppercase tracking-widest text-gold-600">
          Profil Usaha
        </span>
        <h1 className="mt-2 font-serif text-4xl font-bold text-forest-800">
          {settings.businessName}
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-base text-stone-600">
          {settings.tagline}
        </p>
      </div>

      <div className="mt-10 overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-soft">
        <img
          src="/images/hero-rice.jpg"
          alt={settings.businessName}
          className="aspect-[21/9] w-full object-cover"
        />
        <div className="p-6 sm:p-10">
          <h2 className="font-serif text-2xl font-bold text-forest-800">
            Mengenal {settings.storeName}
          </h2>
          <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-stone-600">
            {settings.description}
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-stone-200 bg-ivory p-5">
              <PackageCheck className="h-6 w-6 text-forest-700" />
              <h3 className="mt-3 font-semibold text-forest-800">Kemasan Praktis</h3>
              <p className="mt-1 text-sm text-stone-600">
                Tersedia pilihan kemasan 2,5 kg dan 5 kg untuk kebutuhan harian.
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-ivory p-5">
              <Clock className="h-6 w-6 text-gold-600" />
              <h3 className="mt-3 font-semibold text-forest-800">Jam Operasional</h3>
              <p className="mt-1 text-sm text-stone-600">{settings.operationalHours}</p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-ivory p-5">
              <MapPin className="h-6 w-6 text-forest-700" />
              <h3 className="mt-3 font-semibold text-forest-800">Ambil Sendiri</h3>
              <p className="mt-1 text-sm text-stone-600">{settings.pickupAddress}</p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/produk" className="btn-primary">
              <ShoppingBag className="h-4 w-4" />
              Lihat Produk
            </Link>
            <Link href="/kontak" className="btn-secondary">
              Hubungi Kami
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
