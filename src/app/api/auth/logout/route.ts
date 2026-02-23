import { NextRequest, NextResponse } from "next/server";

import { REDIRECT_TO_COOKIE } from "@/lib/auth/redirect";
import { createRouteHandlerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const response = NextResponse.json({ success: true });
  const supabase = createRouteHandlerSupabaseClient(request, response);

  await supabase.auth.signOut();
  response.cookies.set(REDIRECT_TO_COOKIE, "", {
    path: "/",
    maxAge: 0,
    sameSite: "lax"
  });

  return response;
}
