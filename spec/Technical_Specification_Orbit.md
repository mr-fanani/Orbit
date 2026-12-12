# Orbit · Technical Specification v1.0

**Acuan** — [PRD Orbit v1.0](../PRD_Orbit.md) dan [Ketentuan tugas](../Ketentuan.txt)  
**Status** — Spesifikasi implementasi. Seluruh skenario di bawah merupakan target uji.  
**Audiens** — Pengembang frontend, backend, QA, dan penilai.

## 1. Tujuan dan keputusan

Pengguna dapat membuat tugas hanya dengan judul, menemukannya kembali setelah refresh, menyelesaikannya dari daftar, dan memulihkannya dari Trash. MySQL menyimpan keadaan yang berlaku untuk setiap akun.

| Keputusan yang disetujui | Perilaku v1 |
|---|---|
| D01 Autentikasi | Satu JWT di cookie HttpOnly, diperiksa terhadap `token_version`. |
| D02 Durasi | Login biasa 24 jam, Remember Me 30 hari, dihitung sejak penerbitan. |
| D03 Logout | Logout mencabut seluruh sesi akun pada semua perangkat. |
| D04 Demo | Ruang terisolasi 24 jam, pembersihan setiap jam, profil dan password hanya baca. |
| D05 Trash | Tidak ada penghapusan otomatis tugas di Trash. Kedaluwarsa akun demo menghapus seluruh ruang demo. |
| D06 Kanban | Load More per kolom, 20 kartu per halaman, drag hanya lintas status. |
| D07 Overview | Maksimal lima tugas per bagian, masing-masing memiliki View All. Statistik tanpa batas halaman. |
| D08 Subtask | Maksimal 50 per tugas, judul setelah trim 1–150 karakter. |
| D09 Zona waktu | Header `X-Timezone` berisi nama IANA dari perangkat. |
| D10 Lingkungan | Laragon untuk pengembangan. Windows Server 2019 dan Cloudflare Tunnel opsional. |

Rincian lain seperti batas request, aturan seri saat pengurutan, dan mekanisme retry adalah keputusan desain spesifikasi ini. Jika mockup berbeda, perilaku mengikuti PRD.

## 2. Scope dan out of scope

**Termasuk** — Landing, register, login, demo, logout, Settings, Overview, CRUD tugas, List, Kanban, pin, kategori, checklist, pencarian dan kombinasi filter, tampilan berdasarkan waktu, Completed, Trash, Undo, Restore, penghapusan permanen, 404, pengujian dan dokumentasi. UI berbahasa Inggris, tema gelap.

**Di luar v1** — Focus Mode, Pomodoro, Command Palette, AI, kalender penuh, tugas berulang, pengingat, analitik lanjutan, gamifikasi, kolaborasi, sinkronisasi offline, ekspor, login sosial, tema terang, pengurutan manual dalam kolom dan deployment wajib.

## 3. Arsitektur sistem

```text
React Router → feature UI → TanStack Query → HTTP /api/v1
Express → middleware → validator Zod → controller → service → Prisma → MySQL
Worker per jam → demoCleanup → Prisma → MySQL
```

- Browser mengelola interaksi, filter URL, draft dan cache sementara. Server menentukan identitas, kepemilikan, jam saat ini, status, timestamp dan agregat.
- Middleware menetapkan request ID, batas JSON, origin dan rate limit, memeriksa sesi privat dan CSRF, kemudian memvalidasi parameter. Controller menerjemahkan HTTP. Service menerapkan aturan bisnis dan transaksi. Global error handler membentuk respons konsisten.
- `shared` mengekspor skema dan tipe publik. Dilarang mengimpor Prisma, rahasia, atau konfigurasi server ke bundle browser.
- Gunakan satu origin melalui proxy Vite untuk `/api` saat pengembangan dan reverse proxy saat produksi. Jalankan worker sebagai satu proses terjadwal terpisah.

## 4. Stack dan dependensi

| Lapisan | Pilihan |
|---|---|
| Workspace | npm workspaces untuk `client`, `server`, `shared`, TypeScript strict, ESLint, Prettier, satu lockfile |
| Client | Vite, React, React Router, TanStack Query, React Hook Form, Zod, date-fns, dnd-kit |
| UI | Tailwind CSS, Aceternity UI gratis yang diadaptasi, Motion for React, Radix UI, Lucide React, Sonner, Geist Sans/Mono, clsx, tailwind-merge |
| Server | Node.js LTS, Express, Prisma ORM, MySQL InnoDB melalui Laragon, Zod, bcryptjs, jsonwebtoken, cookie-parser, Helmet, CORS, express-rate-limit, dotenv, Pino |
| Uji | Vitest, React Testing Library, Supertest, Playwright, Lighthouse |

Kunci versi Node di `.nvmrc` dan `engines`, pin versi paket melalui `package-lock.json` saat bootstrap. Verifikasi MySQL mendukung CHECK dan transaksi. Gunakan `Intl.DateTimeFormat` dengan zona eksplisit untuk tanggal lokal.

## 5. File yang dibuat atau diubah

Proyek awal berisi PRD, ketentuan, dan direktori `spec/`. Dokumen ini adalah satu-satunya file yang dibuat pada tahap spesifikasi. Pertahankan kedua sumber asli. Berikut manifest implementasi mendatang. Kurung kurawal menyatakan satu file per pilihan.

