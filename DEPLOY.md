# Deploy: Vercel + Supabase

Satu repo, dua project Vercel: **frontend** (folder utama) dan **API** (folder `backend`, berupa container).
Database berada di Supabase.

## 1. Supabase

1. Buat project, pilih region **Singapore**. Simpan password database-nya.
2. SQL Editor, jalankan: `create schema if not exists koperasi;`
3. Pengaturan Data API: **matikan** "Enable Data API". Aplikasi ini tidak memakainya, dan
   membiarkannya aktif membuka jalur lain ke database.
4. Tombol **Connect**: catat host pooler dan username (`postgres.<project-ref>`).

## 2. Membuat tabel dan akun admin (dari komputer sendiri)

Salin `backend/.env.example` menjadi `backend/.env.production` (sudah diabaikan git), lalu isi `DB_HOST`,
`DB_USERNAME`, `DB_PASSWORD`, dan `APP_KEY`. Biarkan `DB_PORT=5432` (session pooler).

```bash
cd backend
php artisan key:generate --show                       # hasilnya untuk APP_KEY
php artisan migrate --seed --env=production
php artisan admin:create admin --env=production
```

Ulangi `migrate --env=production` (tanpa `--seed`) setiap kali ada migrasi baru.

## 3. Project Vercel untuk API

Import repo, **Root Directory: `backend`**, region fungsi Singapore (`sin1`). Environment Variables:

| Nama | Nilai |
|---|---|
| `APP_KEY` | sama dengan `.env.production` |
| `APP_URL` | alamat project API |
| `DB_CONNECTION` | `pgsql` |
| `DB_HOST`, `DB_USERNAME`, `DB_PASSWORD` | sama dengan `.env.production` |
| `DB_DATABASE` | `postgres` |
| `DB_PORT` | `6543` (transaction pooler) |
| `DB_EMULATE_PREPARES` | `true` |
| `DB_SCHEMA` | `koperasi` |
| `DB_SSLMODE` | `require` |
| `TRUSTED_PROXIES` | `*` |
| `CORS_ALLOWED_ORIGINS` | alamat frontend (diisi setelah langkah 4) |

Jangan mengganti `CACHE_STORE` dari `database`: kunci transaksi dan batas login bergantung padanya.
Periksa: `https://<alamat-api>/up` harus menampilkan status 200.

## 4. Project Vercel untuk frontend

Import repo yang sama, **Root Directory: folder utama**. Satu variabel saja:
`NEXT_PUBLIC_API_URL` = `https://<alamat-api>/api`.

Setelah alamat frontend diketahui, isi `CORS_ALLOWED_ORIGINS` di project API (tanpa `/` di akhir),
lalu deploy ulang project API.

## 5. Pemeriksaan akhir

- `https://<alamat-api>/api/members` tanpa login harus menjawab 401.
- Login, catat satu transaksi uji, cek Buku Kas, lalu hapus lagi.

## Cadangan data

Paket gratis Supabase tidak menyediakan cadangan otomatis dan menghentikan project yang tidak aktif seminggu.
Untuk data keuangan sungguhan gunakan paket berbayar, atau jalankan `pg_dump` berkala lewat session pooler.
