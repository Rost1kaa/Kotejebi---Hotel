import { NextRequest, NextResponse } from "next/server";

import { getRouteAuthState } from "@/lib/auth/serverState";
import { getCloudinaryPublicConfig, signCloudinaryParams } from "@/lib/cloudinary";

export async function POST(request: NextRequest) {
  const authState = await getRouteAuthState(request);

  if (!authState.isLoggedIn) {
    return NextResponse.json({ error: "ავტორიზაცია საჭიროა" }, { status: 401 });
  }

  const folder = "kotejebi/listings";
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
