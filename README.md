# Koperasi Al-Islam — Admin Panel

Frontend Next.js (folder utama) dan REST API Laravel (`backend/`).

## Menjalankan di komputer sendiri

```bash
npm install
cp .env.example .env.local

cd backend
composer install
cp .env.example .env          # sesuaikan DB_*, APP_ENV=local, CORS_ALLOWED_ORIGINS=http://localhost:3000
php artisan key:generate
php artisan migrate --seed
php artisan admin:create admin   # password diminta lewat prompt
cd ..

npm run dev                   # frontend di :3000, API di :8000
```

Menjalankan `admin:create` untuk username yang sudah ada akan mengganti password-nya dan
mengeluarkan semua sesi lama.

Cara online: lihat [DEPLOY.md](DEPLOY.md).

## Pengujian

```bash
npm test            # logika frontend
npm run test:api    # backend
npm run lint
npm run build
```

## Konfigurasi penting saat online

| Variabel | Lokasi | Keterangan |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | frontend | Alamat API. Semua `NEXT_PUBLIC_*` terlihat publik; jangan isi dengan rahasia. |
| `CORS_ALLOWED_ORIGINS` | backend | Alamat frontend yang diizinkan, pisahkan dengan koma. |
| `APP_DEBUG` | backend | Wajib `false`. |
| `AUTH_TOKEN_MINUTES` | backend | Masa berlaku login (bawaan 720 menit). |

## Aturan transaksi

- Pinjaman, penarikan simpanan, dan kas keluar tidak boleh melebihi saldo kas.
- Angsuran tidak boleh melebihi sisa pinjaman anggota tersebut.
- Anggota aktif hanya dapat menarik simpanan sukarela; anggota nonaktif dapat menarik seluruhnya.
- Anggota nonaktif hanya dapat membayar angsuran dan menarik simpanan.
- Tanggal transaksi tidak boleh di masa depan (WIB).
- Anggota yang masih memiliki pinjaman atau simpanan tidak dapat dihapus.
- Transaksi yang menjadi dasar transaksi lain tidak dapat dihapus lebih dulu.
