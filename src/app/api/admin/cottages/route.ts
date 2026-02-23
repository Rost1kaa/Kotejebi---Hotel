import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { getRouteAuthState } from "@/lib/auth/serverState";
import { insertCottage } from "@/lib/cottagesDb";

const createCottageSchema = z.object({
  titleKa: z.string().trim().min(2),
  titleEn: z.string().trim().optional(),
  descriptionKa: z.string().trim().min(10),
  descriptionEn: z.string().trim().optional(),
  locationKa: z.string().trim().min(2),
  locationEn: z.string().trim().optional(),
  category: z.string().trim().min(2),
  priceGel: z.number().int().nonnegative(),
  allergens: z.array(z.string().trim().min(1)).optional(),
  amenities: z.array(z.string().trim().min(1)).optional(),
  imageUrl: z.string().url(),
  isFeatured: z.boolean().optional(),
  isPublished: z.boolean().optional()
});

function makeSlug(title: string) {
  const normalized = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

  const base = normalized.length > 0 ? normalized : "cottage";
  return `${base}-${Date.now().toString(36)}`;
}

export async function POST(request: NextRequest) {
  const authState = await getRouteAuthState(request);

  if (!authState.isLoggedIn) {
    return NextResponse.json({ error: "ავტორიზაცია საჭიროა" }, { status: 401 });
  }

  if (!authState.isAdmin || !authState.userId) {
    return NextResponse.json({ error: "წვდომა აკრძალულია" }, { status: 403 });
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "არასწორი მოთხოვნა" }, { status: 400 });
  }

  const parsed = createCottageSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: "ვალიდაცია ვერ გავიდა" }, { status: 400 });
  }

  if (!parsed.data.imageUrl.startsWith("https://res.cloudinary.com/")) {
    return NextResponse.json({ error: "არასწორი სურათის წყარო" }, { status: 400 });
  }

  try {
    const created = await insertCottage({
      slug: makeSlug(parsed.data.titleEn || parsed.data.titleKa),
      titleKa: parsed.data.titleKa,
      titleEn: parsed.data.titleEn ?? null,
      descriptionKa: parsed.data.descriptionKa,
      descriptionEn: parsed.data.descriptionEn ?? null,
      locationKa: parsed.data.locationKa,
      locationEn: parsed.data.locationEn ?? null,
      category: parsed.data.category,
      priceGel: parsed.data.priceGel,
      allergens: parsed.data.allergens ?? [],
      amenities: parsed.data.amenities ?? [],
      imageUrl: parsed.data.imageUrl,
      isFeatured: parsed.data.isFeatured ?? false,
      isPublished: parsed.data.isPublished ?? true,
      createdBy: authState.userId
    });

    return NextResponse.json({ cottage: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "კოტეჯის დამატება ვერ შესრულდა" }, { status: 500 });
  }
}
