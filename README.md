# RAJA RICE — E-Commerce Beras C4 Raja Delanggu

Aplikasi web e-commerce full-stack untuk usaha beras **C4 Raja Delanggu**, dibangun menggunakan **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma ORM**, dan **Neon PostgreSQL**. Aplikasi siap dijalankan secara lokal maupun di-deploy ke **Vercel**.

---

## Fitur Utama

### Sisi Pelanggan
- **Beranda, Katalog & Detail Produk:** Tampilan bersih bernuansa hijau tua, putih/ivory, dan aksen emas lembut.
- **Simulasi Harga Eceran / Grosir Real-Time:** Harga otomatis berubah ke harga grosir jika jumlah pembelian per ukuran kemasan memenuhi syarat yang diaktifkan admin.
- **Keranjang & Checkout Lengkap:** Mendukung **Diantar ke Alamat** maupun **Ambil Sendiri**, serta pembayaran **Transfer Bank** (dengan unggah/unggah ulang bukti transfer) maupun **COD**.
- **Invoice Unik & Akun Pelanggan:** Menghasilkan nomor invoice `INV-YYYYMMDD-XXXX`, menyimpan profil & alamat, dan menampilkan riwayat pesanan lengkap.

### Dashboard Admin (`/admin`)
- **Ringkasan Dashboard:** Total pendapatan (pesanan selesai & lunas), pesanan, pelanggan, produk aktif, peringatan stok menipis, grafik tren penjualan 7 hari terakhir, dan daftar pesanan terbaru.
- **Manajemen Produk & Harga Grosir:** Tambah/edit produk, unggah foto, dan sakelar harga grosir per produk/ukuran kemasan (minimal jumlah beli & harga grosir).
- **Manajemen Stok & Riwayat:** Stok kemasan 2,5 kg dan 5 kg terpisah, batas minimum peringatan, tambah/kurangi/set ulang stok dengan catatan wajib, dan riwayat mutasi stok otomatis.
- **Manajemen Pesanan:** Pencarian invoice/nama, filter status & metode bayar, pratinjau bukti transfer, konfirmasi/tolak bukti transfer (dengan alasan wajib), alur status berurutan, dan pembatalan pesanan dengan **pengembalian stok otomatis**.
- **Manajemen Pelanggan:** Daftar pelanggan terdaftar, jumlah pesanan, total transaksi selesai, dan riwayat pembelian.
- **Laporan Penjualan & Ekspor CSV:** Filter harian, mingguan, bulanan, tahunan, serta rentang tanggal khusus, rincian eceran vs grosir, produk terlaris, dan tombol ekspor ke CSV (Excel).
- **Pengaturan Toko:** Kelola profil usaha, kontak/WhatsApp, media sosial, rekening bank, alamat & instruksi ambil sendiri, dan tarif ongkos kirim lokal.

---

## Variabel Lingkungan (`.env`)

Salin file `.env.example` menjadi `.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require"
AUTH_SECRET="string-acak-minimal-32-karakter"
BLOB_READ_WRITE_TOKEN=""
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

- `DATABASE_URL` *(Wajib)* — Connection string **Neon PostgreSQL**.
- `AUTH_SECRET` *(Wajib)* — Kunci rahasia untuk penandatanganan HTTP-only session cookie. Buat dengan:
  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```
- `BLOB_READ_WRITE_TOKEN` *(Wajib saat deploy ke Vercel)* — Token dari **Vercel Blob** untuk menyimpan unggahan foto produk & bukti transfer. Saat development lokal jika kosong, unggahan sementara disimpan di `public/uploads/`.

---

## Menjalankan Secara Lokal

1. **Install dependensi:**
   ```bash
   npm install
   ```
2. **Generate Prisma Client & push schema ke Neon PostgreSQL:**
   ```bash
   npm run db:generate
   npm run db:push
   ```
3. **Jalankan Seed Data Awal:**
   ```bash
   npm run db:seed
   ```
4. **Jalankan Server Development:**
   ```bash
   npm run dev
   ```
5. Buka `http://localhost:3000`.

---

## Kredensial Akun Awal (Seed Demo)

> **Penting:** Segera ubah kata sandi atau ganti akun demo setelah selesai pengujian / sebelum digunakan secara nyata.

- **Admin:** `admin@gmail.com` / `admin`
- **Pelanggan Contoh:** `pelanggan@rajarice.id` / `Pelanggan2025!`

Data produk awal dari seed:
1. Beras Istimewa C4 Raja Delanggu — Kemasan **2,5 kg**: Rp35.000 (stok awal 30 pak, grosir nonaktif)
2. Beras Istimewa C4 Raja Delanggu — Kemasan **5 kg**: Rp70.000 (stok awal 25 pak, grosir nonaktif)

Seluruh informasi usaha, kontak, rekening transfer, alamat pengambilan, dan ongkos kirim lokal pada seed diisi penanda sementara `[Belum diatur oleh Admin]` untuk dilengkapi melalui **Dashboard Admin → Pengaturan Toko**.

---

## Deployment ke Vercel

1. Push repository ini ke **GitHub**.
2. Di **Vercel**, pilih **Add New Project** → impor repository GitHub.
3. Tambahkan Environment Variables di Vercel:
   - `DATABASE_URL` (dari Neon PostgreSQL)
   - `AUTH_SECRET` (string acak minimal 32 karakter)
   - `BLOB_READ_WRITE_TOKEN` (dari menu Storage → Blob di Vercel)
4. Script build sudah dikonfigurasi menjadi `prisma generate && next build` di `package.json`, sehingga build Vercel akan berjalan otomatis.
5. Setelah deploy pertama selesai, jalankan `npm run db:push` dan `npm run db:seed` mengarah ke `DATABASE_URL` produksi (sekali saja).

---

## Daftar Verifikasi Alur Utama

- [ ] Pelanggan membuka beranda, katalog, dan detail produk (harga eceran).
- [ ] Admin mengaktifkan harga grosir pada salah satu produk di `/admin/produk`.
- [ ] Pelanggan menambah jumlah hingga memenuhi minimal grosir dan melihat label **Harga Grosir** berubah otomatis.
- [ ] Checkout (Delivery atau Pickup + Transfer atau COD) menghasilkan invoice unik dan langsung mengurangi stok.
- [ ] Pelanggan mengunggah bukti transfer pada halaman detail pesanan.
- [ ] Admin mengonfirmasi bukti transfer atau menolak dengan alasan (bila ditolak, stok tidak berkurang dan pelanggan bisa unggah ulang).
- [ ] Admin memproses hingga status **Selesai** → nominal masuk ke **Laporan Penjualan** dan bisa diekspor ke **CSV**.
- [ ] Admin membatalkan pesanan → stok otomatis kembali dan tercatat di **Riwayat Pergerakan Stok**.
- [ ] Akun `CUSTOMER` yang mencoba mengakses `/admin` otomatis dialihkan dan ditolak aksesnya.
