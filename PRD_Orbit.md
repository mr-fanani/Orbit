# Orbit — Product Requirements Document

**Organize your tasks. Find your focus.**

Versi 1.0 · Studi Kasus II · Aplikasi pengatur jadwal pribadi · Bahasa antarmuka Inggris · Dark mode

[Proyek Google Stitch](https://stitch.withgoogle.com/projects/2677926491090682550) · [Katalog Aceternity UI](https://ui.aceternity.com/components)

## 1. Tujuan dan cakupan

Orbit membantu mahasiswa dan pengguna umum mencatat tugas, memilih pekerjaan hari ini, dan memantau penyelesaiannya. Pengguna harus bisa menambahkan tugas hanya dengan judul, menemukan kembali tugas setelah memuat ulang halaman, serta menandainya selesai langsung dari daftar.

Prioritas penilaian mengikuti Ketentuan(1).txt. CRUD lengkap, kode terstruktur, kemudahan penggunaan dan responsivitas menjadi dasar penerimaan. Pendekatan B menggunakan backend Express dan MySQL untuk menunjukkan desain API serta penanganan request dan response.

**Termasuk** autentikasi, sesi demo, dashboard ringkas, daftar, Kanban, kategori, subtask, pin, pencarian, filter, pengurutan, Trash dan pemulihan.

**Di luar versi 1** meliputi Focus Mode, Pomodoro, Command Palette, AI, kalender penuh, tugas berulang, pengingat, analitik lanjutan, gamifikasi, kolaborasi, sinkronisasi offline, ekspor, login sosial dan tema terang.

## 2. Alur pengguna dan halaman

Pengunjung membuka landing page, memilih Get Started Free untuk mendaftar atau Try Demo untuk langsung mencoba. Setelah login, pengguna membuat tugas dari Overview, melihatnya di All Tasks, mengubah status lewat daftar atau Kanban, lalu memeriksa Completed. Tugas yang dihapus dapat dipulihkan di Trash.

| Rute | Fungsi |
|---|---|
| / | Landing page |
| /login dan /register | Masuk dan membuat akun |
| /app | Overview |
| /app/tasks | All Tasks dengan List dan Kanban |
| /app/today | Deadline hari ini, termasuk yang sudah selesai |
| /app/upcoming | Tugas aktif setelah hari ini, dikelompokkan menurut tanggal |
| /app/overdue | Tugas aktif yang melewati deadline |
| /app/completed | Semua tugas selesai, terbaru di atas |
| /app/categories/:id | Tugas dalam kategori terpilih |
| /app/trash | Tugas terhapus sementara |
| /app/settings | Profil, password, kategori dan logout |
| * | Halaman 404 dengan navigasi kembali |

Seluruh rute /app memerlukan sesi valid. Parameter ?task=<id> membuka detail tanpa kehilangan filter dan posisi daftar. Tombol Back menutup panel.

## 3. Persyaratan fungsional

### FR-01 · Akun dan demo

- Register meminta Full Name (2–80 karakter), email valid dan unik, password (8–72 byte untuk bcrypt), dan konfirmasi yang sama. Setelah berhasil arahkan ke Sign In.
- Login menyediakan email, password, tombol tampilkan password, Remember me dan tautan Register. Tampilkan pesan generik jika kredensial salah.
- Try Demo tersedia di landing dan login. Buat ruang sementara terpisah per sesi dengan data contoh relatif terhadap tanggal hari ini. Bersihkan akun demo kedaluwarsa secara berkala.
- Logout mengakhiri sesi, membersihkan cache privat dan mengembalikan pengguna ke landing.
- Settings mengizinkan perubahan nama, melihat email, mengganti password dengan verifikasi password lama dan mengelola kategori.

### FR-02 · Membuat dan mengedit tugas

| Kolom | Aturan | Default |
|---|---|---|
| Title | Wajib, trim, 1–150 karakter | Kosong |
| Description | Opsional, maksimal 5.000 karakter | Null |
| Due date | Tanggal lokal | Null |
| Due time | Jam lokal, memerlukan tanggal | Null |
| Priority | HIGH, MEDIUM, LOW, NONE | NONE |
| Status | TODO, IN_PROGRESS, COMPLETED | TODO |
| Category | Kategori milik pengguna | Uncategorized / null |
| Is pinned | Boolean | False |
| Subtasks | Daftar checklist | Kosong |

Add Task langsung memfokuskan Title. Enter pada judul dapat menyimpan tugas sederhana. Tampilkan validasi di dekat input, cegah submit ganda, pertahankan isi ketika API gagal. Setelah berhasil tutup form, perbarui daftar dan penghitung, lalu tampilkan toast. Jika tugas tidak cocok dengan filter aktif, sediakan tautan untuk membukanya.

### FR-03 · Membaca dan mengubah status

List adalah tampilan awal. Setiap baris memuat checkbox, judul, progres subtask, kategori, prioritas, deadline, pin dan menu tindakan. Klik judul membuka panel dengan seluruh kolom, waktu pembuatan, pembaruan serta penyelesaian. Klik checkbox tidak membuka panel.

- Semua perpindahan antara To Do, In Progress dan Completed diperbolehkan. Checkbox selesai mengisi completed_at sekali. Membuka kembali lewat checkbox mengatur TODO dan mengosongkan completed_at.
- Kanban memiliki tiga kolom tersebut. Drag antarkolom menyimpan status melalui API. Sediakan menu status setara untuk keyboard dan layar sentuh. Jika gagal, kembalikan posisi lama dan tampilkan Retry.
- Pin menempatkan tugas di atas kelompoknya sebelum urutan lain diterapkan. Pin bertahan setelah refresh.
- Overdue dihitung dari deadline dan status aktif. Tanpa jam, tugas terlambat saat hari lokal berikutnya dimulai. Tanpa tanggal, tugas tetap tersedia di All Tasks. Tugas Today yang lewat jam dapat muncul juga di Overdue.
- Gunakan zona waktu IANA dari perangkat untuk penghitungan hari bersama API. Simpan tanggal dan jam deadline sebagai waktu lokal, timestamp audit dalam UTC. Perbarui ringkasan saat berganti hari.

### FR-04 · Organisasi tugas

- Cari judul dan deskripsi dengan debounce 300 ms dan tombol Clear. Gabungkan filter status, kategori, prioritas, tanggal dan pin. Urutkan menurut terbaru, terlama, deadline, prioritas atau alfabet. Deadline kosong berada di akhir. Reset pagination ketika filter berubah.
- Kategori awal Personal, Education, Work, Development dan Other. Pengguna dapat membuat, melihat, mengedit dan menghapus kategori berikon dan berwarna. Nama 1–40 karakter, unik per akun. Menghapus kategori mengembalikan tugas terkait ke Uncategorized.
- Subtask mendukung tambah, edit, hapus dan centang ulang. Progres = jumlah selesai / total × 100%. Sembunyikan progres saat kosong. Ketika semua selesai, tawarkan penyelesaian tugas induk tanpa mengubahnya otomatis.

### FR-05 · Trash

Delete mengisi deleted_at, mengeluarkan tugas dari semua daftar dan statistik aktif serta menampilkan Undo. Restore mengembalikan data beserta checklist dan status. Delete Permanently dan Empty Trash harus meminta konfirmasi. Hapus permanen hanya berlaku pada tugas di Trash milik pengguna saat ini.

### FR-06 · Overview

Tampilkan sapaan, tanggal lokal, Add Task, Today's Tasks, High Priority dan Upcoming Deadlines. Kartu ringkasan menghitung seluruh tugas jatuh tempo hari ini, jumlah yang selesai dari kelompok itu, dan semua tugas aktif terlambat. Gunakan satu progress ring untuk Daily Progress.

Contoh uji: 8 tugas hari ini dan 3 selesai menghasilkan 37,5% (UI Inggris menampilkan 37.5%). Jika tidak ada tugas hari ini, tampilkan “No tasks scheduled for today” dan tombol Add Task. Semua perhitungan mengecualikan Trash dan tidak dibatasi pagination.

## 4. Referensi visual dan interaksi

### Identitas

Cosmic Minimalism menggunakan logo planet dengan elips miring dan titik kecil. Gunakan Geist Sans untuk teks, Geist Mono untuk angka dan Lucide React untuk ikon. Utamakan area kosong dan teks yang mudah dibaca. Batasi partikel, cahaya dan garis orbit pada halaman publik.

| Elemen | Nilai |
|---|---|
| Canvas / sidebar | #08080C / #0D0D14 |
| Surface / elevated / hover | #13131C / #191923 / #1B1B27 |
| Border | #282836 |
| Primary / hover / accent | #8B5CF6 / #7C3AED / #A78BFA |
| Teks utama / sekunder | #F8FAFC / #A1A1AA |
| Sukses / tinggi / sedang / rendah | #34D399 / #F87171 / #FBBF24 / #60A5FA |
| Hero / section / page title | 72–88 / 40–56 / 28–32 px pada desktop |
| Isi / caption / statistik | 14–16 / 12–13 / 28–36 px |
| Grid / padding halaman / padding kartu | 4 / 32 desktop atau 16 mobile / 20–24 px |
| Radius tombol / kartu / modal | 10 / 16 / 20 px |

### Landing page

1. Resizable Navbar transparan dengan logo, Features, How It Works, FAQ, Sign In dan Get Started.
2. Hero menampilkan persis “Organize your tasks. Find your focus.” dengan kalimat kedua lavender. Gunakan Spotlight, Sparkles ringan dan Container Scroll Animation untuk preview dashboard. CTA Get Started Free dan Try Demo.
3. Bento Grid dengan Glowing Effect untuk enam contoh produk nyata: checklist, deadline, kategori, prioritas, List/Kanban dan akses mobile.
4. Sticky Scroll Reveal menampilkan Create your tasks, Organize your day dan Get things done.
5. FAQ accordion membahas fungsi, biaya, mobile, pemulihan dan kategori. Tutup dengan “Ready to get organized?”, CTA, logo, slogan, GitHub dan kredit developer. Hindari statistik atau testimoni fiktif.

### Workspace

- Autentikasi desktop 55% ilustrasi dan 45% form. Di ponsel prioritaskan form.
- Sidebar Aceternity 256 px, dapat diciutkan ke 72 px. Urutan Overview, All Tasks, Today, Upcoming, Overdue, Completed, Categories, Trash, Settings, profil. Sorot menu aktif.
- Overview desktop memakai kolom 65/35. Gunakan Tabs untuk List/Kanban, Animated Modal untuk form dan Stateful Button saat menyimpan. Panel detail selebar 440 px.
- Mobile memakai Floating Dock berisi Overview, Tasks, Add, Today, Menu. Form menjadi bottom sheet, detail fullscreen, statistik dua kolom, Kanban dapat digeser horizontal. Tablet menggunakan sidebar ringkas.
- Transisi 150–300 ms. Sediakan skeleton, empty state, error dengan Retry, fokus keyboard terlihat, modal dengan pengembalian fokus, Escape, label ikon, target sentuh minimal 44 px serta reduced motion. Prioritas memakai teks dan ikon di samping warna.
- Stitch menjadi referensi layout. Jika mockup berbeda, perilaku dan batas fitur mengikuti PRD ini. Adaptasikan komponen Aceternity gratis ke Vite dan React Router.

## 5. Arsitektur dan struktur kode

Gunakan monorepo npm workspaces dengan TypeScript strict, ESLint dan Prettier. Alur data dari React melalui TanStack Query ke Express, middleware autentikasi dan validasi, controller, service, Prisma dan MySQL. Server menjadi sumber data utama. Daftar dan dashboard diperbarui setelah setiap mutasi.

| Lokasi | Isi |
|---|---|
| client/src/components | ui, common, layout, landing |
| client/src/features | auth, dashboard, tasks, categories, subtasks, trash, settings |
| client/src | pages, routes, hooks, services, styles, lib, assets, types |
| server/src | config, routes, middleware, controllers, services, validators, utils, app.ts, server.ts |
| server/prisma | schema.prisma, migrations, seed.ts |
| shared | schemas Zod dan types tanpa dependensi privat server |
| server/tests, e2e, docs | pengujian API, alur Playwright, PRD, dokumentasi API dan screenshot |

**Frontend** menggunakan Vite, React, Tailwind CSS, Aceternity UI, Motion for React, React Router, TanStack Query, React Hook Form, Zod, Lucide React, dnd-kit, Radix UI, Sonner, date-fns, clsx, tailwind-merge dan Geist.

**Backend** menggunakan Node.js, Express, Prisma ORM, MySQL, Zod, bcryptjs, jsonwebtoken, cookie-parser, Helmet, CORS, express-rate-limit, dotenv dan Pino. Development menggunakan Laragon. Windows Server 2019 dengan Cloudflare Tunnel merupakan opsi deployment.

### Model data

Semua id berupa CUID sebagai PK. Tanda ? berarti nullable. Tambahkan created_at dan updated_at ke setiap tabel.

| Tabel | Kolom selain PK dan timestamp umum |
|---|---|
| users | name, email UNIQUE, password_hash, is_demo, demo_expires_at?, token_version |
| categories | user_id FK, name, color, icon, UNIQUE(user_id, name) |
| tasks | user_id FK, category_id? FK, title, description? TEXT, status ENUM, priority ENUM, due_date? DATE, due_time? TIME, is_pinned, completed_at?, deleted_at? |
| subtasks | task_id FK, title, is_completed, position |

Setiap pengguna memiliki banyak tugas dan kategori. Setiap tugas memiliki nol atau satu kategori dan banyak subtask. Gunakan SET NULL ketika kategori dihapus, CASCADE ketika induk subtask dihapus permanen. Indeks tasks pada (user_id, deleted_at, status), (user_id, deleted_at, due_date), (user_id, category_id), (user_id, priority) dan subtasks pada (task_id, position).

### Kontrak API

Semua rute berikut memakai prefiks `/api/v1`. Rute privat memeriksa pemilik dari sesi, termasuk akses subtask melalui induknya. Jangan menerima user_id dari klien sebagai penentu kepemilikan.

| Method | Path |
|---|---|
| POST | /auth/register, /auth/login, /auth/logout, /auth/demo |
| GET | /auth/me, /dashboard, /health |
| PATCH | /auth/profile, /auth/password |
| GET, POST | /tasks, /categories, /tasks/:id/subtasks |
| GET, PATCH, DELETE | /tasks/:id |
| PATCH | /tasks/:id/status, /tasks/:id/pin, /tasks/:id/restore |
| DELETE | /tasks/:id/permanent |
| PATCH, DELETE | /categories/:id, /subtasks/:id |
| GET, DELETE | /trash |

Contoh permintaan daftar:

```http
GET /api/v1/tasks?search=react&status=TODO&priority=HIGH&sortBy=dueDate&order=asc&page=1&limit=20
```

Tambahkan categoryId, pinned, dueDate dan view sesuai filter. Gunakan daftar nilai sortBy yang diizinkan. Respons daftar memuat meta berisi page, limit, total dan totalPages.

```json
{
  "success": true,
  "message": "Task created successfully.",
  "data": { "id": "cm123example", "title": "Build Orbit", "status": "TODO", "priority": "HIGH" }
}
```

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [{ "field": "title", "message": "Task title is required." }]
}
```

Gunakan 200 untuk sukses, 201 untuk pembuatan, 400 untuk request rusak, 401 untuk sesi tidak valid, 403 untuk aksi terlarang, 404 untuk resource tidak ditemukan atau bukan milik pengguna, 409 untuk konflik, 422 untuk validasi, 429 untuk batas request dan 500 untuk kegagalan internal.

### Keamanan dan performa

- Hash password dengan bcryptjs. Simpan JWT dalam cookie HttpOnly, Secure pada produksi dan SameSite yang sesuai. Verifikasi token_version dan waktu kedaluwarsa. Cabut sesi saat logout atau password berubah.
- Validasi Zod di kedua sisi, lindungi mutasi dari CSRF, batasi origin CORS dan laju autentikasi. Jangan log password, cookie atau token. Gunakan global error handler tanpa stack trace produksi.
- Pisahkan bundle berdasarkan rute, lazy-load animasi berat, optimalkan gambar. Target Lighthouse Performance minimal 90 pada build produksi. Catat hasil aktual saat pengujian.

## 6. Kriteria penerimaan

Gunakan Vitest untuk logika, React Testing Library untuk komponen, Supertest untuk API dan Playwright untuk alur lintas halaman. Semua skenario di bawah adalah target pengujian, belum merupakan hasil tes.

| ID | Skenario dan hasil yang wajib terlihat |
|---|---|
| AC01–03 | Registrasi berhasil, login benar membuka Overview, login salah menampilkan pesan generik |
| AC04–06 | Buat tugas hanya dengan judul, refresh, edit lalu refresh kembali. Data baru tetap ada di MySQL |
| AC07–08 | Selesaikan lalu buka kembali tugas. Status, completed_at dan ringkasan konsisten |
| AC09–11 | Soft delete, Undo, Restore dan hapus permanen bekerja. Empty Trash hanya menghapus milik pengguna |
| AC12 | Drag kartu mengubah status persisten. Kegagalan API mengembalikan posisi semula |
| AC13–14 | Search, filter kombinasi, pengurutan dan pagination memberikan hasil konsisten |
| AC15–16 | Buat dan edit kategori. Hapus kategori tanpa menghapus tugas |
| AC17–18 | Tiga dari lima subtask selesai menghasilkan 60%. Pin tetap di atas setelah refresh |
| AC19 | Uji jam deadline, pergantian hari, tanpa tanggal dan Completed. Overdue mengikuti aturan lokal |
| AC20 | Akun B tidak dapat membaca atau mengubah tugas, kategori, subtask dan Trash akun A |
| AC21 | Saat API gagal, tampilkan Retry, pertahankan isi form dan cegah duplikasi saat mencoba lagi |
| AC22 | CRUD lengkap pada lebar 360, 390, 768 dan 1440 px. Tidak ada kontrol terpotong |
| AC23 | Setelah logout, Back tidak memperlihatkan data privat dan sesi lama ditolak |
| AC24–25 | Try Demo membuka data contoh. Perubahan satu sesi tidak terlihat pada sesi demo lain |

## 7. Urutan implementasi dan pengumpulan

1. Inisialisasi workspace, konfigurasi, migration dan seed.
2. Bangun autentikasi, isolasi data, CRUD API dan pengujian.
3. Buat design system, layout, autentikasi UI, daftar tugas dan Overview.
4. Hubungkan kategori, subtask, pin, Trash, pencarian dan Kanban.
5. Selesaikan landing page, tampilan responsif dan aksesibilitas.
6. Jalankan pengujian, perbaiki temuan, dokumentasikan API dan cara menjalankan, lalu deploy jika dipilih.

**Checklist pengumpulan sesuai Ketentuan(1).txt**

- [ ] Repository GitHub publik dan github.txt berisi URL repository.
- [ ] deployment.txt berisi URL jika aplikasi di-deploy.
- [ ] README.md memuat prasyarat, konfigurasi, instalasi, migration, seed, cara menjalankan dan menguji.
- [ ] Cantumkan .env.example tanpa rahasia di repository. Sertakan konfigurasi atau kredensial khusus evaluasi yang diabaikan Git sesuai ketentuan dalam folder pengumpulan privat. Jangan sertakan rahasia produksi.
- [ ] PenggunaanAI.txt berisi tautan publik percakapan AI yang sudah diperiksa agar bebas rahasia.
- [ ] Simpan screenshot fullscreen penggunaan agent. Ketentuan menyebut ScreenshotPenggunaanAgents untuk agent dan ScreenshotPenggunaanAi jika chat dan agent digunakan bersama. Untuk penggunaan keduanya, sertakan PenggunaanAI.txt dan folder ScreenshotPenggunaanAi.
- [ ] Kompres dengan nama WebDev_ToDoList_Moh. Ridwan Fanani.ZIP.

## 8. Indeks layar Google Stitch

Buka [Orbit di Google Stitch](https://stitch.withgoogle.com/projects/2677926491090682550) menggunakan akun yang memiliki akses. Pilih layar berdasarkan judul dan perangkat. ID membedakan layar dengan judul sama.

| No. | Perangkat | Judul di Stitch | ID layar |
|---|---|---|---|
| 1 | Desktop | Orbit — Landing Page | bab5ce22921442ea9285b8303b5de71b |
| 2 | Desktop | Orbit — Sign In | 4d7ced5f49794428b7cba87a43c2cc9b |
| 3 | Desktop | Orbit — Register | 9286986b1d1a4913b4377c0363c83277 |
| 4 | Desktop | Orbit — Overview | b16c3464ac2a4a49b21b1eb8694112b3 |
| 5 | Desktop | Orbit — All Tasks | ed4c3489ff314bd2950602d9e8574abe |
| 6 | Desktop | Orbit — Kanban Board | b16b787cac0b4ad2a81cb8d574de5f45 |
| 7 | Desktop | Orbit — Add Task Modal | 4c727a04c3f2435997ca42059ba642b1 |
| 8 | Desktop | Orbit — Task Detail Drawer | 80eb5dad61b74f05aecd0e294e3e8dc6 |
| 9 | Desktop | Orbit — Upcoming | b77c109148334b94abd78ac1b094fdf9 |
| 10 | Desktop | Orbit — Today | 91aaf4b6b0fc4816beeb86bfaf3bca6e |
| 11 | Desktop | Orbit — Completed | f536c1e619e04311ade7f98cc61b771a |
| 12 | Desktop | Orbit — Overdue | 32c5dac0aaa3445799556042d158adbe |
| 13 | Desktop | Orbit — Trash | 6b0ef08f76f649f5b25221244a6761af |
| 14 | Desktop | Orbit — Categories | 65a3c18468e44c6691e7532d8f67c2ab |
| 15 | Desktop | Orbit — Settings | 3628bb1b0b6c49649f2bd75e1a5c6c1c |
| 16 | Mobile | Orbit — Overview | f4e466e49d2b4a51aa00ab72d63b03f5 |
| 17 | Mobile | Orbit — All Tasks | 2031cfb80dfc4714b20c650fa3eb5aa8 |
| 18 | Mobile | Orbit — Add Task | ae166de4b1c7497faf182fffbd7c6d83 |

