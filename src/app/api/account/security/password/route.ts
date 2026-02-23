import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { getRouteAuthState } from "@/lib/auth/serverState";
import { createRouteHandlerSupabaseClient } from "@/lib/supabase/server";

const passwordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
  confirmPassword: z.string().min(8)
});

export async function POST(request: NextRequest) {
  const authState = await getRouteAuthState(request);

  if (!authState.isLoggedIn || !authState.userId || !authState.email) {
    return NextResponse.json({ error: "ავტორიზაცია საჭიროა." }, { status: 401 });
  }

  const payload = await request.json().catch(() => null);
  const parsed = passwordSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: "არასწორი მონაცემებია." }, { status: 400 });
  }

  if (parsed.data.newPassword !== parsed.data.confirmPassword) {
    return NextResponse.json({ error: "ახალი პაროლები არ ემთხვევა." }, { status: 400 });
  }

  const response = NextResponse.json({ success: true });
  const supabase = createRouteHandlerSupabaseClient(request, response);

  const { error: checkError } = await supabase.auth.signInWithPassword({
    email: authState.email,
    password: parsed.data.currentPassword
  });

  if (checkError) {
    return NextResponse.json({ error: "მიმდინარე პაროლი არასწორია." }, { status: 400 });
  }

  const { error: updateError } = await supabase.auth.updateUser({
    password: parsed.data.newPassword
  });

  if (updateError) {
    return NextResponse.json({ error: "პაროლის შეცვლა ვერ შესრულდა." }, { status: 400 });
  }

  return response;
}
