import { getStoreSettings } from "@/lib/settings";
import { StoreSettingsForm } from "@/components/admin/StoreSettingsForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Pengaturan Toko",
};

export default async function AdminSettingsPage() {
  const settings = await getStoreSettings();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-forest-800">
          Pengaturan Toko
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Kelola identitas usaha, kontak, rekening transfer, lokasi ambil sendiri, dan tarif ongkos kirim lokal tanpa mengubah kode.
        </p>
      </div>

      <StoreSettingsForm settings={settings} />
    </div>
  );
}
