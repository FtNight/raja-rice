import { put } from "@vercel/blob";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export async function uploadImageFile(
  file: File,
  folder: "products" | "proofs"
): Promise<{ url: string }> {
  if (!file || file.size === 0) {
    throw new Error("File gambar wajib dipilih.");
  }

  const ext = ALLOWED_TYPES[file.type];
  if (!ext) {
    throw new Error("Format file tidak didukung. Gunakan gambar JPG, PNG, atau WEBP.");
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("Ukuran gambar maksimal 5 MB.");
  }

  const uniqueName = `${folder}/${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;

  // Gunakan Vercel Blob jika token tersedia (direkomendasikan untuk produksi Vercel)
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(uniqueName, file, {
      access: "public",
      contentType: file.type,
    });
    return { url: blob.url };
  }

  // Fallback lokal untuk pengujian development saat token Vercel Blob belum diisi
  if (process.env.VERCEL === "1") {
    throw new Error(
      "Penyimpanan file belum dikonfigurasi. Tambahkan BLOB_READ_WRITE_TOKEN pada pengaturan Vercel."
    );
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(uploadDir, { recursive: true });
  const fileName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const fullPath = path.join(uploadDir, fileName);

  const arrayBuffer = await file.arrayBuffer();
  await writeFile(fullPath, Buffer.from(arrayBuffer));

  return { url: `/uploads/${folder}/${fileName}` };
}
