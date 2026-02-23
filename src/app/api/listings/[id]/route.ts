import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { getRouteAuthState } from "@/lib/auth/serverState";
import { georgianCities } from "@/lib/marketplace";
import { createRouteHandlerSupabaseClient } from "@/lib/supabase/server";

const updateListingSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(20).max(5000),
  phone: z.string().trim().min(6).max(30),
  city: z.string().trim().refine((value) => georgianCities.includes(value as never)),
  pricePerNight: z.number().int().min(0),
  imageUrl: z.string().url().refine((value) => value.startsWith("https://res.cloudinary.com/"))
});

type RouteParams = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const authState = await getRouteAuthState(request);

  if (!authState.isLoggedIn || !authState.userId) {
    return NextResponse.json({ error: "ავტორიზაცია საჭიროა" }, { status: 401 });
  }

  const { id } = await params;

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "არასწორი მოთხოვნა" }, { status: 400 });
  }

  const parsed = updateListingSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: "ვალიდაცია ვერ გავიდა" }, { status: 400 });
  }

  const response = NextResponse.json({ ok: true });
  const supabase = createRouteHandlerSupabaseClient(request, response);

  const { error } = await supabase
    .from("listings")
    .update({
      title: parsed.data.title,
      description: parsed.data.description,
      phone: parsed.data.phone,
      city: parsed.data.city,
      price_per_night: parsed.data.pricePerNight,
      image_url: parsed.data.imageUrl
    })
    .eq("id", id)
    .eq("user_id", authState.userId);

  if (error) {
    return NextResponse.json({ error: "განახლება ვერ შესრულდა" }, { status: 400 });
  }

  return response;
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const authState = await getRouteAuthState(request);

  if (!authState.isLoggedIn || !authState.userId) {
    return NextResponse.json({ error: "ავტორიზაცია საჭიროა" }, { status: 401 });
  }

  const { id } = await params;
  const response = NextResponse.json({ ok: true });
  const supabase = createRouteHandlerSupabaseClient(request, response);

  const { error } = await supabase
    .from("listings")
    .delete()
    .eq("id", id)
    .eq("user_id", authState.userId);

  if (error) {
    return NextResponse.json({ error: "წაშლა ვერ შესრულდა" }, { status: 400 });
  }

  return response;
}
