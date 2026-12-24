"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BarChart3,
  Boxes,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { logoutAction } from "@/actions/auth";
import { cn } from "@/lib/utils";

const menuItems = [
  { href: "/admin", label: "Ringkasan", icon: LayoutDashboard, exact: true },
  { href: "/admin/pesanan", label: "Pesanan", icon: ShoppingCart },
  { href: "/admin/produk", label: "Produk & Harga", icon: Package },
  { href: "/admin/stok", label: "Stok & Riwayat", icon: Boxes },
  { href: "/admin/pelanggan", label: "Pelanggan", icon: Users },
  { href: "/admin/laporan", label: "Laporan Penjualan", icon: BarChart3 },
  { href: "/admin/pengaturan", label: "Pengaturan Toko", icon: Settings },
];

export function AdminSidebar({
  adminName,
  adminEmail,
  pendingOrdersCount = 0,
}: {
  adminName: string;
  adminEmail: string;
  pendingOrdersCount?: number;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderLinks = (onNavigate?: () => void) => (
    <nav className="space-y-1">
      {menuItems.map((item) => {
        const Icon = item.icon;
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-forest-600 text-white shadow-sm"
                : "text-stone-700 hover:bg-forest-50 hover:text-forest-800"
            )}
          >
            <span className="flex items-center gap-3">
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </span>
            {item.href === "/admin/pesanan" && pendingOrdersCount > 0 && (
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[11px] font-bold",
                  active ? "bg-gold-400 text-forest-900" : "bg-amber-100 text-amber-800"
                )}
              >
                {pendingOrdersCount}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-stone-200 bg-white px-4 lg:hidden">
        <Link href="/admin">
          <BrandLogo />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-200 text-stone-700"
          aria-label="Buka menu admin"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 flex w-72 flex-col border-r border-stone-200 bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between pb-5 border-b border-stone-100">
              <BrandLogo />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-5 flex-1 overflow-y-auto">
              {renderLinks(() => setMobileOpen(false))}
            </div>
            <div className="mt-4 border-t border-stone-200 pt-4 space-y-2">
              <Link
                href="/"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-forest-700 hover:bg-forest-50"
              >
                <ExternalLink className="h-4 w-4" />
                Lihat Website Toko
              </Link>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" />
                  Keluar
                </button>
              </form>
            </div>
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-stone-200 lg:bg-white">
        <div className="flex h-16 items-center border-b border-stone-100 px-5">
          <Link href="/admin">
            <BrandLogo />
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-5">
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
            Menu Pengelola
          </p>
          {renderLinks()}
        </div>

        <div className="border-t border-stone-200 p-4 space-y-3">
          <div className="rounded-xl bg-ivory p-3">
            <p className="truncate text-sm font-semibold text-forest-800">
              {adminName}
            </p>
            <p className="truncate text-xs text-stone-500">{adminEmail}</p>
          </div>
          <div className="flex items-center justify-between gap-2">
            <Link
              href="/"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-xs font-medium text-forest-700 hover:bg-forest-50"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Website
            </Link>
            <form action={logoutAction} className="flex-1">
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-2 text-xs font-medium text-red-700 hover:bg-red-100"
              >
                <LogOut className="h-3.5 w-3.5" />
                Keluar
              </button>
            </form>
          </div>
        </div>
      </aside>
    </>
  );
}
