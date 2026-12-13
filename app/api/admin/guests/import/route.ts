import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function POST(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "File CSV diperlukan" }, { status: 400 });
  const lines = (await file.text()).split(/\r?\n/).filter(Boolean);
  const rows = [];
  for (const line of lines.slice(1)) {
    const [name = "", phone = "", groupName = ""] = line.split(",").map((value) => value.trim().replace(/^"|"$/g, ""));
    if (!name) continue;
    const code = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "-" + Math.random().toString(36).slice(2, 7);
    rows.push({ code, name, phone, group_name: groupName });
  }
  const { error } = await getSupabaseAdmin().from("guests").insert(rows);
  if (error) return NextResponse.json({ error: "Gagal mengimpor tamu" }, { status: 500 });
  return NextResponse.json({ imported: rows.length });
}