| Aksi | Path | Tanggung jawab |
|---|---|---|
| Buat | `package.json`, `package-lock.json`, `.nvmrc`, `tsconfig.base.json`, `eslint.config.js`, `.prettierrc`, `.gitignore`, `.env.example` | Workspace, skrip, versi, pengecualian rahasia dan konfigurasi contoh |
| Buat | `{client,server,shared}/{package.json,tsconfig.json}` | Build dan dependensi per paket |
| Buat | `shared/src/schemas/{auth,task,category,subtask,query,response}.ts`, `shared/src/{types,index}.ts` | Skema request dan DTO publik |
| Buat | `server/prisma/schema.prisma`, `server/prisma/migrations/<timestamp>_init/migration.sql`, `server/prisma/seed.ts` | Model, indeks, constraint, seed dev yang aman diulang |
| Buat | `server/src/{app,server}.ts`, `server/src/config/{env,prisma,logger}.ts` | App dapat diimpor Supertest tanpa listen, bootstrap dan shutdown |
| Buat | `server/src/middleware/{auth,csrf,validate,timezone,rateLimit,errorHandler}.ts` | Kebijakan HTTP lintas modul |
| Buat | `server/src/routes/index.ts`, `server/src/{routes,controllers,services}/{auth,tasks,categories,subtasks,trash,dashboard,health}.ts` | Registrasi rute, adapter HTTP dan operasi domain |
| Buat | `server/src/utils/{jwt,localClock,taskFilters,pagination,errors,idempotency}.ts`, `server/src/jobs/demoCleanup.ts` | Kebijakan bersama dan worker |
| Buat | `client/index.html`, `client/vite.config.ts`, `client/src/{main,App}.tsx`, `client/src/routes/{router,RequireSession}.tsx` | Proxy, provider, rute lazy dan guard |
| Buat | `client/src/pages/{Landing,Login,Register,Overview,Tasks,Today,Upcoming,Overdue,Completed,Category,Trash,Settings,NotFound}.tsx` | Komposisi halaman |
| Buat | `client/src/components/ui/{Button,Modal,Tabs,Sheet}.tsx`, `client/src/components/common/{Feedback,ConfirmDialog}.tsx` | Primitif, fokus, skeleton, empty dan Retry |
| Buat | `client/src/components/layout/{AppShell,Sidebar,MobileDock,AuthLayout}.tsx`, `client/src/components/landing/{Navbar,Hero,Features,HowItWorks,FAQ,Footer}.tsx` | Layout responsif dan landing |
| Buat | `client/src/features/tasks/{TaskForm,TaskList,TaskRow,TaskDrawer,TaskFilters,KanbanBoard,KanbanColumn}.tsx` | Form, daftar, detail, filter dan drag |
| Buat | `client/src/features/{auth/AuthForm,dashboard/OverviewCards,categories/CategoryManager,subtasks/Checklist,trash/TrashList,settings/ProfileForm,settings/PasswordForm}.tsx` | UI per fitur |
| Buat | `client/src/features/{auth,dashboard,tasks,categories,subtasks,trash,settings}/queries.ts` | Query, mutation dan invalidasi |
| Buat | `client/src/services/http.ts`, `client/src/lib/{queryClient,queryKeys,cn}.ts`, `client/src/hooks/{useLocalClock,useTaskParams}.ts`, `client/src/types/ui.ts` | Transport, cache, URL dan jam |
| Buat | `client/src/styles/globals.css`, `client/src/assets/orbit.svg` | Token visual dan logo |
| Buat | `server/tests/{auth,tasks,categories,subtasks,trash,dashboard,isolation,health}.test.ts`, `server/tests/localClock.test.ts`, `client/src/features/tasks/{TaskForm,KanbanBoard}.test.tsx` | Integrasi API, unit dan komponen |
| Buat | `playwright.config.ts`, `e2e/{auth,tasks,organize,trash,demo,responsive}.spec.ts` | Alur lintas halaman |
| Buat | `README.md`, `docs/{api.md,verification.md,screenshots/}`, `github.txt` | Cara menjalankan, kontrak, bukti uji, URL publik |

## 6. Skema data dan integritas

Semua tabel domain memiliki `id VARCHAR(30) PRIMARY KEY` CUID dari Prisma, `created_at DATETIME(3)` dan `updated_at DATETIME(3)` UTC. Gunakan `utf8mb4`. Kolom wajib kecuali bertanda `?`. Petakan camelCase ke snake_case melalui Prisma.

| Tabel | Kolom domain | Relasi dan constraint |
|---|---|---|
| users | name VARCHAR(80), email VARCHAR(254), password_hash VARCHAR(255), is_demo BOOL default false, demo_expires_at DATETIME(3)?, token_version INT default 0 | UNIQUE(email), indeks (is_demo, demo_expires_at), expiry wajib untuk demo |
| categories | user_id FK, name VARCHAR(40), color CHAR(7), icon VARCHAR(40) | users 1:N, ON DELETE CASCADE, UNIQUE(user_id,name) |
| tasks | user_id FK, category_id FK?, title VARCHAR(150), description TEXT?, status ENUM default TODO, priority ENUM default NONE, due_date DATE?, due_time TIME?, is_pinned BOOL default false, completed_at DATETIME(3)?, deleted_at DATETIME(3)? | users 1:N CASCADE, categories 1:N SET NULL |
| subtasks | task_id FK, title VARCHAR(150), is_completed BOOL default false, position INT | tasks 1:N CASCADE saat hard delete, INDEX(task_id,position) |

Indeks `tasks` mengikuti urutan kolom `(user_id,deleted_at,status)`, `(user_id,deleted_at,due_date)`, `(user_id,category_id)` dan `(user_id,priority)`. Terapkan CHECK agar jam memerlukan tanggal dan `completed_at IS NOT NULL` tepat ketika status COMPLETED. FK memakai tipe yang sama dengan PK.

