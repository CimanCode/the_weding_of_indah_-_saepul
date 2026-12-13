import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase";

export async function GET(request: Request) {
  const supabase = getSupabaseServer();
  const page = Math.max(1, Number(new URL(request.url).searchParams.get("page") || 1));
  const from = (page - 1) * 20;
  const { data, error, count } = await supabase
    .from("wishes")
    .select("id,name,message,created_at", { count: "exact" })
    .eq("is_hidden", false)
    .order("created_at", { ascending: false })
    .range(from, from + 19);
  if (error) return NextResponse.json({ error: "Gagal mengambil ucapan" }, { status: 500 });
  return NextResponse.json({ items: data?.map((item) => ({ id: item.id, name: item.name, message: item.message, date: new Date(item.created_at).toLocaleDateString("id-ID") })) || [], page, total: count || 0 });
}

export async function POST(request: Request) {
  const body = await request.json();
  const name = String(body.name || "Tamu Undangan").trim().slice(0, 80);
  const message = String(body.message || "").trim().slice(0, 500);
  if (!message) return NextResponse.json({ error: "Ucapan tidak boleh kosong" }, { status: 400 });
  const { error } = await getSupabaseServer().from("wishes").insert({ name, message });
  if (error) return NextResponse.json({ error: "Gagal mengirim ucapan" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
