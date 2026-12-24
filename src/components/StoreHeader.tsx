"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, ShoppingBag, User, X, ShieldCheck } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useCart } from "./CartProvider";
import { cn } from "@/lib/utils";

interface StoreHeaderProps {
  user: {
    name: string;
    role: "ADMIN" | "CUSTOMER";
  } | null;
}

const navLinks = [
  { href: "/", label: "Beranda" },
  { href: "/produk", label: "Produk" },
  { href: "/tentang", label: "Tentang Kami" },
  { href: "/kontak", label: "Kontak" },
];

export function StoreHeader({ user }: StoreHeaderProps) {
  const pathname = usePathname();
  const { totalItems, isLoaded } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="focus:outline-none">
          <BrandLogo />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-forest-50 text-forest-700"
                    : "text-stone-600 hover:bg-stone-100 hover:text-forest-700"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/keranjang"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-200 bg-white text-forest-700 transition-colors hover:bg-forest-50"
            aria-label="Keranjang Belanja"
          >
            <ShoppingBag className="h-5 w-5" />
            {isLoaded && totalItems > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gold-400 px-1 text-[11px] font-bold text-forest-900 shadow-sm">
                {totalItems > 99 ? "99+" : totalItems}
              </span>
            )}
          </Link>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              {user.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-gold-400/40 bg-gold-50 px-3 py-2 text-xs font-semibold text-forest-800 transition-colors hover:bg-gold-100"
                >
                  <ShieldCheck className="h-4 w-4 text-gold-600" />
                  Dashboard Admin
                </Link>
              )}
              <Link
                href="/akun"
                className="inline-flex items-center gap-2 rounded-lg bg-forest-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-forest-700"
              >
                <User className="h-4 w-4" />
                <span className="max-w-[110px] truncate">{user.name.split(" ")[0]}</span>
              </Link>
            </div>
          ) : (
            <Link
              href="/masuk"
              className="hidden items-center gap-2 rounded-lg bg-forest-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-forest-700 sm:inline-flex"
            >
              <User className="h-4 w-4" />
              Masuk
            </Link>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-100 md:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-stone-200 bg-white md:hidden">
          <div className="space-y-1 px-4 py-3">
            {navLinks.map((link) => {
              const active =
                link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "block rounded-lg px-3.5 py-2.5 text-sm font-medium",
                    active
                      ? "bg-forest-50 text-forest-700"
                      : "text-stone-700 hover:bg-stone-50"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="mt-3 border-t border-stone-100 pt-3 space-y-2">
              {user ? (
                <>
                  {user.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="flex w-full items-center justify-center gap-2 rounded-lg border border-gold-400/50 bg-gold-50 px-4 py-2.5 text-sm font-semibold text-forest-800"
                    >
                      <ShieldCheck className="h-4 w-4 text-gold-600" />
                      Dashboard Admin
                    </Link>
                  )}
                  <Link
                    href="/akun"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary w-full"
                  >
                    <User className="h-4 w-4" />
                    Akun Saya ({user.name.split(" ")[0]})
                  </Link>
                </>
              ) : (
                <Link
                  href="/masuk"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full"
                >
                  <User className="h-4 w-4" />
                  Masuk / Daftar
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