**Tambahan teknis untuk AC21** — Tabel internal `creation_keys` memakai kolom umum di atas, `user_id` FK CASCADE, `request_key CHAR(36)`, `operation VARCHAR(80)`, `payload_hash CHAR(64)`, `resource_id VARCHAR(30)` dan UNIQUE(user_id,request_key). Simpan hasil identifikasi pembuatan tugas, kategori, dan subtask dalam transaksi yang sama dengan resource. Simpan sampai akun dihapus agar retry setelah hard delete tidak membuat ulang data. Jangan simpan isi draft atau password. Tabel ini menambah kebutuhan penyimpanan seiring jumlah operasi.

- Normalisasi email dengan trim dan lowercase. Nama kategori unik tanpa membedakan kapital setelah trim. Constraint DB menjadi penentu akhir untuk request bersamaan.
- Kunci baris induk saat menghitung dan menambah subtask. Gunakan posisi mulai 0, berikutnya `max(position)+1`. Celah setelah penghapusan diperbolehkan. Urutkan posisi lalu ID.
- Periksa kategori terhadap pengguna dalam transaksi penulisan tugas. Penghapusan kategori juga mengosongkan kategori tugas di Trash. Hapus demo berikut semua turunannya secara transaksional.
- Simpan DATE/TIME sebagai nilai kalender dan jam dinding. Adapter Prisma membaca dan menulis komponen literal melalui UTC tanpa menggeser tanggal karena zona proses. Gunakan koneksi DB UTC untuk audit.

## 7. Interface publik dan validasi

```ts
type Id = string
type Instant = string // ISO 8601 UTC dengan sufiks Z
type Status = 'TODO' | 'IN_PROGRESS' | 'COMPLETED'
type Priority = 'HIGH' | 'MEDIUM' | 'LOW' | 'NONE'
type Audit = { id: Id, createdAt: Instant, updatedAt: Instant }
type User = Audit & { name: string, email: string, isDemo: boolean, demoExpiresAt: Instant | null }
type CategoryInput = { name: string, color: string, icon: string }
type Category = Audit & CategoryInput
type SubtaskInput = { title: string, isCompleted?: boolean }
type Subtask = Audit & Required<SubtaskInput> & { taskId: Id, position: number }
type TaskFields = {
  title: string
  description: string | null
  dueDate: string | null // YYYY-MM-DD
  dueTime: string | null // HH:mm
  categoryId: Id | null
  status: Status
  priority: Priority
  isPinned: boolean
}
type CreateTask = Pick<TaskFields, 'title'> & Partial<Omit<TaskFields, 'title'>> &
  { subtasks?: SubtaskInput[] }
type UpdateTask = Partial<TaskFields>
type Task = Audit & TaskFields & {
  completedAt: Instant | null
  deletedAt: Instant | null
  subtasks: Subtask[]
  isOverdue: boolean
}
type Session = { user: User, expiresAt: Instant }
type Dashboard = {
  todayTotal: number, todayCompleted: number, overdueTotal: number
  dailyProgress: number | null
  today: Task[], highPriority: Task[], upcoming: Task[]
}
type Meta = { page: number, limit: number, total: number, totalPages: number }
type Ok<T> = { success: true, message: string, data: T }
type Page<T> = Ok<T[]> & { meta: Meta }
type Failure = { success: false, message: string, errors: { field: string, message: string }[] }
```

Zod menolak properti asing, ID non-CUID dan PATCH kosong. Klien dan server menghitung panjang teks dalam Unicode code point setelah trim, kecuali password yang dihitung dalam byte UTF-8 tanpa trim. Validasi PATCH terhadap hasil penggabungan dengan data lama. Field absen dipertahankan, `null` menghapus nilai nullable.

| Input | Aturan |
|---|---|
| Register | `name` 2–80, email valid maksimal 254, password 8–72 byte, `confirmPassword` identik. Login memakai email dan password, `rememberMe` boolean default false. |
| Task | Title 1–150, description maksimal 5.000, kosong menjadi null. Default description, categoryId, dueDate, dueTime null, TODO, NONE, isPinned false, subtasks []. |
| Deadline | Tanggal kalender valid, jam 00:00–23:59. Menghapus tanggal tanpa mengirim jam ikut menghapus jam. Jam non-null dengan tanggal null menghasilkan 422. |
| Kategori | Nama 1–40, color `#RRGGBB`, icon dari daftar Lucide bersama, minimal `User`, `GraduationCap`, `Briefcase`, `Code`, `Tag`. |
| Subtask | Title 1–150, isCompleted default false. Maksimal 50 termasuk saat membuat tugas beserta checklist. |

## 8. Kontrak REST API

### 8.1 Aturan transport

Prefiks `/api/v1`. JSON UTF-8, request dengan body memakai `Content-Type: application/json`. Kirim cookies dengan credentials. Klien menyertakan `X-Timezone` untuk semua request. Wajib pada `POST /auth/demo`, `GET /dashboard`, seluruh `/tasks` dan `/trash`. Header wajib yang hilang atau zona tidak valid menghasilkan 422 dengan field `X-Timezone`. Contoh `Asia/Jakarta`. Semua mutasi mengikuti bagian 9. Semua endpoint privat kecuali yang ditandai publik.

Kolom hasil menyatakan status dan tipe `data` dalam `Ok<T>`, kecuali `Page<T>` yang merupakan envelope lengkap. `—` berarti tanpa body. `:id` menunjuk resource pada segmen sebelumnya. Hasil Task selalu memuat checklist terurut. Resolusi nama kategori memakai cache `GET /categories`.

