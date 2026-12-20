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

Hasil build berada di client/dist dan server/dist. Sajikan aset statis dan fallback index.html untuk rute SPA melalui reverse proxy HTTPS satu origin. Teruskan /api ke Express. Atur NODE_ENV ke production, APP_ORIGIN ke origin HTTPS dan gunakan kunci baru. Jalankan migrasi, kemudian `node server/dist/server.js` dan satu proses `node server/dist/jobs/demoCleanup.js`. Jangan jalankan seed produksi.

Express mendengarkan di `127.0.0.1` dan hanya memercayai proxy loopback. Pastikan proxy lokal menambahkan IP pengirim ke `X-Forwarded-For`. Jika Cloudflare berada di depan Apache, konfigurasikan Apache agar memulihkan IP pengunjung hanya dari proxy Cloudflare tepercaya. Jika tidak, beberapa pengunjung bisa berbagi kuota login berdasarkan IP Cloudflare.

### Client di Apache 2.4

Untuk memakai backend di subdomain terpisah, salin `client/.env.production.example` ke `client/.env.production.local` dan sesuaikan URL lengkap hingga `/api/v1`. Contoh untuk frontend di `https://app.example.com` dan backend di `https://api.example.com`:

```dotenv
VITE_API_BASE_URL=https://api.example.com/api/v1
```

Jalankan `npm.cmd run build -w client` dari root proyek. Vite menyimpan URL di JavaScript publik. Jangan sertakan rahasia dan lakukan build ulang setiap kali URL berubah. Tanpa pengaturan ini, client memakai `/api/v1` di origin frontend dan Apache perlu meneruskan `/api/` ke Express, misalnya di VirtualHost dengan `mod_proxy` dan `mod_proxy_http`:

```apache
ProxyPass        /api/ http://127.0.0.1:3000/api/
ProxyPassReverse /api/ http://127.0.0.1:3000/api/
```

Salin isi `client/dist` termasuk `.htaccess` ke DocumentRoot domain frontend. Aktifkan `mod_rewrite` dan izinkan `AllowOverride FileInfo` agar refresh pada rute seperti `/app` memuat `index.html`.

Di backend, gunakan `APP_ORIGIN=https://app.example.com` sesuai origin frontend tanpa garis miring akhir. Cookie sesi memakai `SameSite=Lax`. Gunakan HTTPS pada kedua subdomain dalam domain induk yang sama. Jika domain frontend dan backend berbeda situs, gunakan proxy satu origin di atas.

Jika login mengembalikan 403 dengan pesan `Request origin or header rejected.`, periksa `APP_ORIGIN` di lingkungan proses Express dan restart backend setelah mengubahnya. Gunakan alamat yang terlihat di browser tanpa path seperti `/login`. `0.0.0.0` bukan wildcard untuk origin. Jika satu backend pengembangan melayani beberapa frontend tepercaya, pisahkan alamat dengan koma, misalnya `APP_ORIGIN=http://localhost:5173,http://192.168.1.20:5173`. Di produksi, cukup izinkan origin frontend produksi.

## Struktur

- `shared/src` memuat validasi Zod dan tipe publik.
- `server/prisma` memuat skema, migrasi dan seed. `server/src` memisahkan rute, middleware, controller, service dan worker.
- `client/src` memuat halaman, komponen, fitur dan pengelolaan query. URL menyimpan filter dan mode.
- `server/tests`, pengujian komponen di `client/src/features/tasks`, dan `e2e` memuat pengujian otomatis.
