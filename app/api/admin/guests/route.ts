import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

function guestFields(body: Record<string, unknown>) {
  const name = String(body.name || "").trim().slice(0, 100);
  const phone = String(body.phone || "").trim().slice(0, 30);
  const groupName = String(body.groupName || "").trim().slice(0, 100);
  return { name, phone, group_name: groupName || null };
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const fields = guestFields(body);
  if (!fields.name) return NextResponse.json({ error: "Nama tamu wajib diisi" }, { status: 400 });
  const code = `${fields.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "tamu"}-${randomUUID().slice(0, 8)}`;
  const { data, error } = await getSupabaseAdmin().from("guests").insert({ ...fields, code }).select("id,code,name,phone,group_name,opened_at,created_at").single();
  if (error) {
    console.error("Could not create guest.", error);
    return NextResponse.json({ error: "Gagal menambahkan tamu" }, { status: 500 });
  }
  return NextResponse.json({ guest: data }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const id = Number(body.id);
  const fields = guestFields(body);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "ID tamu tidak valid" }, { status: 400 });
  if (!fields.name) return NextResponse.json({ error: "Nama tamu wajib diisi" }, { status: 400 });
  const { data, error } = await getSupabaseAdmin().from("guests").update(fields).eq("id", id).select("id,code,name,phone,group_name,opened_at,created_at").maybeSingle();
  if (error) {
    console.error("Could not update guest.", error);
    return NextResponse.json({ error: "Gagal memperbarui tamu" }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: "Tamu tidak ditemukan" }, { status: 404 });
  return NextResponse.json({ guest: data });
}

export async function DELETE(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "ID tamu tidak valid" }, { status: 400 });
  const supabase = getSupabaseAdmin();
  const { data: guest, error: lookupError } = await supabase.from("guests").select("id,code").eq("id", id).maybeSingle();
  if (lookupError) {
    console.error("Could not find guest before deletion.", lookupError);
    return NextResponse.json({ error: "Gagal memuat data tamu" }, { status: 500 });
  }
  if (!guest) return NextResponse.json({ error: "Tamu tidak ditemukan" }, { status: 404 });

  const { error } = await supabase.from("guests").delete().eq("id", id);
  if (error) {
    console.error("Could not delete guest.", error);
    return NextResponse.json({ error: "Gagal menghapus tamu" }, { status: 500 });
  }
  const { error: rsvpCleanupError } = await supabase.from("rsvps").delete().eq("guest_code", guest.code);
  if (rsvpCleanupError) {
    console.error("Guest was deleted but related RSVP cleanup failed.", rsvpCleanupError);
    return NextResponse.json({ error: "Tamu terhapus, tetapi RSVP terkait gagal dibersihkan. Hubungi admin teknis." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
