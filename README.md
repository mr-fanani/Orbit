# Orbit

Aplikasi pengelola tugas pribadi dengan React, Express dan MySQL. Antarmuka menggunakan bahasa Inggris dan tema gelap.

[PRD](PRD_Orbit.md) · [Spesifikasi](spec/Technical_Specification_Orbit.md) · [API](docs/api.md) · [Hasil pengujian](docs/verification.md) · [Daftar berkas](docs/files.md)

![Overview pada sesi demo](docs/screenshots/overview.png)

## Menjalankan di Windows dan Laragon

Gunakan Node.js 24.19.0, npm workspaces dan MySQL 8 dengan InnoDB, utf8mb4 serta CHECK aktif. Pengujian lokal memakai MySQL 8.4.3. Jalankan MySQL dari Laragon. Untuk instalasi baru, buat database berikut lewat konsol MySQL dengan akun yang memiliki hak pembuatan database.

```sql
CREATE DATABASE IF NOT EXISTS orbit CHARACTER SET utf8mb4;
CREATE DATABASE IF NOT EXISTS orbit_test CHARACTER SET utf8mb4;
```

Dari direktori utama proyek, buat konfigurasi lokal hanya bila belum ada. Perintah berikut menghasilkan kunci acak tanpa mencetak isinya.

```powershell
node -e "const fs=require('node:fs'); if(!fs.existsSync('.env'))fs.writeFileSync('.env',fs.readFileSync('.env.example','utf8').replace('JWT_SECRET=', 'JWT_SECRET='+require('node:crypto').randomBytes(48).toString('hex')))"
```

Sesuaikan kedua URL MySQL dengan akun Laragon. Enkode karakter khusus dalam kredensial sebagai komponen URL. Gunakan akun database tersendiri untuk produksi. Simpan file .env secara privat.

| Variabel | Fungsi |
|---|---|
| DATABASE_URL | URL MySQL aplikasi |
| TEST_DATABASE_URL | Database terpisah dengan nama berakhiran _test |
| JWT_SECRET | Kunci acak privat minimal 32 karakter |
| APP_ORIGIN | Origin frontend persis tanpa garis miring di akhir, default http://localhost:5173 |
| PORT | Port Express, default 3000 |
| NODE_ENV | development, test atau production |
| AUTH_LIMIT | Batas gabungan register, login dan demo per IP dalam 15 menit, default 10 |

```powershell
npm.cmd ci
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd run dev
```

Di terminal kedua jalankan satu worker.

```powershell
npm.cmd run worker
```

Buka [Orbit](http://localhost:5173) dan pilih **Try Demo** atau **Get Started Free**. Gunakan hostname yang sama dengan APP_ORIGIN. Vite meneruskan /api ke Express di loopback. [Health](http://localhost:5173/api/v1/health) memeriksa koneksi MySQL.

Seed pengembangan membuat satu ruang demo berumur 24 jam dan dapat dijalankan berulang. Try Demo selalu membuat ruang baru dengan tanggal dari zona waktu browser. Akun demo tidak punya kredensial login publik. Worker membersihkan demo kedaluwarsa saat mulai dan setiap jam. Logout dan perubahan password mencabut semua sesi akun.

## Pengujian

Migrasikan database pengujian terlebih dahulu. Perintah ini menjalankan Prisma dengan URL uji hanya di proses anak. Semua pengujian API dan browser menulis ke database uji. Data demo dan akun dari alur browser dapat tertinggal di sana. Tidak ada reset otomatis.

```powershell
node --env-file=.env -e "const u=process.env.TEST_DATABASE_URL;if(!u||!new URL(u).pathname.endsWith('_test')||new URL(u).pathname===new URL(process.env.DATABASE_URL).pathname)throw Error('Separate test database required');require('node:child_process').execFileSync(process.execPath,['node_modules/prisma/build/index.js','migrate','deploy','--schema','server/prisma/schema.prisma'],{stdio:'inherit',env:{...process.env,DATABASE_URL:u}})"
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npx.cmd playwright install chromium
npm.cmd run test:e2e
```

Playwright menjalankan server hasil build di port 3011 dan preview di 5174. Jika Chromium sudah tersedia, variabel PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH dapat menunjuk ke chrome.exe sebagai pengganti unduhan. Jalankan build lagi setelah perubahan kode. Lihat [matriks verifikasi](docs/verification.md) untuk pengujian manual.

## Produksi

Hasil build berada di client/dist dan server/dist. Sajikan aset statis dan fallback index.html untuk rute SPA melalui reverse proxy HTTPS satu origin. Teruskan /api ke Express. Atur NODE_ENV ke production, APP_ORIGIN ke origin HTTPS dan gunakan kunci baru. Jalankan migrasi, kemudian `node server/dist/server.js` dan satu proses `node server/dist/jobs/demoCleanup.js`. Jangan jalankan seed produksi. Express tidak memercayai header proxy secara default. Pada jaringan dengan reverse proxy, terapkan juga pembatasan per alamat klien di proxy.

## Struktur

- `shared/src` memuat validasi Zod dan tipe publik.
- `server/prisma` memuat skema, migrasi dan seed. `server/src` memisahkan rute, middleware, controller, service dan worker.
- `client/src` memuat halaman, komponen, fitur dan pengelolaan query. URL menyimpan filter dan mode.
- `server/tests`, pengujian komponen di `client/src/features/tasks`, dan `e2e` memuat pengujian otomatis.
