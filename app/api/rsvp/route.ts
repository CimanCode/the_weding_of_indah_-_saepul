import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.status || !["hadir", "tidak", "ragu"].includes(body.status)) return NextResponse.json({ error: "Status tidak valid" }, { status: 400 });
    const pax = Number(body.pax);
    if (!Number.isInteger(pax) || pax < 1 || pax > 5) return NextResponse.json({ error: "Jumlah tamu tidak valid" }, { status: 400 });
    const guestCode = String(body.guestCode || "public").slice(0, 120);
    const supabase = getSupabaseServer();

    const { data: existing } = await supabase.from("rsvps").select("id").eq("guest_code", guestCode).maybeSingle();
    const query = existing
      ? supabase.from("rsvps").update({ status: body.status, pax }).eq("id", existing.id)
      : supabase.from("rsvps").insert({ guest_code: guestCode, status: body.status, pax });
    const { error } = await query;
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: "Gagal menyimpan RSVP" }, { status: 500 });
  }
}
