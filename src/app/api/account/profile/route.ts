import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { updateUserAccountProfile } from "@/lib/account";
import { getRouteAuthState } from "@/lib/auth/serverState";

const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  phone: z.string().trim().max(30).optional().or(z.literal(""))
});

export async function PATCH(request: NextRequest) {
  const authState = await getRouteAuthState(request);

  if (!authState.isLoggedIn || !authState.userId) {
    return NextResponse.json({ error: "ავტორიზაცია საჭიროა." }, { status: 401 });
  }

  const payload = await request.json().catch(() => null);
  const parsed = profileSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: "არასწორი მონაცემებია." }, { status: 400 });
  }

  try {
    const profile = await updateUserAccountProfile(authState.userId, {
      fullName: parsed.data.fullName,
      phone: parsed.data.phone ? parsed.data.phone : null
    });

    if (!profile) {
      return NextResponse.json({ error: "პროფილი ვერ მოიძებნა." }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      profile
    });
  } catch {
    return NextResponse.json(
      { error: "პროფილის განახლება ვერ შესრულდა." },
      { status: 500 }
    );
  }
}
