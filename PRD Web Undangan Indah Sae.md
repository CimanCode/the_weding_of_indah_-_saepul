# PRD Web Undangan Pernikahan Digital Indah & Sae

Tanggal: 13 Desember 2026

## Ringkasan

Web undangan digital mobile-first untuk pernikahan Indah Puspitasari dan Saepul Millah (Sabtu, 26 Desember 2026). Versi inti (MVP) diusulkan tayang paling lambat 18 Desember agar undangan bisa disebar seminggu sebelum acara.

**Tujuan**

- Tamu membaca informasi acara, membuka peta, dan mengirim RSVP dari satu tautan.
- Setiap tamu melihat namanya sendiri di halaman cover.
- Keluarga mempelai melihat rekap kehadiran secara langsung.

| Pengguna | Kebutuhan utama |
| --- | --- |
| Tamu undangan | Membuka cepat di HP, melihat jadwal dan lokasi, RSVP, mengirim doa |
| Mempelai / admin | Mengelola daftar tamu, membuat tautan personal, memantau RSVP, menyaring ucapan |

| Prioritas | Fitur |
| --- | --- |
| P0 (wajib, MVP) | Cover personal, Beranda, Love Story, Acara, Lokasi, RSVP dan doa, impor tamu dan tautan WhatsApp |
| P1 (bila sempat) | Musik latar, hitung mundur, galeri foto, amplop digital, dashboard admin lengkap |
| Di luar cakupan | Multi-pasangan (SaaS), pembayaran, aplikasi native, pengiriman WhatsApp otomatis massal |

## Konsep desain

Tema mengikuti contoh: monokrom elegan dengan tekstur marmer putih, foto pasangan hitam-putih lembut, dan aksen daun sage serta bunga pada halaman Love Story.

| Elemen | Spesifikasi (usulan) |
| --- | --- |
| Warna | Latar #FAFAF8, teks #1F1F1F, abu #8A8A8A, aksen sage #7F9278 |
| Font nama dan judul | Great Vibes atau Allura (script) |
| Font isi | Cormorant Garamond atau EB Garamond (serif) |
| Ornamen | Garis tipis, divider floral (SVG), tirai dan dedaunan |
| Kartu | Sudut membulat, border tipis, latar semi-transparan |
| Ikon | Garis tipis (Lucide), ikon aktif terisi |
| Navigasi | Bar bawah tetap: Beranda, Love Story, Acara, Doa & RSVP, Lokasi |

**Animasi**

- Tombol "Buka Undangan": cover bergeser ke atas, musik mulai (bila diaktifkan).
- Teks dan kartu muncul fade-up saat di-scroll.
- Garis timeline Love Story tergambar mengikuti scroll.
- Kelopak atau daun jatuh yang ringan, nonaktif bila pengguna memilih pengurangan gerak.

Di desktop, undangan tampil sebagai kolom selebar ponsel (maksimal 430 px) di tengah layar.

## Halaman dan kebutuhan fungsional

Undangan terdiri dari cover dan lima bagian yang diakses lewat navigasi bawah.

| ID | Halaman | Isi dan perilaku | Prioritas |
| --- | --- | --- | --- |
| F1 | Cover | "The Wedding of Indah & Sae", 26.12.26, foto, nama tamu dari tautan personal, tombol Buka Undangan. Tanpa kode valid: tampil "Tamu Undangan" | P0 |
| F2 | Beranda | Monogram I/S, doa pembuka, nama lengkap dan orang tua, ringkasan Akad dan Resepsi, Turut Mengundang | P0 |
| F3 | Love Story | Timeline 5 momen dengan ikon, tanggal, dan cerita | P0 |
| F4 | Acara | Detail Akad dan Resepsi, tombol Simpan ke Kalender (.ics dan Google Calendar) | P0 |
| F5 | Doa & RSVP | Status hadir, jumlah orang, ucapan; daftar ucapan diperbarui tanpa muat ulang | P0 |
| F6 | Lokasi | Peta tersemat, alamat, tombol Buka di Google Maps, salin alamat | P0 |
| F7 | Admin | Login, impor tamu CSV, salin pesan WhatsApp per tamu, rekap RSVP, sembunyikan ucapan, ekspor CSV | P0 impor dan tautan; lainnya P1 |
| F8 | Tambahan | Musik (tombol play/pause), hitung mundur, galeri, amplop digital (salin rekening) | P1 |

**Data acara**

- Akad Nikah: Sabtu, 26 Desember 2026, 08.00 WIB.
- Resepsi: Sabtu, 26 Desember 2026, 10.00 WIB sampai selesai.
- Lokasi: Halaman Masjid Nurul Falah, Kp. Nagrog RT 011/RW 003, Desa Wargakerta, Kec. Sukarame, Kab. Tasikmalaya 46461.
- Orang tua Indah: Bpk. Ajat Sudrajat dan Ibu Nina Amelia.
- Orang tua Saepul: Bpk. Bahyudin dan Ibu Ade Apriyani.

**Momen Love Story**

1. The Beginning, 16 Oktober 2025.
2. The First Meet, 18 Oktober 2025.
3. A Love That Grows, tanpa tanggal.
4. The Engagement, 13 Maret 2026.
5. The Wedding, 26 Desember 2026.

**Alur tamu:** buka tautan WhatsApp, lihat nama di cover, Buka Undangan, baca detail, kirim RSVP dan doa, buka peta.

