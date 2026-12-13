import { NextRequest } from "next/server";
import { getSupabaseServer } from "@/lib/supabase";

export async function requireAdmin(request: NextRequest) {
  const accessToken = request.cookies.get("admin_access_token")?.value;
  if (!accessToken) return null;
  const supabase = getSupabaseServer();
  const { data, error } = await supabase.auth.getUser(accessToken);
  if (error || !data.user) return null;
  if (data.user.email !== "indah@gmail.com") return null;
  return data.user;
}
