import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { verifyCaptchaToken } from "@/lib/auth/captcha";
import { getClientIp } from "@/lib/auth/ip";
import { getEnv } from "@/lib/env";
import { getServerMessage } from "@/lib/i18n/messages";
import { defaultLocale, isLocale } from "@/lib/i18n/types";
import { enforceAuthRateLimit } from "@/lib/rateLimitDb";

const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  password: z.string().min(8),
  captchaToken: z.string().min(1),
  locale: z.string().optional()
});

function getSiteUrl(request: NextRequest) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (siteUrl) {
    return siteUrl;
  }

  return request.nextUrl.origin;
}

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

  const parsed = registerSchema.safeParse(payload);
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
      action: "register",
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

    const cookiesToSet: {
      name: string;
      value: string;
      options?: CookieOptions;
    }[] = [];

    const supabase = createServerClient(
      getEnv("NEXT_PUBLIC_SUPABASE_URL"),
      getEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(nextCookies) {
            nextCookies.forEach((cookie) => cookiesToSet.push(cookie));
          }
        }
      }
    );

    const { data, error } = await supabase.auth.signUp({
      email,
      password: parsed.data.password,
      options: {
        data: {
          full_name: parsed.data.fullName
        },
        emailRedirectTo: `${getSiteUrl(request)}/auth/callback`
      }
    });

    if (error) {
      const isAlreadyExists = /already|registered|exists/i.test(error.message);

      return NextResponse.json(
        {
          error: isAlreadyExists
            ? getServerMessage(locale, "emailAlreadyUsed")
            : getServerMessage(locale, "registrationFailed")
        },
        { status: 400 }
      );
    }

    const response = NextResponse.json({
      success: true,
      requiresEmailConfirmation: !data.session
    });

    cookiesToSet.forEach(({ name, value, options }) => {
      response.cookies.set(name, value, options);
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: getServerMessage(locale, "genericServerError") },
      { status: 500 }
    );
  }
}
