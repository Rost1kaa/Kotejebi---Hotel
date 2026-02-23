import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { verifyCaptchaToken } from "@/lib/auth/captcha";
import { getClientIp } from "@/lib/auth/ip";
import { defaultLocale, isLocale } from "@/lib/i18n/types";
import { getServerMessage } from "@/lib/i18n/messages";
import { enforceAuthRateLimit } from "@/lib/rateLimitDb";
import { createRouteHandlerSupabaseClient } from "@/lib/supabase/server";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
  captchaToken: z.string().min(1),
  locale: z.string().optional()
});

export async function POST(request: NextRequest) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: getServerMessage(defaultLocale, "invalidPayload") },
      { status: 400 }
    );
  }

  const parsed = loginSchema.safeParse(payload);
  const locale =
    parsed.success && isLocale(parsed.data.locale) ? parsed.data.locale : defaultLocale;

  if (!parsed.success) {
    return NextResponse.json(
      { error: getServerMessage(locale, "invalidPayload") },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const ip = getClientIp(request.headers);

  try {
    const rateLimitResult = await enforceAuthRateLimit({
      action: "login",
      email,
      ip
    });

    if (rateLimitResult.blocked) {
      return NextResponse.json(
        { error: getServerMessage(locale, "tooManyAttempts") },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateLimitResult.retryAfterSeconds)
          }
        }
      );
    }

    const captchaResult = await verifyCaptchaToken({
      token: parsed.data.captchaToken,
      remoteIp: ip === "unknown" ? undefined : ip
    });

    if (!captchaResult.success) {
      return NextResponse.json(
        { error: getServerMessage(locale, "captchaFailed") },
        { status: 400 }
      );
    }

    const response = NextResponse.json({ success: true });
    const supabase = createRouteHandlerSupabaseClient(request, response);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: parsed.data.password
    });

    if (error) {
      return NextResponse.json(
        { error: getServerMessage(locale, "invalidCredentials") },
        { status: 401 }
      );
    }

    return response;
  } catch {
    return NextResponse.json(
      { error: getServerMessage(locale, "genericServerError") },
      { status: 500 }
    );
  }
}
