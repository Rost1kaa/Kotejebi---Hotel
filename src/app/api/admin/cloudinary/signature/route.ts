import { NextRequest, NextResponse } from "next/server";

import { getRouteAuthState } from "@/lib/auth/serverState";
import { getCloudinaryPublicConfig, signCloudinaryParams } from "@/lib/cloudinary";

export async function POST(request: NextRequest) {
  const authState = await getRouteAuthState(request);

  if (!authState.isLoggedIn) {
    return NextResponse.json({ error: "ავტორიზაცია საჭიროა" }, { status: 401 });
  }

  if (!authState.isAdmin) {
    return NextResponse.json({ error: "წვდომა აკრძალულია" }, { status: 403 });
  }

  const folder = "kotejebi/cottages";
  const { signature, timestamp } = signCloudinaryParams({ folder });
  const { cloudName, apiKey } = getCloudinaryPublicConfig();

  return NextResponse.json({
    signature,
    timestamp,
    folder,
    cloudName,
    apiKey
  });
}
