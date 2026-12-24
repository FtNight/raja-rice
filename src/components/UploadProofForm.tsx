"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, Upload } from "lucide-react";
import { uploadPaymentProofAction } from "@/actions/orders";

export function UploadProofForm({
  orderId,
  isReupload = false,
}: {
  orderId: string;
  isReupload?: boolean;
}) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setSuccess(false);
    const selected = e.target.files?.[0] ?? null;
    if (!selected) {
      setFile(null);
      setPreview(null);
      return;
    }
    if (!["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(selected.type)) {
      setError("Gunakan file gambar berformat JPG, PNG, atau WEBP.");
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      setError("Ukuran file maksimal 5 MB.");
      return;
    }
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Silakan pilih foto bukti transfer terlebih dahulu.");
      return;
    }
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("proof", file);

    const res = await uploadPaymentProofAction(orderId, formData);
    setLoading(false);

    if (!res.success) {
      setError(res.error || "Gagal mengunggah bukti transfer.");
      return;
    }

    setSuccess(true);
    setFile(null);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Bukti transfer berhasil dikirim. Menunggu pemeriksaan dari admin toko.
          </span>
        </div>
      )}

      <div>
        <label
          htmlFor="proof-upload"
          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-forest-300 bg-forest-50/40 px-4 py-6 text-center transition-colors hover:bg-forest-50"
        >
          <Upload className="h-6 w-6 text-forest-700" />
          <p className="mt-2 text-sm font-semibold text-forest-800">
            {file ? file.name : isReupload ? "Pilih Bukti Transfer Baru" : "Pilih Foto Bukti Transfer"}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Format JPG, PNG, atau WEBP (maksimal 5 MB)
          </p>
          <input
            id="proof-upload"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleFileChange}
          />
        </label>
      </div>

      {preview && (
        <div className="overflow-hidden rounded-xl border border-stone-200 bg-white p-2">
          <img
            src={preview}
            alt="Pratinjau bukti transfer"
            className="max-h-72 w-full rounded-lg object-contain"
          />
        </div>
      )}

      <button type="submit" disabled={loading || !file} className="btn-primary w-full py-3">
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Mengunggah Bukti...
          </>
        ) : (
          <>
            <Upload className="h-4 w-4" />
            {isReupload ? "Unggah Ulang Bukti Transfer" : "Kirim Bukti Transfer"}
          </>
        )}
      </button>
    </form>
  );
}
