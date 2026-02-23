import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import {
  deleteListingAsAdmin,
  updateListingStatusAsAdmin
} from "@/lib/adminDashboard";
import { getRouteAuthState } from "@/lib/auth/serverState";

const updateStatusSchema = z.object({
  status: z.enum(["active", "archived"])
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
  const parsed = updateStatusSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: "არასწორი მოთხოვნა." }, { status: 400 });
  }

  const { id } = await params;
  const updated = await updateListingStatusAsAdmin(id, parsed.data.status);

  if (!updated) {
    return NextResponse.json({ error: "ლისტინგი ვერ მოიძებნა." }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const authState = await getRouteAuthState(request);

  if (!authState.isLoggedIn) {
    return NextResponse.json({ error: "ავტორიზაცია საჭიროა." }, { status: 401 });
  }

  if (!authState.isAdmin) {
    return NextResponse.json({ error: "წვდომა აკრძალულია." }, { status: 403 });
  }

  const { id } = await params;
  const deleted = await deleteListingAsAdmin(id);

  if (!deleted) {
    return NextResponse.json({ error: "ლისტინგი ვერ მოიძებნა." }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
