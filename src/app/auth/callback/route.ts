import { NextRequest, NextResponse } from "next/server";

import {
  DEFAULT_AUTH_REDIRECT_PATH,
  REDIRECT_TO_COOKIE,
  sanitizeRedirectPath
} from "@/lib/auth/redirect";
import { createRouteHandlerSupabaseClient } from "@/lib/supabase/server";

function decodeRedirectPath(value: string | undefined) {
  if (!value) {
    return null;
  }

  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

function clearRedirectCookie(response: NextResponse) {
  response.cookies.set(REDIRECT_TO_COOKIE, "", {
    path: "/",
    maxAge: 0,
    sameSite: "lax"
  });
}

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");

  const decodedCookieRedirect = decodeRedirectPath(
    request.cookies.get(REDIRECT_TO_COOKIE)?.value
  );
  const redirectFromCookie = decodedCookieRedirect
    ? sanitizeRedirectPath(decodedCookieRedirect, DEFAULT_AUTH_REDIRECT_PATH)
    : null;
  const redirectFromQuery = sanitizeRedirectPath(
    requestUrl.searchParams.get("next"),
    DEFAULT_AUTH_REDIRECT_PATH
  );
  const redirectPath = redirectFromCookie || redirectFromQuery;

  if (!code) {
    const response = NextResponse.redirect(new URL("/login", requestUrl.origin));
    clearRedirectCookie(response);
    return response;
  }

  const response = NextResponse.redirect(new URL(redirectPath, requestUrl.origin));
  const supabase = createRouteHandlerSupabaseClient(request, response);
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    const loginResponse = NextResponse.redirect(new URL("/login", requestUrl.origin));
    clearRedirectCookie(loginResponse);
    return loginResponse;
  }

  clearRedirectCookie(response);
  return response;
}
