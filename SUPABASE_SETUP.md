# Supabase Setup

1. Buka Supabase SQL Editor.
2. Jalankan isi `supabase/schema.sql`.
3. Pastikan Environment Variables di Vercel berisi:
   - `SUPABASE_URL`
   - `SUPABASE_PUBLISHABLE_KEY`
4. Tambahkan `SUPABASE_SERVICE_ROLE_KEY` di server/Vercel dan jangan pernah menyimpannya di komponen klien atau variabel `NEXT_PUBLIC_*`.
5. Akun admin dibuat melalui Supabase Auth dan dibatasi hanya untuk email `indah@gmail.com`.
