import { NextResponse } from "next/server";

import { createServerSupabaseClient } from "@/lib/supabase/server";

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

    return NextResponse.json({
      isAuthenticated: true,
      user: {
        id: user.id,
        email: user.email ?? null
      }
    });
  } catch {
    return NextResponse.json({
      isAuthenticated: false,
      user: null
    });
  }
}