| Method | Path | Body atau query | Hasil |
|---|---|---|---|
| POST | /auth/register | Publik, `{name,email,password,confirmPassword}` | 201 User, tanpa sesi |
| POST | /auth/login | Publik, `{email,password,rememberMe?}` | 200 Session + Set-Cookie |
| POST | /auth/demo | Publik, — | 201 Session + Set-Cookie |
| GET | /auth/me | — | 200 Session |
| POST | /auth/logout | — | 200 null, hapus cookie |
| PATCH | /auth/profile | `{name}` | 200 User |
| PATCH | /auth/password | `{currentPassword,newPassword,confirmPassword}` | 200 null, hapus cookie dan arahkan ke Sign In |
| GET | /health | Publik, — | 200 `{status:"ok"}` bila DB tersedia, 500 jika gagal |
| GET | /dashboard | — | 200 Dashboard |
| GET | /tasks | Query bagian 8.2 | 200 Page<Task> |
| POST | /tasks | CreateTask, key wajib | 201 Task |
| GET | /tasks/:id | — | 200 Task di luar Trash |
| PATCH | /tasks/:id | UpdateTask | 200 Task |
| PATCH | /tasks/:id/status | `{status:Status}` | 200 Task |
| PATCH | /tasks/:id/pin | `{isPinned:boolean}` | 200 Task |
| DELETE | /tasks/:id | — | 200 Task dengan deletedAt |
| PATCH | /tasks/:id/restore | — | 200 Task dengan deletedAt null |
| DELETE | /tasks/:id/permanent | — | 200 `{id}` |
| GET | /trash | page, limit | 200 Page<Task>, deletedAt DESC lalu id ASC |
| DELETE | /trash | — | 200 `{deletedCount:number}`, seluruh halaman |
| GET | /categories | — | 200 Category[] menurut nama |
| POST | /categories | CategoryInput, key wajib | 201 Category |
| PATCH | /categories/:id | Partial<CategoryInput> | 200 Category |
| DELETE | /categories/:id | — | 200 `{id}` |
| GET | /tasks/:id/subtasks | — | 200 Subtask[] |
| POST | /tasks/:id/subtasks | SubtaskInput, key wajib | 201 Subtask |
| PATCH | /subtasks/:id | Partial<SubtaskInput> | 200 Subtask |
| DELETE | /subtasks/:id | — | 200 `{id}` |

**Retry pembuatan** — Buat `Idempotency-Key` UUID v4 saat submit pertama untuk tiga POST bertanda key. Pertahankan untuk retry payload sama. Hash SHA-256 atas operasi, path konkret dan JSON tervalidasi dengan urutan properti stabil. Key sama dan isi sama mengembalikan 200 dengan resource yang sudah ada setelah memeriksa akses. Jika target sudah dihapus atau isi berbeda, kembalikan 409. Key hilang atau salah format menghasilkan 422. Jika dua transaksi berebut key, rollback transaksi yang kalah dan baca ulang hasil pemenang. Draft yang diubah merupakan operasi baru. Jangan retry otomatis POST autentikasi.

### 8.2 Filter, pengurutan, dan pagination

| Parameter | Nilai dan default |
|---|---|
| view | `all` (default), `today`, `upcoming`, `overdue`, `completed`, `highPriority` |
| search | Trim, maksimal 150 karakter, substring literal case-insensitive dalam title atau description. Kosong diabaikan. |
| status, priority | Masing-masing satu nilai enum |
| categoryId | CUID milik akun atau literal `uncategorized` untuk NULL |
| pinned, dueDate | Literal `true` atau `false`, tanggal tepat YYYY-MM-DD |
| sortBy | `createdAt`, `dueDate`, `priority`, `title`, `completedAt` |
| order | `asc` atau `desc`. Default desc untuk createdAt, completedAt dan priority, asc untuk lainnya. |
| page, limit | Integer mulai 1, default 1 dan 20, limit maksimal 100 |

Gabungkan filter dengan AND setelah membatasi pemilik dan mengeluarkan Trash. Tolak parameter tak dikenal, berulang atau tidak valid dengan 422. Gunakan allowlist untuk kolom sort dan parameter terikat untuk nilai. Escape wildcard pencarian. Hitung total dan halaman dalam snapshot DB yang sama dengan hasil. `totalPages = ceil(total / limit)`. Halaman di luar rentang mengembalikan 200 dengan array kosong.

Urutan default All dan Category memakai createdAt desc, Completed memakai completedAt desc, view berbasis deadline dan highPriority memakai dueDate asc. Upcoming selalu mengelompokkan tanggal secara kronologis. Dalam setiap grup atau kolom, pin lebih dulu, lalu sort pilihan, akhirnya id asc. Pada Completed, pin mendahului urutan selesai terbaru. Deadline tanpa tanggal selalu terakhir dalam kelompok pin yang sama, jam kosong setelah jam eksplisit pada tanggal sama. Prioritas desc berarti HIGH, MEDIUM, LOW, NONE. Terapkan urutan sebelum pagination.

```http
GET /api/v1/tasks?view=all&search=react&status=TODO&priority=HIGH&sortBy=dueDate&order=asc&page=1&limit=20
X-Timezone: Asia/Jakarta
```

```json
{"success":true,"message":"Tasks retrieved.","data":[],"meta":{"page":1,"limit":20,"total":0,"totalPages":0}}
```

```json
{"success":false,"message":"Validation failed.","errors":[{"field":"title","message":"Task title is required."}]}
```

## 9. Autentikasi dan otorisasi

