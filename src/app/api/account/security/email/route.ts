import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { getRouteAuthState } from "@/lib/auth/serverState";
import { createRouteHandlerSupabaseClient } from "@/lib/supabase/server";

const emailSchema = z.object({
  email: z.string().trim().email()
});

export async function POST(request: NextRequest) {
  const authState = await getRouteAuthState(request);

  if (!authState.isLoggedIn || !authState.userId || !authState.email) {
    return NextResponse.json({ error: "ავტორიზაცია საჭიროა." }, { status: 401 });
  }

  const payload = await request.json().catch(() => null);
  const parsed = emailSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: "არასწორი ელფოსტა." }, { status: 400 });
  }

  if (parsed.data.email.toLowerCase() === authState.email.toLowerCase()) {
    return NextResponse.json({ error: "ეს ელფოსტა უკვე გამოყენებულია." }, { status: 400 });
  }

  const response = NextResponse.json({
    success: true,
    message: "ახალი ელფოსტის დასადასტურებლად წერილი გამოგიგზავნეთ."
  });
  const supabase = createRouteHandlerSupabaseClient(request, response);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? request.nextUrl.origin;

  const { error } = await supabase.auth.updateUser(
    {
      email: parsed.data.email
    },
    {
      emailRedirectTo: `${siteUrl}/auth/callback`
    }
  );

  if (error) {
    return NextResponse.json({ error: "ელფოსტის შეცვლა ვერ შესრულდა." }, { status: 400 });
  }

  return response;
}
