import React from "react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const dynamic = "force-dynamic";

export const metadata = {
  title: {
    default: "Dashboard Admin",
    template: "%s | Admin RAJA RICE",
  },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();

  let pendingOrdersCount = 0;
  try {
    pendingOrdersCount = await prisma.order.count({
      where: {
        status: { in: ["MENUNGGU_PEMBAYARAN", "MENUNGGU_KONFIRMASI"] },
      },
    });
  } catch {
    pendingOrdersCount = 0;
  }

  return (
    <div className="min-h-screen bg-ivory">
      <AdminSidebar
        adminName={admin.name}
        adminEmail={admin.email}
        pendingOrdersCount={pendingOrdersCount}
      />
      <div className="lg:pl-64">
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