1. Buat pengguna dan kategori Personal, Education, Work, Development, Other dalam satu transaksi. Hash password dengan bcryptjs. Jangan mengembalikan hash atau token_version. Registrasi sukses menuju Sign In.
2. Login memverifikasi password dan menolak kredensial salah dengan pesan yang sama, `Invalid email or password.` JWT memuat sub, ver, iat, exp. Verifikasi signature dengan algoritme tetap, expiry, keberadaan user, versi dan expiry demo pada setiap request privat. Cookie `orbit_session` memakai HttpOnly, SameSite=Lax, Path=/, tanpa Domain, Secure di produksi, Max-Age sesuai D02 atau sisa D04. Tanpa refresh token.
3. Untuk mutasi termasuk login, wajibkan Origin yang cocok persis dengan konfigurasi dan header khusus `X-Orbit-Request: 1`. Tolak jika salah atau absen. CORS hanya mengizinkan origin terdaftar dengan credentials dan header yang digunakan. Tangani preflight sebelum guard. GET bebas efek samping.
4. Semua query privat memakai identitas sesi. Periksa kepemilikan subtask melalui task induk. Mutasi menyertakan syarat pemilik dan keadaan Trash dalam transaksi. Jangan menerima `userId` atau `user_id` dari body. Resource asing menghasilkan 404.
5. Logout menaikkan token_version secara atomik. Password baru mengikuti aturan registrasi, wajib verifikasi password lama, simpan hash baru dan naikkan versi dalam satu transaksi. Hapus cookie, bersihkan seluruh cache privat. Perangkat lain ditolak pada request berikutnya.
6. Try Demo membuat user baru dengan identitas acak, password acak yang di-hash, lima kategori dan contoh relatif terhadap hari lokal. Larang login biasa untuk akun demo, tolak PATCH profil/password dengan 403. Worker setiap jam menghapus akun demo dengan expiry ≤ now UTC. Sesi langsung ditolak saat kedaluwarsa meskipun worker tertunda.

## 10. Frontend, navigasi dan state

| Rute | Perilaku |
|---|---|
| `/` | Navbar, hero “Organize your tasks. Find your focus.”, Get Started Free ke register, Try Demo ke Overview, enam contoh fitur, tiga tahap penggunaan, FAQ dan footer sesuai PRD bagian 4. |
| `/login`, `/register` | Layout desktop 55/45, prioritaskan form pada ponsel. Login menyediakan toggle password, Remember Me, Register dan Try Demo. |
| `/app` | Overview 65/35, sapaan, tanggal, Add Task, tiga kartu angka, satu progress ring dan tiga daftar. |
| `/app/tasks` | All Tasks, List default dan tab Kanban. Baris berisi checkbox, judul, progres, kategori, prioritas, deadline, pin dan menu. |
| `/app/today`, `/app/upcoming`, `/app/overdue`, `/app/completed` | Gunakan view sesuai segmen terakhir. |
| `/app/categories/:id` | Filter categoryId, tampilkan 404 untuk kategori tak tersedia. |
| `/app/trash` | Restore, Delete Permanently dan Empty Trash. Dua tindakan permanen memerlukan konfirmasi. |
| `/app/settings` | Nama, email hanya baca, ganti password, kelola kategori dan logout. |
| `*` | 404 dengan navigasi kembali. |

- Guard seluruh `/app` melalui `/auth/me` sebelum merender konten privat. Tambahkan `?task=<id>` melalui push dengan mempertahankan query dan scroll. Detail 440 px menampilkan semua kolom dan timestamp. Back menutup panel. Untuk URL langsung, buat entri dasar tanpa task dengan replace lalu push detail sekali. Checkbox tidak memicu navigasi.
- Simpan search, filter, sort, mode dan halaman di URL. Debounce 300 ms, Clear langsung, reset page ke 1 saat filter atau sort berubah. Batalkan request usang. Query key mencakup user ID, zona, view, filter, sort, kolom dan pagination. Jangan menyimpan data privat di localStorage.
- Kanban menjalankan tiga infinite query dengan status masing-masing. Filter status membatasi kolom yang dimuat. Load More hanya mengubah halaman kolom tersebut. Saat drag, simpan snapshot, batalkan refetch terkait, pindahkan kartu sementara dan nonaktifkan mutasi kedua kartu itu. Sukses memuat ulang kolom asal dan tujuan dari halaman pertama. Gagal mengembalikan snapshot serta Retry. Menu status mendukung keyboard dan sentuhan.
- Form membuka fokus Title. Enter pada judul menyimpan tugas sederhana. Kunci submit selama pending. Setelah sukses tutup, tampilkan toast dan tautan detail jika hasil tersembunyi filter. Setelah mutasi, invalidasi detail, daftar, kolom, Trash, kategori dan dashboard yang terdampak. Jika halaman terakhir kosong, kembali ke halaman sebelumnya.
- Sidebar desktop 256/72 px, tablet ringkas, ponsel memakai dock Overview, Tasks, Add, Today, Menu, form bottom sheet, detail fullscreen, statistik dua kolom dan Kanban scroll horizontal. Gunakan token PRD bagian 4, Geist Mono untuk angka, label dan ikon prioritas, transisi 150–300 ms serta reduced motion. Sediakan fokus terlihat, focus trap, Escape, pengembalian fokus, label ikon, target sentuh ≥44 px, skeleton, empty dan error state.

## 11. Aturan bisnis dan aliran data

### Waktu dan Overview

Ambil satu instant server per request. Konversi dengan zona perangkat menjadi tanggal `D` dan jam lokal `T` hingga detik. Bandingkan jam deadline dengan detik 00. Tugas aktif berarti TODO atau IN_PROGRESS di luar Trash. Semua view selain Trash mensyaratkan deletedAt null.

| View | Predikat |
|---|---|
| all | Semua status, termasuk tanpa deadline |
| today | dueDate = D, termasuk COMPLETED |
| upcoming | Aktif dan dueDate > D |
| overdue | Aktif dan (dueDate < D atau dueDate = D dengan dueTime terisi dan T > dueTime) |
| completed | status = COMPLETED |
| highPriority | Aktif dan priority = HIGH, termasuk tanpa tanggal |

