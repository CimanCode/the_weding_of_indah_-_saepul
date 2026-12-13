"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Clipboard, Download, Eye, EyeOff, FileUp, LogOut, MessageCircle, Pencil, Plus, Search, X } from "lucide-react";

type Guest = {
  id: number;
  code: string;
  name: string;
  phone: string | null;
  group_name: string | null;
  opened_at: string | null;
  created_at: string;
};
type Rsvp = { guest_code: string | null; status: "hadir" | "tidak" | "ragu"; pax: number; updated_at: string };
type Wish = { id: number; name: string; message: string; is_hidden: boolean; created_at: string };
type DashboardData = { guests: Guest[]; rsvps: Rsvp[]; wishes: Wish[] };
type GuestForm = { name: string; phone: string; groupName: string };

const emptyForm: GuestForm = { name: "", phone: "", groupName: "" };

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checked, setChecked] = useState(false);
  const [email, setEmail] = useState("indah@gmail.com");
  const [password, setPassword] = useState("");
  const [dashboard, setDashboard] = useState<DashboardData>({ guests: [], rsvps: [], wishes: [] });
  const [section, setSection] = useState<"overview" | "guests" | "wishes">("overview");
  const [search, setSearch] = useState("");
  const [rsvpFilter, setRsvpFilter] = useState("semua");
  const [form, setForm] = useState<GuestForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    const response = await fetch("/api/admin/dashboard");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Gagal memuat dashboard");
    setDashboard(data);
  }, []);

  useEffect(() => {
    fetch("/api/admin/session")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Gagal memeriksa sesi admin");
        setAuthenticated(Boolean(data.authenticated));
        if (data.authenticated) await loadDashboard();
      })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Gagal memeriksa sesi admin"))
      .finally(() => setChecked(true));
  }, [loadDashboard]);

  const rsvpByCode = useMemo(() => new Map(dashboard.rsvps.map((item) => [item.guest_code, item])), [dashboard.rsvps]);
  const filteredGuests = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id");
    return dashboard.guests.filter((guest) => {
      const rsvp = rsvpByCode.get(guest.code);
      const matchesQuery = !query || [guest.name, guest.phone, guest.group_name, guest.code].some((value) => value?.toLocaleLowerCase("id").includes(query));
      const matchesStatus = rsvpFilter === "semua" ? true : rsvpFilter === "belum" ? !rsvp : rsvp?.status === rsvpFilter;
      return matchesQuery && matchesStatus;
    });
  }, [dashboard.guests, rsvpByCode, rsvpFilter, search]);

  const counts = useMemo(() => ({
    guests: dashboard.guests.length,
    opened: dashboard.guests.filter((guest) => guest.opened_at).length,
    attended: dashboard.rsvps.filter((rsvp) => rsvp.status === "hadir").length,
    pax: dashboard.rsvps.filter((rsvp) => rsvp.status === "hadir").reduce((total, rsvp) => total + rsvp.pax, 0),
    pending: dashboard.guests.filter((guest) => !rsvpByCode.has(guest.code)).length,
    wishes: dashboard.wishes.filter((wish) => !wish.is_hidden).length,
  }), [dashboard, rsvpByCode]);

  const login = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Login gagal");
      setAuthenticated(true);
      setPassword("");
      await loadDashboard();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Login gagal");
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    const response = await fetch("/api/admin/logout", { method: "POST" });
    if (!response.ok) {
      setError("Gagal keluar dari akun admin");
      return;
    }
    setAuthenticated(false);
  };

  const saveGuest = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/guests", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, ...(editingId ? { id: editingId } : {}) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal menyimpan tamu");
      setForm(emptyForm);
      setEditingId(null);
      setNotice(editingId ? "Data tamu berhasil diperbarui." : "Tamu berhasil ditambahkan.");
      await loadDashboard();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Gagal menyimpan tamu");
    } finally {
      setBusy(false);
    }
  };

  const editGuest = (guest: Guest) => {
    setEditingId(guest.id);
    setForm({ name: guest.name, phone: guest.phone || "", groupName: guest.group_name || "" });
    setSection("guests");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteGuest = async (guest: Guest) => {
    if (!window.confirm(`Hapus tamu ${guest.name}? Data RSVP terkait tamu ini juga akan dihapus.`)) return;
    setError("");
    try {
      const response = await fetch(`/api/admin/guests?id=${guest.id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal menghapus tamu");
      setNotice("Tamu berhasil dihapus.");
      await loadDashboard();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Gagal menghapus tamu");
    }
  };

  const importGuests = async () => {
    if (!file) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/admin/guests/import", { method: "POST", body: formData });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal mengimpor tamu");
      setNotice(`${data.imported} tamu berhasil diimpor.`);
      setFile(null);
      await loadDashboard();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Gagal mengimpor tamu");
    } finally {
      setBusy(false);
    }
  };

  const moderateWish = async (wish: Wish) => {
    setError("");
    try {
      const response = await fetch("/api/admin/wishes", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: wish.id, isHidden: !wish.is_hidden }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal memperbarui ucapan");
      setNotice(wish.is_hidden ? "Ucapan ditampilkan di halaman undangan." : "Ucapan disembunyikan dari halaman undangan.");
      await loadDashboard();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Gagal memperbarui ucapan");
    }
  };

  const copyInvitationLink = async (code: string) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/?to=${encodeURIComponent(code)}`);
      setNotice("Link undangan personal berhasil disalin.");
    } catch {
      setError("Tidak dapat menyalin link. Periksa izin clipboard browser.");
    }
  };

  if (!checked) return <main className="admin-page"><div className="admin-loading">Memuat dashboard...</div></main>;

  if (!authenticated) return (
    <main className="admin-page admin-login-page">
      <form className="admin-login-card" onSubmit={login}>
        <p className="admin-eyebrow">THE WEDDING OF INDAH & SAE</p>
        <h1>Admin Undangan</h1>
        <p className="admin-muted">Masuk untuk mengelola tamu, RSVP, dan ucapan.</p>
        <label htmlFor="admin-email">Email</label>
        <input id="admin-email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
        <label htmlFor="admin-password">Password</label>
        <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        {error && <p className="admin-error" role="alert">{error}</p>}
        <button className="admin-primary" type="submit" disabled={busy}>{busy ? "Memproses..." : "Masuk"}</button>
      </form>
    </main>
  );

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div><p className="admin-eyebrow">THE WEDDING OF INDAH & SAE</p><h1>Pengelolaan Undangan</h1><p className="admin-muted">Kelola tamu, pantau konfirmasi, dan moderasi ucapan.</p></div>
        <button className="admin-quiet-button" onClick={logout}><LogOut size={17} /> Keluar</button>
      </header>

      <nav className="admin-tabs" aria-label="Menu admin">
        {(["overview", "guests", "wishes"] as const).map((item) => <button key={item} className={section === item ? "selected" : ""} onClick={() => setSection(item)}>{item === "overview" ? "Ringkasan" : item === "guests" ? "Daftar Tamu" : "Ucapan & Doa"}</button>)}
      </nav>

      {(notice || error) && <div className={error ? "admin-alert error" : "admin-alert"} role={error ? "alert" : "status"}>{error || notice}<button aria-label="Tutup notifikasi" onClick={() => { setError(""); setNotice(""); }}><X size={16} /></button></div>}

      {section === "overview" && <>
        <section className="admin-stat-grid">
          <article><span>Total tamu</span><strong>{counts.guests}</strong><small>{counts.opened} sudah membuka undangan</small></article>
          <article><span>Konfirmasi hadir</span><strong>{counts.attended}</strong><small>Perkiraan {counts.pax} orang hadir</small></article>
          <article><span>Belum RSVP</span><strong>{counts.pending}</strong><small>Perlu ditindaklanjuti</small></article>
          <article><span>Ucapan tampil</span><strong>{counts.wishes}</strong><small>{dashboard.wishes.length - counts.wishes} disembunyikan</small></article>
        </section>
        <section className="admin-panel">
          <div className="admin-panel-heading"><div><p className="admin-eyebrow">AKSI CEPAT</p><h2>Kelola undangan</h2></div></div>
          <div className="admin-quick-actions">
            <button onClick={() => { setSection("guests"); setEditingId(null); setForm(emptyForm); }}><Plus size={18} /> Tambah tamu</button>
            <a href="/api/admin/export"><Download size={18} /> Ekspor RSVP CSV</a>
            <button onClick={() => setSection("wishes")}><Eye size={18} /> Moderasi ucapan</button>
          </div>
          <div className="admin-panel-heading"><div><p className="admin-eyebrow">RESPON TERBARU</p><h2>RSVP</h2></div><button className="admin-text-button" onClick={() => { setSection("guests"); setRsvpFilter("semua"); }}>Lihat daftar tamu</button></div>
          {dashboard.rsvps.length === 0 ? <p className="admin-muted">Belum ada RSVP yang masuk.</p> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Tamu</th><th>Status</th><th>Jumlah</th><th>Terakhir diperbarui</th></tr></thead><tbody>
            {dashboard.rsvps.slice(0, 8).map((rsvp) => <tr key={`${rsvp.guest_code}-${rsvp.updated_at}`}><td>{dashboard.guests.find((guest) => guest.code === rsvp.guest_code)?.name || rsvp.guest_code || "Tamu umum"}</td><td><span className={`admin-badge ${rsvp.status}`}>{rsvp.status === "hadir" ? "Hadir" : rsvp.status === "tidak" ? "Tidak hadir" : "Ragu-ragu"}</span></td><td>{rsvp.pax} orang</td><td>{new Date(rsvp.updated_at).toLocaleString("id-ID")}</td></tr>)}
          </tbody></table></div>}
        </section>
      </>}

      {section === "guests" && <>
        <section className="admin-panel">
          <div className="admin-panel-heading"><div><p className="admin-eyebrow">DAFTAR UNDANGAN</p><h2>{editingId ? "Edit tamu" : "Tambah tamu"}</h2></div>{editingId && <button className="admin-icon-button" onClick={() => { setEditingId(null); setForm(emptyForm); }} aria-label="Batalkan edit"><X size={18} /></button>}</div>
          <form className="admin-guest-form" onSubmit={saveGuest}>
            <label>Nama tamu<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} maxLength={100} required placeholder="Nama lengkap" /></label>
            <label>Nomor WhatsApp<input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} maxLength={30} placeholder="Contoh: 628123456789" /></label>
            <label>Kelompok / keluarga<input value={form.groupName} onChange={(event) => setForm({ ...form, groupName: event.target.value })} maxLength={100} placeholder="Contoh: Keluarga besar" /></label>
            <button className="admin-primary" type="submit" disabled={busy}>{editingId ? <><Check size={17} /> Simpan perubahan</> : <><Plus size={17} /> Tambahkan tamu</>}</button>
          </form>
        </section>

        <section className="admin-panel">
          <div className="admin-panel-heading"><div><p className="admin-eyebrow">IMPOR MASSAL</p><h2>Impor dari CSV</h2></div><FileUp size={21} /></div>
          <p className="admin-muted">Format kolom: <code>name,phone,group_name</code>. Baris pertama digunakan sebagai header.</p>
          <div className="admin-import-row"><input type="file" accept=".csv,text/csv" onChange={(event) => setFile(event.target.files?.[0] || null)} /><button className="admin-secondary" onClick={importGuests} disabled={!file || busy}>Impor CSV</button></div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel-heading"><div><p className="admin-eyebrow">DATABASE TAMU</p><h2>{filteredGuests.length} dari {dashboard.guests.length} tamu</h2></div><a className="admin-secondary link" href="/api/admin/export"><Download size={16} /> Ekspor RSVP</a></div>
          <div className="admin-filter-row">
            <label className="admin-search"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama, nomor, kelompok..." /></label>
            <select aria-label="Filter status RSVP" value={rsvpFilter} onChange={(event) => setRsvpFilter(event.target.value)}><option value="semua">Semua RSVP</option><option value="belum">Belum RSVP</option><option value="hadir">Hadir</option><option value="tidak">Tidak hadir</option><option value="ragu">Ragu-ragu</option></select>
          </div>
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Nama tamu</th><th>WhatsApp / Kelompok</th><th>RSVP</th><th>Link undangan</th><th>Aksi</th></tr></thead><tbody>
            {filteredGuests.map((guest) => {
              const rsvp = rsvpByCode.get(guest.code);
              const whatsappNumber = (guest.phone || "").replace(/\D/g, "").replace(/^0/, "62");
              return <tr key={guest.id}>
                <td><strong>{guest.name}</strong><small>{guest.opened_at ? "Sudah membuka" : "Belum membuka"}</small></td>
                <td>{guest.phone && whatsappNumber ? <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer">{guest.phone}</a> : <span className="admin-muted">Belum ada nomor</span>}<small>{guest.group_name || "Tanpa kelompok"}</small></td>
                <td>{rsvp ? <><span className={`admin-badge ${rsvp.status}`}>{rsvp.status === "hadir" ? "Hadir" : rsvp.status === "tidak" ? "Tidak hadir" : "Ragu-ragu"}</span><small>{rsvp.pax} orang</small></> : <span className="admin-badge pending">Belum RSVP</span>}</td>
                <td><div className="admin-row-links"><button className="admin-text-button" onClick={() => void copyInvitationLink(guest.code)}><Clipboard size={15} /> Salin link</button>{whatsappNumber && <a className="admin-text-button" href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Assalamu'alaikum ${guest.name}, kami mengundang Anda untuk hadir di pernikahan Indah & Saepul. Buka undangan personal Anda: ${window.location.origin}/?to=${guest.code}`)}`} target="_blank" rel="noreferrer"><MessageCircle size={15} /> Kirim WA</a>}</div></td>
                <td><div className="admin-row-actions"><button className="admin-icon-button" onClick={() => editGuest(guest)} aria-label={`Edit ${guest.name}`}><Pencil size={16} /></button><button className="admin-icon-button danger" onClick={() => void deleteGuest(guest)} aria-label={`Hapus ${guest.name}`}><X size={17} /></button></div></td>
              </tr>;
            })}
          </tbody></table>{filteredGuests.length === 0 && <p className="admin-empty">Tidak ada tamu yang cocok dengan pencarian.</p>}</div>
        </section>
      </>}

      {section === "wishes" && <section className="admin-panel">
        <div className="admin-panel-heading"><div><p className="admin-eyebrow">MODERASI</p><h2>Ucapan & doa ({dashboard.wishes.length})</h2></div></div>
        <p className="admin-muted">Ucapan tersembunyi tidak ditampilkan kepada pengunjung undangan.</p>
        {dashboard.wishes.length === 0 ? <p className="admin-empty">Belum ada ucapan.</p> : <div className="admin-wishes">{dashboard.wishes.map((wish) => <article className={wish.is_hidden ? "hidden" : ""} key={wish.id}>
          <header><div><strong>{wish.name}</strong><time>{new Date(wish.created_at).toLocaleString("id-ID")}</time></div><span className={`admin-badge ${wish.is_hidden ? "pending" : "hadir"}`}>{wish.is_hidden ? "Disembunyikan" : "Tampil"}</span></header>
          <p>{wish.message}</p><button className="admin-secondary" onClick={() => void moderateWish(wish)}>{wish.is_hidden ? <><Eye size={16} /> Tampilkan</> : <><EyeOff size={16} /> Sembunyikan</>}</button>
        </article>)}</div>}
      </section>}
      <footer className="admin-footer">The Wedding of Indah & Sae · 26 Desember 2026</footer>
    </main>
  );
}
