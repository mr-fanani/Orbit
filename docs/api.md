# Orbit HTTP API

Rujukan kontrak ada di [spesifikasi teknis](../spec/Technical_Specification_Orbit.md). Tipe publik diekspor dari [shared](../shared/src/types.ts).

Untuk seluruh mutasi, sertakan Origin yang sama persis dengan APP_ORIGIN serta `X-Orbit-Request: 1`. Klien mengirim `X-Timezone` di setiap permintaan. Cookie sesi `orbit_session` dikelola browser. Mutasi pembuatan tugas, kategori dan subtask menggunakan UUID v4 pada `Idempotency-Key`.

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

Prefiks `/api/v1`. JSON UTF-8, request dengan body memakai `Content-Type: application/json`. Kirim cookies dengan credentials. Klien menyertakan `X-Timezone` untuk semua request. Wajib pada `POST /auth/demo`, `GET /dashboard`, seluruh `/tasks` dan `/trash`. Header wajib yang hilang atau zona tidak valid menghasilkan 422 dengan field `X-Timezone`. Contoh `Asia/Jakarta`. Semua mutasi mengikuti bagian 9 spesifikasi teknis. Semua endpoint privat kecuali yang ditandai publik.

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



## Kesalahan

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


JSON di atas 128 KiB menghasilkan 413. Header X-Request-ID memuat ID yang digunakan untuk korelasi log kegagalan. Setiap respons memakai Cache-Control no-store.
