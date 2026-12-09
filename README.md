# Courtify

Frontend Courtify — aplikasi React untuk mencari venue futsal, memilih slot, booking, membayar melalui Midtrans Snap, dan mengelola venue sebagai owner atau admin.

## 1. Prasyarat

- Node.js 20.19+ atau 22.12+ (dibutuhkan Vite 8)
- npm 10+
- Backend Courtify berjalan di `http://localhost:8000`

Backend Laravel dijalankan terpisah. Lihat [Courtify Backend](https://github.com/RakhaPradiva/courtify-backend).

---

## 2. Instalasi

```bash
npm install
```

Salin environment:

```bash
# Windows PowerShell
Copy-Item .env.example .env

# macOS / Linux
cp .env.example .env
```

Isi `.env`:

```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_STORAGE_URL=http://localhost:8000/storage/
VITE_MIDTRANS_CLIENT_KEY=SB-Mid-client-xxxxxxxx
VITE_MIDTRANS_SNAP_URL=https://app.sandbox.midtrans.com/snap/snap.js
```

Catatan:

- `VITE_STORAGE_URL` harus diakhiri `/` karena beberapa komponen menggabungkannya langsung dengan path foto.
- `VITE_MIDTRANS_CLIENT_KEY` boleh berada di frontend. **Server key tidak boleh.**
- Jika backend berjalan di port lain, sesuaikan `VITE_API_BASE_URL` dan `FRONTEND_URL` di backend.

Jalankan development server:

```bash
npm run dev
```

Aplikasi tersedia di `http://localhost:5173`.

---

## 3. Perintah

| Perintah          | Fungsi                              |
| ----------------- | ----------------------------------- |
| `npm run dev`     | Menjalankan Vite development server |
| `npm run build`   | Build produksi ke `dist/`           |
| `npm run preview` | Pratinjau hasil build               |
| `npm run lint`    | Menjalankan ESLint                  |

---

## 4. Akun Demo

Semua akun memakai password `password`. Data dibuat oleh `php artisan migrate:fresh --seed` di backend.

| Role     | Email                     | Halaman utama |
| -------- | ------------------------- | ------------- |
| Admin    | `admin@courtify.test`     | `/admin`      |
| Owner    | `owner1@courtify.test`    | `/owner`      |
| Owner    | `owner2@courtify.test`    | `/owner`      |
| Customer | `customer1@courtify.test` | `/`           |
| Customer | `customer2@courtify.test` | `/`           |
| Customer | `customer3@courtify.test` | `/`           |

---

## 5. Halaman dan Alur

### Publik

- `/` — beranda, venue unggulan, dan chatbot
- `/venues` — katalog venue aktif dengan pencarian dan filter kota
- `/venues/:id` — detail venue, lapangan, rating, ulasan, dan grid slot
- `/login`, `/register`

### Customer

- `/venues/:venueId/courts/:courtId/book` — pilih slot
- `/checkout/:courtId` — konfirmasi booking
- `/bookings/:code` — detail booking, pembayaran, dan pembatalan
- `/transaction-history` — riwayat transaksi dan ulasan
- `/profile` — profil
- `/owner-application` — pengajuan menjadi owner

### Owner

- `/owner` — dashboard, pendapatan dari booking `completed`, dan okupansi
- `/owner/venues` — kelola venue dan lapangan
- `/owner/bookings` — booking yang masuk
- `/owner/reviews` — ulasan lapangan
- `/owner/revenue` — laporan pendapatan
- `/owner/profile` — profil owner
- `/owner/venues/create` — wizard venue pertama

### Admin

- `/admin` — dashboard
- `/admin/owner-applications` — verifikasi pengajuan owner
- `/admin/users` — kelola status user
- `/admin/venues` — aktif/nonaktifkan venue

### Aturan penting

- Katalog hanya menampilkan venue aktif yang memiliki lapangan aktif.
- Ulasan hanya tersedia untuk booking berstatus `completed` dan hanya sekali per booking.
- Booking pending dikunci 15 menit. Setelah kedaluwarsa, slot kembali tersedia.
- Chatbot hanya tampil di Home, halaman Venues, dan detail venue.
- Status pembayaran disinkronkan dari Midtrans; tidak ada mode pembayaran manual.

---

## 6. Build dan Lint

```bash
npm run lint
npm run build
```

Build saat ini menghasilkan satu bundle JavaScript besar. Untuk produksi, pertimbangkan optimasi gambar hero dan code splitting per route.

---

## 7. Troubleshooting

| Gejala                                       | Penyebab umum                                   | Tindakan                                                                |
| -------------------------------------------- | ----------------------------------------------- | ----------------------------------------------------------------------- |
| Semua request gagal `ERR_CONNECTION_REFUSED` | Backend belum berjalan                          | Jalankan `php artisan serve`                                            |
| `401` setelah refresh                        | Token tidak tersimpan atau backend di-reset     | Login ulang; periksa `localStorage`                                     |
| CORS error                                   | `FRONTEND_URL` backend berbeda                  | Samakan dengan `http://localhost:5173`, lalu `php artisan config:clear` |
| Foto venue rusak                             | `VITE_STORAGE_URL` salah atau belum ada symlink | Akhiri URL dengan `/`; jalankan `php artisan storage:link`              |
| Popup pembayaran tidak muncul                | Client key/Snap URL salah                       | Periksa `VITE_MIDTRANS_CLIENT_KEY` dan `VITE_MIDTRANS_SNAP_URL`         |
| Perubahan `.env` tidak terbaca               | Vite perlu restart                              | Hentikan lalu jalankan `npm run dev` kembali                            |
| Chatbot tidak muncul                         | Halaman di luar Home/Venues/detail venue        | Buka salah satu halaman yang diizinkan                                  |
