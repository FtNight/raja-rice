import React from "react";
import { getCurrentUser } from "@/lib/auth";
import { getStoreSettings } from "@/lib/settings";
import { StoreHeader } from "@/components/StoreHeader";
import { StoreFooter } from "@/components/StoreFooter";

export const dynamic = "force-dynamic";

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, settings] = await Promise.all([getCurrentUser(), getStoreSettings()]);

  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <StoreHeader user={user ? { name: user.name, role: user.role } : null} />
      <main className="flex-1">{children}</main>
      <StoreFooter settings={settings} />
    </div>
  );
}