Tepat pukul 09:00:00 tugas pukul 09:00 belum terlambat. Pukul 09:00:01 tugas masuk Today dan Overdue. Tanpa jam, batasnya awal hari berikutnya. Nilai lokal mengikuti jam dinding perangkat saat berpindah zona. Saat perubahan DST gunakan perbandingan jam dinding yang sama di semua view. Refetch saat melewati batas waktu yang diketahui, setiap menit sebagai cadangan, saat tengah malam lokal, saat tab aktif kembali atau zona berubah.

Dashboard menggunakan snapshot konsisten. Hitung todayTotal, todayCompleted dan overdueTotal sebelum limit. `dailyProgress = round(1000 × todayCompleted / todayTotal) / 10`. Jika penyebut nol, kirim null dan tampilkan “No tasks scheduled for today” serta Add Task. Ambil lima teratas tiap view today, highPriority dan upcoming. View All menuju `/app/today`, `/app/tasks?view=highPriority` dan `/app/upcoming` dengan predikat identik.

### Mutasi

- Buat tugas dan checklist dalam satu transaksi. Semua jalur perubahan status memakai fungsi yang sama. Masuk COMPLETED saat dibuat atau dari status aktif mengisi completedAt UTC. Menulis COMPLETED kembali mempertahankan timestamp. Keluar menuju TODO atau IN_PROGRESS mengosongkannya. Checkbox buka kembali selalu memilih TODO.
- Hitung progres checklist dari jumlah selesai dibagi total dikali 100. Sembunyikan jika kosong. Saat subtask terakhir dicentang pada induk aktif, tawarkan penyelesaian. Hanya persetujuan yang memicu PATCH status.
- Soft delete mengisi deletedAt tanpa mengubah status, completedAt, pin atau checklist. Undo dan Restore menggunakan endpoint restore yang sama. Hapus permanen menghapus checklist melalui FK. Empty Trash memakai satu DELETE dengan syarat user sesi dan deletedAt terisi. Tidak ada batas umur Trash pada akun biasa.
- Untuk perubahan bersamaan pada tugas, kunci baris, baca ulang, terapkan hanya field yang dikirim. Penulisan terakhir menang untuk field yang sama. Mutasi biasa terhadap tugas yang sudah masuk Trash ditolak.

## 12. Edge cases dan penanganan error

Semua kegagalan memakai Failure. Gunakan `errors: []` bila tidak terikat field. Untuk checklist gunakan path seperti `subtasks.2.title`. Pesan UI dalam bahasa Inggris.

| Kondisi | Respons dan pemulihan |
|---|---|
| JSON rusak | 400, hentikan sebelum service. |
| Sesi hilang, kedaluwarsa atau versi dicabut | 401, batalkan query, hapus cache dan arahkan ke login. Pada login salah tetap di form dengan pesan generik. |
| CSRF gagal, password lama salah atau demo mengubah profil | 403, jangan ubah data. Tampilkan alasan yang sesuai. |
| ID valid asing, tidak ada, induk di Trash pada akses biasa | 404 tanpa membedakan pemilik. Tutup panel usang dan muat ulang daftar. |
| Email atau kategori duplikat, key konflik, restore/permanent pada tugas di luar Trash, batas 50 terlampaui karena balapan | 409, refresh state terkait dan pertahankan draft. |
| Input atau query invalid, termasuk array awal >50 | 422, tampilkan pesan di dekat field dan fokuskan kesalahan pertama. |
| Terlalu banyak request | 429 dan Retry-After. Nonaktifkan retry hingga jeda berakhir. |
| Server atau DB gagal | 500 generik, rollback transaksi, catat request ID. Jangan bocorkan detail internal. |
| Offline, timeout atau respons hilang | Simpan draft selama form terbuka. Retry pembuatan dengan key lama. Untuk aksi lain baca ulang keadaan server sebelum mengulang agar hasil yang sudah tersimpan tidak ditimpa. |
| Logout gagal karena jaringan | Sembunyikan data lokal, tawarkan Retry dan jangan nyatakan sesi berhasil dicabut sebelum konfirmasi server. |
| Kategori dihapus saat form terbuka | Tolak ID usang dengan 404, muat ulang kategori, pertahankan input lain dan minta pilihan baru. |
| Trash kosong atau konfirmasi dibatalkan | Empty Trash pada data kosong mengembalikan deletedCount 0. Pembatalan tidak mengirim request. |

## 13. Keamanan dan performa

- Pasang Helmet, batasi JSON 128 KiB (413 jika lebih), batasi login/register/demo secara gabungan 10 request per IP per 15 menit sebagai nilai awal yang dapat dikonfigurasi. Percayai hanya proxy yang dikonfigurasi. Redaksi cookie, header otorisasi, token dan seluruh field password dari log.
- Kirim `Cache-Control: no-store` untuk respons privat. Saat logout sukses hapus cache, beri tahu tab lain melalui BroadcastChannel dan replace ke landing. Saat pageshow dari cache browser, tutupi konten sampai sesi tervalidasi kembali.
- Gunakan select eksplisit, batch checklist per halaman, hindari query per kartu. Uji indeks dengan EXPLAIN pada data representatif. Ukur pencarian substring terpisah karena pemindaian teks dapat mahal.
- Split bundle per rute, lazy-load animasi berat, optimalkan gambar. Target Lighthouse Performance ≥90 untuk build produksi. Catat URL, perangkat, versi, kondisi, dan skor aktual di `docs/verification.md`.

## 14. Acceptance criteria · Given–When–Then

Gunakan dua akun terpisah A dan B, fixture terkontrol dan jam server yang dapat dibekukan. Setiap baris adalah satu skenario yang dapat diuji mandiri.

