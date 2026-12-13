import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase";

export async function GET(request: Request) {
  const code = new URL(request.url).searchParams.get("code");
  if (!code) return NextResponse.json({ name: null });
  const { data, error } = await getSupabaseServer().from("guests").select("name").eq("code", code).maybeSingle();
  if (error) return NextResponse.json({ error: "Gagal memuat tamu" }, { status: 500 });
  return NextResponse.json({ name: data?.name || null });
}
