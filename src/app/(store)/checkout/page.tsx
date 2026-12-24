import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { getStoreSettings } from "@/lib/settings";
import { CheckoutClient } from "@/components/CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Checkout Pesanan",
};

export default async function CheckoutPage() {
  const user = await requireUser("/masuk?redirect=/checkout");
  const [settings, freshProducts] = await Promise.all([
    getStoreSettings(),
    prisma.product.findMany(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-forest-800">
          Checkout Pesanan
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Lengkapi data penerima, pilihan pengiriman, dan metode pembayaran untuk
          membuat nomor invoice pesanan Anda.
        </p>
      </div>

      <CheckoutClient
        user={{
          name: user.name,
          phone: user.phone && !user.phone.startsWith("[") ? user.phone : "",
          address: user.address ?? "",
        }}
        settings={{
          localShippingFee: settings.localShippingFee,
          shippingNote: settings.shippingNote,
          pickupAddress: settings.pickupAddress,
          pickupInstructions: settings.pickupInstructions,
          bankName: settings.bankName,
          bankAccountNumber: settings.bankAccountNumber,
          bankAccountHolder: settings.bankAccountHolder,
        }}
        freshProducts={freshProducts}
      />
    </div>
  );
}
