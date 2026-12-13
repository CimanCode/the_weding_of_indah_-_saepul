import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const supabase = getSupabaseAdmin();
  const [guests, rsvps, wishes] = await Promise.all([
    supabase.from("guests").select("id,code,name,phone,group_name,opened_at,created_at").order("created_at", { ascending: false }),
    supabase.from("rsvps").select("id,guest_id,guest_code,status,pax,updated_at").order("updated_at", { ascending: false }),
    supabase.from("wishes").select("id,name,message,is_hidden,created_at").order("created_at", { ascending: false }).limit(500),
  ]);

  const error = guests.error || rsvps.error || wishes.error;
  if (error) {
    console.error("Could not load admin dashboard data.", error);
    return NextResponse.json({ error: "Gagal memuat data pengelolaan undangan" }, { status: 500 });
  }

  return NextResponse.json({
    guests: guests.data,
    rsvps: rsvps.data,
    wishes: wishes.data,
  });
}
