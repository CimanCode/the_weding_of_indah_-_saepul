"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { BookOpen, CalendarDays, Check, ChevronRight, Copy, Gift, Heart, House, MapPin, MessageCircle, Navigation, Volume2, VolumeX } from "lucide-react";
import { wedding } from "@/content/wedding";

type Wish = { id: number; name: string; message: string; date: string };

const navItems = [
  { id: "home", label: "Beranda", icon: House },
  { id: "story", label: "Love Story", icon: Heart },
  { id: "event", label: "Acara", icon: CalendarDays },
  { id: "rsvp", label: "Doa & RSVP", icon: MessageCircle },
  { id: "location", label: "Lokasi", icon: MapPin },
  { id: "quran", label: "Ayat", icon: BookOpen },
];

export default function Home() {
  const musicRef = useRef<HTMLAudioElement>(null);
  const [opened, setOpened] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicError, setMusicError] = useState(false);
  const [active, setActive] = useState("home");
  const [guestName, setGuestName] = useState("Tamu Undangan");
  const [status, setStatus] = useState("hadir");
  const [pax, setPax] = useState(1);
  const [wishName, setWishName] = useState("");
  const [wishMessage, setWishMessage] = useState("");
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [copied, setCopied] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState("");
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0 });

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("to");
    if (code) {
      fetch(`/api/guests?code=${encodeURIComponent(code)}`)
        .then((response) => response.json())
        .then((data) => setGuestName(data.name || decodeURIComponent(code).replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase())))
        .catch(() => setGuestName(decodeURIComponent(code).replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase())));
    }
    fetch("/api/wishes")
      .then((response) => response.json())
      .then((data) => setWishes(data.items || []));
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)),
      { rootMargin: "-35% 0px -55%", threshold: 0 }
    );
    navItems.forEach((item) => {
      const element = document.getElementById(item.id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [opened]);

  useEffect(() => {
    if (!opened) return;

    const elements = document.querySelectorAll<HTMLElement>(
      ".section > .eyebrow, .section > .script-title, .section > .quran, .section > .quran-card, .section > .home-greeting-card, .section > .section-copy, .section > .couple-grid, .section > .countdown, .section > .invitation-closing, .section > .timeline, .timeline article, .section > .event-card, .section > .calendar-actions, .section > .rsvp-card, .section > .wish-form, .section > .wish-list, .wish-list article, .section > .venue-card, .section > .map, .section > .maps-button, .section > .gift-card"
    );
    elements.forEach((element) => element.classList.add("scroll-reveal"));
    const unrevealed = Array.from(elements).filter((element) => !element.classList.contains("is-visible"));

    if (!("IntersectionObserver" in window)) {
      unrevealed.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 }
    );

    unrevealed.forEach((element, index) => {
      element.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 70}ms`);
      observer.observe(element);
    });

    return () => observer.disconnect();
  }, [opened, wishes.length]);

  useEffect(() => {
    const update = () => {
      const target = new Date("2026-12-26T08:00:00+07:00").getTime();
      const distance = Math.max(0, target - Date.now());
      setCountdown({ days: Math.floor(distance / 86400000), hours: Math.floor((distance % 86400000) / 3600000), minutes: Math.floor((distance % 3600000) / 60000) });
    };
    update();
    const timer = window.setInterval(update, 60000);
    return () => window.clearInterval(timer);
  }, []);

  const scrollTo = (id: string) => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
  };

  const startMusic = async () => {
    const audio = musicRef.current;
    if (!audio) return;

    try {
      await audio.play();
      setMusicPlaying(true);
      setMusicError(false);
    } catch (error) {
      console.error("Could not start wedding background music.", error);
      setMusicPlaying(false);
      setMusicError(true);
    }
  };

  const openInvitation = () => {
    setOpened(true);
    void startMusic();
  };

  const toggleMusic = () => {
    const audio = musicRef.current;
    if (!audio) return;

    if (musicPlaying) {
      audio.pause();
      setMusicPlaying(false);
      setMusicError(false);
      return;
    }

    void startMusic();
  };

  const saveRsvp = async () => {
    localStorage.setItem("wedding-rsvp", JSON.stringify({ status, pax }));
    await fetch("/api/rsvp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status, pax, guestCode: new URLSearchParams(window.location.search).get("to") || "public" }) });
    alert("RSVP Anda telah tersimpan. Terima kasih!");
  };

  const addWish = (event: React.FormEvent) => {
    event.preventDefault();
    if (!wishMessage.trim()) return;
    const next = [{ id: Date.now(), name: wishName.trim() || guestName, message: wishMessage.trim(), date: "Baru saja" }, ...wishes];
    setWishes(next);
    localStorage.setItem("wedding-wishes", JSON.stringify(next));
    fetch("/api/wishes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: wishName.trim() || guestName, message: wishMessage.trim() }) });
    setWishName("");
    setWishMessage("");
  };

  const copyAddress = async () => {
    await navigator.clipboard.writeText(wedding.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const copyAccount = async (number: string) => {
    await navigator.clipboard.writeText(number);
    setCopiedAccount(number);
    setTimeout(() => setCopiedAccount(""), 1800);
  };

  const downloadCalendar = () => {
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "BEGIN:VEVENT", "DTSTART:20261226T010000Z", "DTEND:20261226T030000Z", "SUMMARY:Pernikahan Indah Puspitasari & Saepul Millah", `LOCATION:${wedding.address.replaceAll(",", "\\,")}`, "DESCRIPTION:Akad 08.00 WIB dan Resepsi 10.00 WIB", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "pernikahan-indah-saepul.ics";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const googleCalendar = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=Pernikahan+Indah+%26+Sae&dates=20261226T010000Z/20261226T030000Z&location=" + encodeURIComponent(wedding.address);
  const mapsUrl = wedding.mapsUrl;
  const whatsappUrl = `https://wa.me/${wedding.rsvpPhone}?text=${encodeURIComponent(`Assalamu'alaikum, saya ${guestName} ingin mengonfirmasi kehadiran di pernikahan Indah & Saepul.`)}`;

  return (
    <main className="site-shell">
      <audio ref={musicRef} src="/wedding-background.mp3" loop preload="none" />
      <section className={`cover ${opened ? "cover-open" : ""}`}>
        <div className="cover-portraits" aria-hidden="true">
          <img className="cover-bride" src="/indah-cutout.png" alt="" />
          <img className="cover-groom" src="/saepul-cutout.png" alt="" />
        </div>
        <div className="cover-content">
          <p className="eyebrow">THE WEDDING OF</p>
          <p className="cover-date">{wedding.displayDate}</p>
          <h1>
            <span>{wedding.brideNickname}</span>
            <em>&</em>
            <span>{wedding.groomNickname}</span>
          </h1>
          <div className="guest-card"><span>Kepada Yth.</span><strong>{guestName}</strong></div>
          <p className="cover-note">Mohon maaf apabila ada kesalahan pada penulisan nama / gelar</p>
          <button className="open-button" onClick={openInvitation}>Buka Undangan <ChevronRight size={17} /></button>
        </div>
      </section>

      <div className={`invitation ${opened ? "invitation-visible" : ""}`}>
        <section id="home" className="section home-section">
          <img className="home-background-image" src="/BACKGROUND.jpeg" alt="" />
          <div className="home-background-shade" />
          <img className="section-flower" src="/floral.svg" alt="" />
          <div className="home-greeting-card">
            <p className="bismillah" lang="ar" dir="rtl">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
            <p className="eyebrow">Assalamu’alaikum Warahmatullahi Wabarakatuh</p>
            <p className="section-copy">{wedding.invitation}</p>
          </div>
          <Image
            className="couple-feature-photo"
            src="/indah-saepul-together.jpeg"
            alt={`Foto bersama ${wedding.bride} dan ${wedding.groom}`}
            width={768}
            height={1153}
          />
          <div className="couple-grid">
            <div className="couple-card"><h3>{wedding.bride}</h3><p>{wedding.brideChildOrder}, putri dari</p><strong>{wedding.brideParents}</strong></div>
            <b>&</b>
            <div className="couple-card"><h3>{wedding.groom}</h3><p>{wedding.groomChildOrder}, putra dari</p><strong>{wedding.groomParents}</strong></div>
          </div>
          <div className="countdown">{[{ v: countdown.days, l: "Hari" }, { v: countdown.hours, l: "Jam" }, { v: countdown.minutes, l: "Menit" }].map((item) => <div key={item.l}><strong>{item.v}</strong><span>{item.l}</span></div>)}</div>
          <div className="invitation-closing"><p>Wassalamu’alaikum Warahmatullahi Wabarakatuh.</p><h3>Turut Mengundang</h3><ul>{wedding.turutMengundang.map((family) => <li key={family}>{family}</li>)}</ul></div>
        </section>

        <section id="quran" className="section quran-section">
          <p className="eyebrow">Landasan Cinta</p>
          <h2 className="script-title">QS. Ar-Rum Ayat 21</h2>
          <div className="quran-card">
            <p className="quran-verse">“{wedding.quran.text}”</p>
            <strong>{wedding.quran.reference}</strong>
          </div>
        </section>

        <section id="story" className="section story-section">
          <p className="eyebrow">Cerita Kami</p><h2 className="script-title">{wedding.storyTitle}</h2>
          <div className="timeline">{wedding.story.map((item, index) => <article key={item.title} className={index % 2 ? "timeline-right" : "timeline-left"}><div className="timeline-dot"><Heart size={15} fill="currentColor" /></div><div className="timeline-card"><span>{item.date}</span><h3>{item.title}</h3><p>{item.text}</p></div></article>)}</div>
        </section>

        <section id="event" className="section event-section">
          <p className="eyebrow">Acara Pernikahan</p><h2 className="script-title">Save The Date</h2>
          <div className="event-card"><span>Akad Nikah</span><h3>{wedding.events.akad.date}</h3><strong>{wedding.events.akad.time}</strong><p>{wedding.events.akad.venue}</p><small>{wedding.address}</small></div>
          <div className="event-card"><span>Resepsi</span><h3>{wedding.events.reception.date}</h3><strong>{wedding.events.reception.time}</strong><p>{wedding.events.reception.venue}</p><small>{wedding.address}</small></div>
          <div className="calendar-actions"><button onClick={downloadCalendar}><CalendarDays size={17} /> Simpan .ics</button><a href={googleCalendar} target="_blank" rel="noreferrer"><CalendarDays size={17} /> Google Calendar</a></div>
        </section>

        <section id="rsvp" className="section rsvp-section">
          <p className="eyebrow">Konfirmasi Kehadiran</p><h2 className="script-title">Doa & RSVP</h2>
          <div className="rsvp-card">
            <label>Status Kehadiran</label>
            <div className="status-grid">{[["hadir", "Hadir"], ["tidak", "Tidak Hadir"], ["ragu", "Masih Ragu"]].map(([value, label]) => <button key={value} className={status === value ? "selected" : ""} onClick={() => setStatus(value)}>{status === value && <Check size={14} />}{label}</button>)}</div>
            <label htmlFor="pax">Jumlah Tamu</label><select id="pax" value={pax} onChange={(event) => setPax(Number(event.target.value))}>{[1,2,3,4,5].map((n) => <option key={n} value={n}>{n} orang</option>)}</select>
            <button className="primary-button" onClick={saveRsvp}>Kirim RSVP</button>
            <a className="whatsapp-button" href={whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={17} /> Konfirmasi via WhatsApp</a>
          </div>
          <form className="wish-form" onSubmit={addWish}><label htmlFor="wish-name">Nama</label><input id="wish-name" value={wishName} onChange={(e) => setWishName(e.target.value)} placeholder={guestName} /><label htmlFor="wish-message">Ucapan & Doa</label><textarea id="wish-message" maxLength={500} value={wishMessage} onChange={(e) => setWishMessage(e.target.value)} placeholder="Tulis ucapan dan doa terbaik..." /><button className="primary-button" type="submit">Kirim Ucapan</button></form>
          <div className="wish-list"><h3>Ucapan ({wishes.length})</h3>{wishes.length === 0 ? <p className="empty-wish">Belum ada ucapan. Jadilah yang pertama.</p> : wishes.map((wish) => <article key={wish.id}><div><strong>{wish.name}</strong><span>{wish.date}</span></div><p>{wish.message}</p></article>)}</div>
        </section>

        <section id="location" className="section location-section">
          <p className="eyebrow">Lokasi Acara</p><h2 className="script-title">Our Venue</h2>
          <div className="venue-card"><h3>{wedding.venue}</h3><p>{wedding.address}</p><button onClick={copyAddress}>{copied ? <Check size={17} /> : <Copy size={17} />}{copied ? "Alamat Disalin" : "Salin Alamat"}</button></div>
          <div className="map"><iframe title="Peta lokasi acara" loading="lazy" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3503.3547257003265!2d108.14406207500129!3d-7.384119992625536!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e6f578a7d0b32b7%3A0x223844abba9459b2!2sMasjid%20Nurul%20Falah%20kp.nagrog!5e1!3m2!1sen!2sid!4v1797164148452!5m2!1sen!2sid" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div>
          <a className="maps-button" href={mapsUrl} target="_blank" rel="noreferrer"><Navigation size={18} /> Buka di Google Maps</a>
          <div className="gift-card">
            <p className="eyebrow">Tanda Kasih</p><h3><Gift size={19} /> Wedding Gift</h3>
            <p>Doa restu Anda merupakan hadiah terindah bagi kami. Jika berkenan berbagi tanda kasih, dapat melalui rekening berikut.</p>
            <div className="gift-address"><strong>Alamat pengiriman</strong><span>{wedding.address}</span></div>
            {wedding.gifts.map((account) => <article className="gift-account" key={`${account.bank}-${account.number}`}><div><strong>{account.bank}</strong><span>{account.name}</span><b>{account.number}</b></div><button onClick={() => copyAccount(account.number)} aria-label={`Salin rekening ${account.bank} ${account.name}`}>{copiedAccount === account.number ? <Check size={17} /> : <Copy size={17} />}{copiedAccount === account.number ? "Disalin" : "Salin"}</button></article>)}
          </div>
        </section>

        <footer><p>{wedding.couple}</p><span>26 Desember 2026</span></footer>
        <nav className="bottom-nav" aria-label="Navigasi undangan">{navItems.map((item) => { const Icon = item.icon; return <button key={item.id} className={active === item.id ? "active" : ""} onClick={() => scrollTo(item.id)}><Icon size={20} /><span>{item.label}</span></button>; })}</nav>
        {opened && <div className="music-control-wrap">
          {musicError && <span className="music-error" role="status">Musik belum dapat diputar. Tekan untuk mencoba lagi.</span>}
          <button className="music-control" type="button" onClick={toggleMusic} aria-label={musicPlaying ? "Jeda musik" : "Putar musik"} aria-pressed={musicPlaying}>
            {musicPlaying ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
        </div>}
      </div>
    </main>
  );
}
