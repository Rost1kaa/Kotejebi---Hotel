import { getEnv } from "@/lib/env";

type VerifyCaptchaInput = {
  token: string;
  remoteIp?: string;
};

type VerifyCaptchaResult = {
  success: boolean;
  score?: number;
  errorCodes?: string[];
};

export async function verifyCaptchaToken({
  token,
  remoteIp
}: VerifyCaptchaInput): Promise<VerifyCaptchaResult> {
  try {
    const secret = getEnv("RECAPTCHA_SECRET_KEY");

    const params = new URLSearchParams();
    params.append("secret", secret);
    params.append("response", token);
    if (remoteIp) {
      params.append("remoteip", remoteIp);
    }

    const response = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: params.toString(),
      cache: "no-store"
    });

    if (!response.ok) {
      return { success: false };
    }

    const data = (await response.json()) as {
      success: boolean;
      score?: number;
      "error-codes"?: string[];
    };

    return {
      success: data.success,
      score: data.score,
      errorCodes: data["error-codes"]
    };
  } catch {
    return { success: false };
  }
}