| ID | Given | When | Then |
|---|---|---|---|
| AC01 | Email baru dan data valid | Register dikirim | 201, lima kategori terbentuk dan Sign In terbuka tanpa sesi. |
| AC02 | Akun terdaftar | Login benar | Cookie tersimpan, Overview terbuka dan me mengembalikan akun tersebut. |
| AC03 | Email tidak dikenal atau password salah | Login dikirim | Kedua kasus menghasilkan 401 dan pesan identik tanpa cookie baru. |
| AC04 | A membuka Add Task | A mengisi hanya Title lalu Enter | Satu tugas TODO, NONE, tanpa deadline muncul dan form tertutup. |
| AC05 | Tugas tersimpan | Halaman dimuat ulang | GET mengembalikan ID dan judul yang sama dari MySQL. |
| AC06 | Detail tugas terbuka | A mengubah judul dan deadline lalu refresh | Nilai baru tetap terlihat pada ID yang sama. |
| AC07 | Satu tugas Today aktif | Checkbox dicentang lalu status COMPLETED dikirim ulang | completedAt tetap sama, Today selesai naik satu kali dan tugas ada di Completed. |
| AC08 | Tugas Today selesai dan lewat jam | Checkbox dibuka kembali | TODO, completedAt null, ringkasan turun satu dan tugas kembali ke Overdue. |
| AC09 | Tugas Today memiliki checklist | A menghapus lalu memilih Undo | Statistik turun saat dihapus lalu pulih, ID dan checklist tetap sama. |
| AC10 | Tugas selesai berada di Trash | A memilih Restore | Status, completedAt dan checklist kembali, tugas hilang dari Trash. |
| AC11 | A memiliki dua tugas Trash dan satu aktif, B memiliki satu di Trash | A membatalkan lalu mengonfirmasi Delete Permanently satu tugas dan mengonfirmasi Empty Trash | Pembatalan tanpa efek, kedua tugas Trash A beserta checklist hilang, tugas aktif A dan data B utuh. |
| AC12 | Kartu TODO terlihat | Drag ke IN_PROGRESS berhasil lalu refresh, kemudian drag ke COMPLETED gagal 500 | Setelah refresh kartu di IN_PROGRESS, kegagalan mengembalikan kartu ke sana dan menampilkan Retry. |
| AC13 | Ada kecocokan di judul dan deskripsi lintas kategori | A mengetik pencarian dan menggabungkan status, kategori, priority, tanggal dan pin | Setelah 300 ms hanya irisan yang sesuai tampil. Clear menghapus pencarian. |
| AC14 | 21 hasil dengan deadline seri dan kosong, limit 20 | Urutkan deadline asc, buka halaman kedua, ubah filter | Halaman berisi 20 lalu 1 tanpa ID ganda, deadline kosong terakhir dalam grup, filter kembali ke halaman 1. |
| AC15 | Nama kategori belum dipakai | A membuat lalu mengedit nama, ikon dan warna | Setelah refresh kategori yang sama menampilkan ketiga nilai baru. |
| AC16 | Kategori terhubung ke tugas aktif dan Trash | A menghapus kategori lalu memulihkan tugas Trash | Kedua tugas tetap ada dan Uncategorized. |
| AC17 | Lima subtask belum selesai | A mencentang tiga lalu dua sisanya | Progres 60% lalu 100%, induk tetap aktif hingga tawaran disetujui. |
| AC18 | Dua tugas satu grup dengan tanggal pembuatan berbeda | Pin tugas lama, urutkan terbaru, refresh | Tugas lama tetap paling atas dan isPinned true. |
| AC19 | Asia/Jakarta, tugas hari ini pukul 09:00, tugas tanpa jam, tanpa tanggal dan selesai | Jam bergerak dari 09:00:00 ke 09:00:01 lalu tengah malam | Hanya tugas berjam terlambat setelah satu detik. Tengah malam menambah tugas tanpa jam. Tanpa tanggal dan selesai tidak pernah overdue. |
| AC20 | A memiliki tugas, kategori, subtask dan Trash | B mencoba GET dan mutasi ID A serta membaca dan mengosongkan Trash | Akses ID asing 404, koleksi B tidak berisi data A dan seluruh data A utuh. |
| AC21 | POST tugas sudah commit tetapi respons terputus | A mencoba submit ganda lalu memilih Retry | Submit pending terkunci, draft bertahan, retry memakai key sama dan menghasilkan satu baris DB. |
| AC22 | Viewport 360, 390, 768 dan 1440 px | Jalankan create, read, update, delete di setiap ukuran | Semua aksi dapat dijangkau tanpa kontrol terpotong atau scroll horizontal halaman. |
| AC23 | A login di dua perangkat | A logout di satu perangkat, menekan Back dan memakai cookie lama di perangkat kedua | Landing tampil, data privat tidak muncul kembali dan sesi lama menghasilkan 401. |
| AC24 | Pengunjung di landing atau login | Pilih Try Demo | Overview terbuka dengan contoh relatif terhadap hari lokal, profil dan password terkunci. |
| AC25 | Dua konteks browser membuat demo | Demo pertama mengubah tugas lalu keduanya refresh | ID pengguna berbeda dan perubahan hanya terlihat di demo pertama. |

### Skenario tambahan

