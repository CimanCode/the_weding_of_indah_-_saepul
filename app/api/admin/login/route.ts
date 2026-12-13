import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (email !== "indah@gmail.com") return NextResponse.json({ error: "Akun admin tidak dikenal" }, { status: 403 });

  const { data, error } = await getSupabaseServer().auth.signInWithPassword({ email, password });
  if (error || !data.session) return NextResponse.json({ error: "Email atau password salah" }, { status: 401 });

  const response = NextResponse.json({ ok: true });
  response.cookies.set("admin_access_token", data.session.access_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return response;
}
