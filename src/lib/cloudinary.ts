import crypto from "node:crypto";

import { getEnv } from "@/lib/env";

export function getCloudinaryPublicConfig() {
  return {
    cloudName: getEnv("CLOUDINARY_CLOUD_NAME"),
    apiKey: getEnv("CLOUDINARY_API_KEY")
  };
}

export function signCloudinaryParams(
  params: Record<string, string | number>
): { signature: string; timestamp: number } {
  const apiSecret = getEnv("CLOUDINARY_API_SECRET");
  const timestamp = Math.floor(Date.now() / 1000);

  const payload: Record<string, string | number> = {
    ...params,
    timestamp
  };

  const stringToSign = Object.keys(payload)
    .sort()
    .map((key) => `${key}=${payload[key]}`)
    .join("&");

  const signature = crypto
    .createHash("sha1")
    .update(stringToSign + apiSecret)
    .digest("hex");

  return {
    signature,
    timestamp
  };
}
