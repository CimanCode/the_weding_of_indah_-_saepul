import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function PATCH(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  const id = Number(body.id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "ID ucapan tidak valid" }, { status: 400 });
  const { error } = await getSupabaseAdmin().from("wishes").update({ is_hidden: Boolean(body.isHidden) }).eq("id", id);
  if (error) return NextResponse.json({ error: "Gagal memperbarui ucapan" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
