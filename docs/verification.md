# Verifikasi Orbit

12 Desember 2026 · Windows · Laragon MySQL 8.4.3 InnoDB · Node.js 24.19.0 · npm 12.0.2 · Chromium 159.0.8154.6 headless · Asia/Jakarta.

Tidak ada perintah Git yang dijalankan. Pengujian instalasi bersih memakai salinan sumber terpisah tanpa node_modules, dist, atau kredensial.

## Pemeriksaan

| Langkah | Hasil |
|---|---|
| npm ci dan typecheck di salinan terpisah | Lulus. npm 12 memberi peringatan skrip instalasi dependensi. Postinstall proyek berhasil membuat Prisma Client. |
| Migrasi orbit dan orbit_test | Lulus pada dua database baru yang terpisah. |
| Seed dua kali | Satu pengguna demo, 11 tugas. |
| Dev dan worker | Health melalui Vite sukses. Worker mulai dan menyelesaikan pemeriksaan pertama. |
| ESLint, TypeScript strict, build tsup dan Vite | Lulus. |
| Vitest, Testing Library, Supertest | 16/16 lulus dalam 12 berkas, termasuk operasi paralel pada MySQL. |
| Playwright | 12/12 lulus dalam 55,6 detik dengan dua worker dan Chromium yang sudah tersedia. |

## Cakupan dan cara mengulang

Tabel ini merangkum bukti otomatis dan pemeriksaan lanjutan. Beberapa AC dibuktikan melalui kombinasi pengujian HTTP dan browser. Setiap rincian kondisi pengujian tercantum di [spec bagian 14](../spec/Technical_Specification_Orbit.md).

| ID | Pemeriksaan |
|---|---|
| AC01–03 | Register, cek lima kategori, uji password salah lalu Sign In. Lihat auth.spec dan auth.test. |
| AC04–06, AC22 | Buka All Tasks, Add Task, ketik judul, Enter, refresh, edit judul dan deadline, refresh, Back, Delete. responsive.spec menguji 360, 390, 768 dan 1440 px serta lebar dokumen. |
| AC07–08 | Centang, refresh, buka kembali. tasks.test mengirim ulang COMPLETED dan memeriksa completedAt. |
| AC09–11 | Delete, Undo, Restore, batalkan penghapusan permanen, lalu Empty Trash. trash.spec, trash.test, isolation.test dan tasks.test memeriksa status, checklist, penghapusan dan pemilik. |
| AC12 | tasks.spec memindahkan kartu, reload, lalu memaksakan 500 di endpoint status dan memeriksa rollback serta Retry. |
| AC13–14 | Cari di All Tasks dan pilih Filters. contracts.test memeriksa irisan filter, pencarian literal, pin dan 21 hasil dengan deadline seri dan null. |
| AC15–16 | Settings, tambah kategori, edit, hapus. categories.test dan contracts.test memeriksa SET NULL pada tugas aktif dan Trash. |
| AC17–18 | Tambah lima subtask, centang tiga, cek 60%, selesaikan dua sisanya dan konfirmasi. Pin, refresh dan cek urutan. Lihat organize.spec. |
| AC19 | localClock.test menguji detik tepat deadline, detik berikutnya, tengah malam dan tugas selesai. contracts.test menguji perbedaan zona dan DST. |
| AC20 | isolation.test mengakses ID akun A lewat akun B lalu memeriksa isi Trash A. |
| AC21 | tasks.spec memutus respons setelah commit dan memeriksa UUID retry serta satu hasil. TaskForm.test memeriksa submit ganda. |
| AC23 | Logout disusul Back dan validasi cookie sesi kedua lewat contracts.test. |
| AC24–25 | demo.spec membuka dua konteks browser dan memastikan perubahan terisolasi. |
| AT01–02 | Dashboard 3/8, satu tugas Trash, limit lima dan kondisi kosong. |
| AT03–05 | Selisih exp dan iat 24 jam dan 30 hari, expiry demo yang dipercepat, cleanup dua kali, profil, password, pencabutan sesi. |
| AT06–07 | Balapan dua tambah pada 49 subtask menghasilkan satu 201 dan satu 409. Load More hanya membuka satu kolom. Menu keyboard mengubah status secara persisten. |
| AT08–11 | Back menutup drawer, penolakan header, Trash lama tetap dapat dipulihkan, validasi spasi dan jam tanpa tanggal. |

**Batas bukti.** Durasi login diuji lewat klaim token, tanpa menunggu 30 hari. Uji Back memeriksa penutupan drawer dan tidak mengukur offset scroll secara numerik. Verifikasi juga secara manual pada perangkat sentuh fisik, navigasi keyboard penuh, reduced motion dan perpindahan zona ketika tab tetap terbuka. Uji Supertest terpisah mengirim sepuluh permintaan register dan login dengan payload kosong dari IP yang sama. Permintaan demo ke-11 menghasilkan 429 dan Retry-After 900. Suite browser menggunakan batas yang lebih tinggi agar fixture terisolasi dapat dibuat.

## MySQL

EXPLAIN dengan 204 tugas di database uji memilih tasks_user_id_deleted_at_due_date_idx untuk filter pemilik, Trash dan tanggal hari ini. Estimasi delapan baris dengan filesort untuk pin dan jam. EXPLAIN ANALYZE untuk LOCATE pada judul atau deskripsi memakai awalan indeks tasks_user_id_deleted_at_status_idx, memeriksa 12 baris dan mengembalikan satu hasil dalam sekitar 0,13 ms. Ini pengukuran lokal kecil. Biaya substring tetap bertambah sesuai banyaknya tugas akun.

## Lighthouse

Lighthouse 13.8.0 memakai emulasi mobile dan throttling simulasi bawaan pada build produksi lokal. Landing memakai reset penyimpanan. Overview mempertahankan cookie demo. Skor berubah menurut beban komputer. Pada run awal bersamaan dengan tes lain, landing mendapat 93 dan Overview 72. Pengukuran terpisah sebelum perapian UI terakhir menghasilkan 94 dan 95.

| Build akhir | Uji 1 | Uji 2 | Uji 3 | Median |
|---|---:|---:|---:|---:|
| http://localhost:5174/ | [72](landing-performance.json) | [92](landing-performance-2.json) | [95](landing-performance-3.json) | 92 |
| http://localhost:5174/app | [99](overview-performance.json) | [94](overview-performance-2.json) | [95](overview-performance-3.json) | 95 |

Uji pertama dimulai di tab baru. Pada dua pengulangan, halaman utama dibuka terlebih dahulu sebelum audit. Tiap skor menautkan metrik dan waktu uji. Target 90 tercapai pada median kedua halaman. Landing masih berfluktuasi, dengan total blocking time 1.163 ms pada uji pertama.

## Bukti visual

[Landing desktop](screenshots/landing.png) · [Landing mobile](screenshots/landing-mobile.png) · [Overview desktop](screenshots/overview.png) · [Overview mobile](screenshots/mobile.png)

Gambar memperlihatkan aplikasi menggunakan data demo. Bukti penggunaan agent dan tautan percakapan publik belum disertakan. Tidak ada deployment atau publikasi repository.