| ID | Given | When | Then |
|---|---|---|---|
| AT01 | Delapan tugas Today, tiga selesai, ditambah satu tugas Today di Trash | Buka Overview lalu View All | Ring 37.5%, angka 3 dari 8, daftar maksimal lima, View All memuat delapan. |
| AT02 | Tidak ada tugas Today | Buka Overview | dailyProgress null, pesan kosong dan Add Task tampil tanpa NaN. |
| AT03 | Login biasa dan Remember Me diterbitkan pada saat sama | Jam mencapai 24 jam lalu 30 hari | Sesi biasa ditolak sejak 24 jam, Remember Me ditolak sejak 30 hari. |
| AT04 | Demo mencapai umur 24 jam | Akses me sebelum worker lalu jalankan worker dua kali | Akses 401, seluruh data demo dihapus sekali dan akun biasa utuh. |
| AT05 | A memiliki dua sesi | Ganti nama lalu ganti password dengan password lama valid | Nama bertahan, kedua sesi dicabut, hanya password baru diterima. |
| AT06 | Tugas memiliki 49 subtask | Dua penambahan berbeda dikirim bersamaan | Satu 201 dan satu 409, total 50 dengan posisi berbeda. |
| AT07 | TODO dan IN_PROGRESS masing-masing berisi 21 kartu | Load More pada TODO lalu pindahkan satu kartu melalui menu keyboard | Hanya TODO memuat halaman kedua sebelum pindah, status baru persisten setelah refresh. |
| AT08 | Daftar terfilter dan sudah digulir | Buka judul lalu tekan Back | Panel tertutup, filter dan posisi kembali. Klik checkbox tidak membuka panel. |
| AT09 | Sesi aktif | Kirim mutasi tanpa header CSRF lalu request tugas dengan zona invalid dan header CSRF valid | Mutasi ditolak 403, zona invalid 422 dan DB tidak berubah. |
| AT10 | Tugas di Trash akun biasa selama 90 hari | Worker berjalan dan A memulihkan tugas | Restore masih berhasil beserta checklist. |
| AT11 | Form berisi judul spasi atau jam tanpa tanggal | Submit melalui UI lalu uji langsung API | Pesan dekat field, API 422 dan tidak ada tugas baru. |

## 15. Strategi uji

| Lapisan | Cakupan dan bukti |
|---|---|
| Vitest | Jam terkontrol, beda zona dengan tanggal berbeda pada instant sama, DST, transisi status, persentase, pin, validasi batas dan panjang byte UTF-8. |
| React Testing Library | Fokus, keyboard, debounce dengan fake timer, form pending, error, rollback dan pemulihan fokus. |
| Supertest + MySQL uji | Migration bersih, fixture A/B, cookie agent terpisah, kontrak semua endpoint, ownership, transaksi paralel, cascade, replay key, rate limit dan cleanup. Periksa DB setelah mutasi. |
| Playwright | Alur AC01–AC25 dan AT terkait UI, browser context terisolasi, viewport AC22, intercept kegagalan, refresh dan Back. |
| Lighthouse dan QA manual | Build produksi landing dan Overview dengan sesi uji, aksesibilitas keyboard, reduced motion, screenshot desktop dan mobile. |

Gunakan DATABASE_URL uji terpisah dan tolak reset jika basis data bukan lingkungan uji. Jalankan lint, typecheck, unit, integrasi, build dan E2E. Simpan hasil per ID, commit, lingkungan dan bukti kegagalan tanpa rahasia.

## 16. Urutan implementasi dan Definition of Done

1. Inisialisasi workspace, versi, skrip dan env. Dokumentasikan `DATABASE_URL`, `JWT_SECRET`, `APP_ORIGIN`, `PORT` dan `NODE_ENV` tanpa nilai rahasia. Siapkan migration, seed dan shared schemas.
2. Bangun auth, middleware, worker, isolasi akun dan kontrak CRUD. Luluskan uji integrasi kepemilikan sebelum menghubungkan UI.
3. Buat design system sesuai PRD bagian 4 dan referensi Stitch bagian 8. Implementasikan guard, auth, shell, daftar, detail dan Overview.
4. Hubungkan kategori, subtask, filter, pagination, pin, Trash dan Kanban. Uji transaksi, error, pembatalan dan retry.
5. Selesaikan landing, responsivitas dan aksesibilitas. Jalankan seluruh suite dan ukur Lighthouse.
6. Verifikasi instalasi dari clone bersih melalui skrip root yang harus disediakan, berurutan `npm ci`, `npm run db:migrate`, `npm run db:seed`, `npm run dev` serta `npm run worker` di terminal terpisah. Dokumentasikan `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` dan `npm run test:e2e`. Jika deployment dipilih, gunakan HTTPS, origin produksi, migration deploy dan satu worker.

**Selesai bila** seluruh AC dan AT lulus, build dan pemeriksaan statis bersih, skor target tercapai, bukti uji tersedia, kontrak sesuai implementasi dan README dapat diikuti pada Laragon. Siapkan repository GitHub publik, `github.txt`, `deployment.txt` hanya jika deploy, `PenggunaanAI.txt` berisi tautan publik yang sudah diperiksa, serta screenshot fullscreen dalam `ScreenshotPenggunaanAgents` untuk agent saja atau `ScreenshotPenggunaanAi` bila chat dan agent dipakai bersama. Simpan konfigurasi evaluasi privat di luar Git, tanpa rahasia produksi. Nama arsip `WebDev_ToDoList_Moh. Ridwan Fanani.ZIP`.

## 17. Matriks keterlacakan

| PRD | Modul dan kontrak | Acceptance criteria |
|---|---|---|
| FR-01 Akun dan demo | auth, settings, demoCleanup, bagian 9 | AC01–03, AC20, AC23–25, AT03–05, AT09 |
| FR-02 Buat dan edit | TaskForm, tasks, creation_keys | AC04–06, AC21–22, AT11 |
| FR-03 Baca dan status | TaskList, TaskDrawer, KanbanBoard, localClock | AC07–08, AC12, AC18–19, AT07–08 |
| FR-04 Organisasi | taskFilters, categories, subtasks | AC13–17, AC20, AT06 |
| FR-05 Trash | trash, restore, permanent | AC09–11, AC20, AT10 |
| FR-06 Overview | dashboard, taskFilters, localClock | AC07–09, AC19, AT01–02 |
| UI, keamanan, performa | AppShell, landing, middleware, bagian 10 dan 13 | AC20–23, AT08–09, audit bagian 15 |