## Tech stack dan arsitektur

Rekomendasi: Next.js + Supabase + Vercel, karena interaktif, dinamis, dan cukup dikerjakan satu developer.

| Lapisan | Teknologi | Alasan |
| --- | --- | --- |
| Framework | Next.js (App Router) + TypeScript | Render server cepat, API dalam satu proyek, pratinjau tautan (Open Graph) |
| Styling | Tailwind CSS | Cepat meniru desain, responsif |
| Animasi | Motion (dahulu Framer Motion) | Transisi cover, scroll reveal, timeline |
| Database | Supabase Postgres | RSVP dan ucapan tersimpan, ada Row Level Security |
| Realtime dan login | Supabase Realtime dan Auth | Ucapan muncul langsung, admin aman |
| Form | React Hook Form + Zod | Validasi di klien dan server |
| Hosting | Vercel | Deploy otomatis dari GitHub, HTTPS |

```mermaid
flowchart LR
  T[Tamu: tautan personal di HP] --> A[Next.js di Vercel: halaman dan API, validasi Zod]
  M[Admin: mempelai, wajib login] --> A
  A <--> S[(Supabase: Postgres, Auth, Realtime)]
  A --> G[Google Maps sematan]
```

Browser tamu hanya berkomunikasi dengan server Next.js untuk menulis data; kunci rahasia Supabase tidak pernah dikirim ke browser.

## Model data dan API

Tiga tabel cukup untuk MVP; teks acara dan cerita disimpan di file konfigurasi agar cepat diubah.

| Tabel | Kolom |
| --- | --- |
| guests | id, code (unik, acak), name, phone, group_name, opened_at, created_at |
| rsvps | id, guest_id (unik), status (hadir / tidak / ragu), pax (1 sampai 5), updated_at |
| wishes | id, guest_id, name, message (maks. 500 karakter), is_hidden, created_at |

| Endpoint | Fungsi | Akses |
| --- | --- | --- |
| GET /?to={code} | Undangan dengan nama tamu | Publik |
| POST /api/rsvp | Simpan atau ubah RSVP | Kode tamu valid |
| GET /api/wishes | Daftar ucapan (paginasi) | Publik |
| POST /api/wishes | Kirim ucapan | Kode tamu valid, rate limit |
| POST /api/admin/guests/import | Impor CSV | Admin |
| GET /api/admin/export | Ekspor RSVP | Admin |
| PATCH /api/admin/wishes/{id} | Sembunyikan ucapan | Admin |

**Struktur folder**

```
app/            page.tsx, admin/, api/
components/     Cover, Home, LoveStory, Event, Rsvp, Location, BottomNav
content/        wedding.ts
lib/            supabase.ts, validation.ts
public/         foto, ornamen, musik
```

## Kebutuhan non-fungsional

- **Kecepatan:** cover tampil di bawah 2,5 detik (LCP) pada jaringan 4G; foto WebP/AVIF, lazy load.
- **Kompatibilitas:** Chrome Android, Safari iOS, dan browser dalam aplikasi WhatsApp; lebar mulai 360 px.
- **Keamanan:** RLS aktif, kode tamu tidak bisa ditebak, rate limit, input disanitasi.
- **Privasi:** nomor telepon hanya terlihat admin; halaman diberi noindex.
- **Aksesibilitas:** kontras teks memadai, mendukung pengurangan gerak, musik bisa dimatikan.

## Kriteria penerimaan MVP

- [ ] Tautan personal menampilkan nama tamu yang benar.
- [ ] Lima menu navigasi berfungsi dan menu aktif tertandai.
- [ ] RSVP tersimpan; pengiriman ulang memperbarui data, bukan menggandakan.
- [ ] Ucapan baru muncul tanpa muat ulang.
- [ ] Tombol peta membuka titik lokasi yang tepat.
- [ ] Lolos uji di minimal satu Android dan satu iPhone.

## Jadwal

Jadwal ini mengasumsikan satu developer dan konten lengkap pada 14 Desember.

| Tanggal (Des 2026) | Pekerjaan |
| --- | --- |
| 13–14 | Kumpulkan foto dan teks, setup Next.js, Supabase, Vercel |
| 15–16 | Cover, Beranda, Love Story, Acara, Lokasi |
| 17 | RSVP, ucapan, impor tamu, tautan WhatsApp |
| 18 | Uji di HP, rilis MVP |
| 19 | Sebar undangan |
| 20–24 | Fitur P1 dan perbaikan |
| 26 | Hari acara; perubahan kode dibekukan sejak 25 |

## Risiko dan pertanyaan terbuka

| Risiko | Mitigasi |
| --- | --- |
| Waktu sangat sempit | Kerjakan P0 dulu; admin awal memakai dashboard Supabase |
| Sinyal tamu lemah | Aset ringan, musik dimuat belakangan |
| Salah ejaan nama atau alamat | Kedua keluarga memeriksa sebelum disebar |
| Ucapan spam | Rate limit dan tombol sembunyikan |

- [ ] Apakah ejaan nama, gelar, dan daftar Turut Mengundang sudah benar?
- [ ] Di mana titik Google Maps yang tepat?
- [ ] Berapa jumlah tamu undangan?
- [ ] Perlukah amplop digital, dan rekening siapa?
- [ ] Pakai domain sendiri atau subdomain Vercel?
- [ ] Lagu apa yang dipakai?
