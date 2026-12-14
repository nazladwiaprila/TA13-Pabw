# SiPustaka NestJS API

REST API perpustakaan dengan NestJS 12, JavaScript, TypeORM, MySQL, bcrypt, JWT, dan Multer. Semua endpoint berawalan `/api`.

## Menjalankan di komputer sendiri

1. Jalankan **MySQL** di XAMPP.
2. Di phpMyAdmin (`http://localhost/phpmyadmin`), buat database `sipustaka_nest` dengan collation `utf8mb4_unicode_ci`. Jangan buat tabel manual. `DB_SYNCHRONIZE=true` membuat tabel `users`, `books`, dan `loans` beserta relasinya.
3. Buka terminal pada folder NestJS dan jalankan `npm install`.
4. Buat `.env` dari `.env.example` memakai PowerShell: `Copy-Item .env.example .env`. Periksa kredensial MySQL dan ganti `JWT_SECRET` dengan secret acak minimal 32 karakter.
5. Jalankan `npm run start:dev`. API aktif di `http://localhost:3000/api`.
6. Pada React, `.env` perlu berisi `VITE_API_URL=http://localhost:3000/api`. Mulai ulang Vite setelah mengubah `.env`. CORS menerima `http://localhost:5173` secara default; samakan `CORS_ORIGIN` bila port React berbeda.

`DB_SYNCHRONIZE=true` hanya untuk database latihan lokal. Untuk produksi, gunakan migrasi dan matikan sinkronisasi otomatis.

## Skema dan kontrak aplikasi

Struktur mengikuti database/API Laravel Modul 11 yang ada di `C:\Users\fasya\sipustaka_api_707012500019`:

- `users`: akun dan hash password. Satu user memiliki banyak pinjaman.
- `books`: kolom database `judul`, `penulis`, `penerbit`, `tahun_terbit`, `stok`, dan `cover`.
- `loans`: kolom database `book_id`, `user_id`, `tanggal_pinjam`, `tanggal_kembali`, dan `status`. Buku dan user masing-masing berelasi ke banyak pinjaman.

React Modul 12 yang tersedia di `C:\Users\fasya\sipustaka_web_707012500019` mengirim field buku `title`, `author`, `year`; backend menyimpan ke kolom Laravel dan mengembalikan alias tersebut agar halaman React tetap dapat membaca data. Form React tidak mengirim penerbit/stok, jadi nilai awalnya `""` dan `1`. Jika Anda mengembangkan form untuk mengirim `publisher` atau `stock`, API juga menerimanya.

## Endpoint

Untuk endpoint ber-token, sertakan `Authorization: Bearer <access_token>`.

| Method | Endpoint | Akses | Kegunaan |
|---|---|---|---|
| POST | `/api/auth/register` | Publik | Registrasi `{name,email,password,password_confirmation}` |
| POST | `/api/auth/login` | Publik | Login `{email,password}`, menerima `access_token` |
| GET | `/api/auth/me` | Token | Profil pengguna aktif |
| POST | `/api/auth/logout` | Token | Cabut token sampai proses server berhenti |
| GET | `/api/books` | Publik | Daftar buku |
| GET | `/api/books/:id` | Publik | Detail buku |
| GET | `/api/books/:id/cover` | Publik | File sampul |
| POST | `/api/books` | Token | Tambah buku; `title`, `author`, `year`, file opsional `cover` |
| POST | `/api/books/:id` | Token | Update multipart React dengan `_method=PATCH` |
| PATCH | `/api/books/:id` | Token | Update langsung memakai JSON |
| DELETE | `/api/books/:id` | Token | Hapus buku |
| POST | `/api/loans` | Token | Pinjam dengan `{book_id}`; tanggal pinjam otomatis |
| GET | `/api/loans` | Token | Daftar pinjaman pengguna aktif |
| GET | `/api/loans/:id` | Pemilik | Detail pinjaman milik sendiri |
| PATCH | `/api/loans/:id` | Pemilik | Tandai kembali dengan `{ "status": "Dikembalikan" }` |
| DELETE | `/api/loans/:id` | Pemilik | Hapus pinjaman milik sendiri |

Sampul menerima JPG/JPEG/PNG maksimal 2 MB dengan nama field `cover`. Respons validasi berstatus 422 dan berbentuk `{ "message": "Data yang dikirim tidak valid", "errors": { ... } }`.

## Urutan uji Postman dan React

1. `POST /api/auth/register`, isi nama/email/password dan konfirmasi. Email duplikat menghasilkan 409.
2. `POST /api/auth/login`, salin `access_token`. Password salah memberi 401. Coba `GET /api/auth/me` dengan dan tanpa token.
3. `POST /api/books` dengan Bearer token, Body → form-data: `title` (Text), `author` (Text), `year` (Text), dan opsional `cover` (File). Coba judul kosong untuk 422.
4. Periksa `GET /api/books`, detail buku, dan `GET /api/books/{id}/cover`. ID tak ditemukan menghasilkan 404.
5. Coba ubah buku seperti React: `POST /api/books/{id}` memakai form-data berisi `_method=PATCH`, `title`, `author`, `year`, dan opsional `cover`.
6. `POST /api/loans` dengan `{ "book_id": 1 }`. Pinjaman aktif kedua untuk buku yang sama atau stok habis menghasilkan 409. React mengirim permintaan ini saat tombol **Pinjam** ditekan.
7. Login sebagai pengguna kedua. `GET /api/loans` hanya memuat pinjamannya; akses GET/PATCH/DELETE ke pinjaman pengguna pertama menghasilkan 403.
8. Sebagai pemilik, `PATCH /api/loans/{id}` dengan `{ "status": "Dikembalikan" }`. Stok bertambah; penghapusan pinjaman sendiri juga diizinkan.
9. Jalankan React dengan `npm run dev`, lalu uji registrasi, login, daftar/detail, tambah/ubah/hapus buku, upload sampul, dan peminjaman. Ambil screenshot Postman dan React untuk laporan, termasuk 401, 403, 404, 409, dan 422.

Untuk laporan, jelaskan alur React → Controller → Service → TypeORM/Database, sertakan langkah, hasil/screenshot bernomor, analisis error, kesimpulan, dan tautan repo. Jangan unggah `.env`, `node_modules`, atau `uploads`.
