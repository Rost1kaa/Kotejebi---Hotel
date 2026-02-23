import { NextResponse } from "next/server";

import { createServerSupabaseClient } from "@/lib/supabase/server";

type ProfileRow = {
  role?: string | null;
  is_admin?: boolean | null;
};

export async function GET() {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error
    } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json({
        isAuthenticated: false,
        user: null
      });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_admin")
      .eq("id", user.id)
      .maybeSingle<ProfileRow>();

    const isAdmin = profile?.role === "admin" || Boolean(profile?.is_admin);

    return NextResponse.json({
      isAuthenticated: true,
      user: {
        id: user.id,
        email: user.email ?? null
      },
      isAdmin
    });
  } catch {
    return NextResponse.json({
      isAuthenticated: false,
      user: null
    });
  }
}
