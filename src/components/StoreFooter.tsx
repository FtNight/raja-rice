import Link from "next/link";
import type { StoreSetting } from "@prisma/client";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { isPlaceholder } from "@/lib/utils";

export function StoreFooter({ settings }: { settings: StoreSetting }) {
  const hasInstagram = Boolean(settings.socialInstagram?.trim());
  const hasFacebook = Boolean(settings.socialFacebook?.trim());
  const hasTiktok = Boolean(settings.socialTiktok?.trim());
  const hasSocial = hasInstagram || hasFacebook || hasTiktok;

  return (
    <footer className="border-t border-forest-800 bg-forest-700 text-forest-50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <BrandLogo light />
            <p className="mt-4 text-sm leading-relaxed text-forest-100/85">
              {settings.tagline}
            </p>
            {hasSocial && (
              <div className="mt-4 flex flex-wrap gap-2">
                {hasInstagram && (
                  <a
                    href={settings.socialInstagram}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
                  >
                    Instagram
                  </a>
                )}
                {hasFacebook && (
                  <a
                    href={settings.socialFacebook}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
                  >
                    Facebook
                  </a>
                )}
                {hasTiktok && (
                  <a
                    href={settings.socialTiktok}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
                  >
                    TikTok
                  </a>
                )}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gold-300">
              Navigasi Cepat
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-forest-100/85">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/produk" className="hover:text-white transition-colors">
                  Katalog Produk
                </Link>
              </li>
              <li>
                <Link href="/keranjang" className="hover:text-white transition-colors">
                  Keranjang Belanja
                </Link>
              </li>
              <li>
                <Link href="/tentang" className="hover:text-white transition-colors">
                  Tentang Kami
                </Link>
              </li>
              <li>
                <Link href="/kontak" className="hover:text-white transition-colors">
                  Kontak & Pengambilan
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gold-300">
              Hubungi Kami
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-forest-100/85">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                <span>
                  {isPlaceholder(settings.whatsapp)
                    ? settings.phone
                    : settings.whatsapp}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                <span className="break-all">{settings.email}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                <span>{settings.operationalHours}</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gold-300">
              Lokasi Pengambilan
            </h3>
            <div className="mt-4 flex items-start gap-2.5 text-sm text-forest-100/85">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
              <p className="leading-relaxed">{settings.pickupAddress}</p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-forest-200/80 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {settings.storeName} —{" "}
            {settings.businessName}. Seluruh hak cipta dilindungi.
          </p>
          <p>Melayani pembelian eceran &amp; grosir.</p>
        </div>
      </div>
    </footer>
  );
}
