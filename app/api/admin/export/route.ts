import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data, error } = await getSupabaseAdmin().from("rsvps").select("guest_code,status,pax").order("updated_at", { ascending: false });
  if (error) return NextResponse.json({ error: "Gagal mengekspor RSVP" }, { status: 500 });
  const csv = ["guestCode,status,pax", ...(data || []).map((item) => `${item.guest_code},${item.status},${item.pax}`)].join("\n");
  return new NextResponse(csv, { headers: { "Content-Type": "text/csv", "Content-Disposition": "attachment; filename=rekap-rsvp.csv" } });
}
