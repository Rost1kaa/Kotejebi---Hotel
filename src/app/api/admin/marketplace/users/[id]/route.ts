import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { updateUserRoleAsAdmin } from "@/lib/adminDashboard";
import { getRouteAuthState } from "@/lib/auth/serverState";

const updateRoleSchema = z.object({
  role: z.enum(["user", "admin"])
});

type RouteParams = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const authState = await getRouteAuthState(request);

  if (!authState.isLoggedIn) {
    return NextResponse.json({ error: "ავტორიზაცია საჭიროა." }, { status: 401 });
  }

  if (!authState.isAdmin) {
    return NextResponse.json({ error: "წვდომა აკრძალულია." }, { status: 403 });
  }

  const payload = await request.json().catch(() => null);
  const parsed = updateRoleSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: "არასწორი მოთხოვნა." }, { status: 400 });
  }

  const { id } = await params;
  const updated = await updateUserRoleAsAdmin(id, parsed.data.role);

  if (!updated) {
    return NextResponse.json({ error: "მომხმარებელი ვერ მოიძებნა." }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
