import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const user = await requireAdmin(request);
  return NextResponse.json({ authenticated: Boolean(user), email: user?.email || null });
}
