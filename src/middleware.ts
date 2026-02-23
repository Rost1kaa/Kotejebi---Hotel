import { NextResponse, type NextRequest } from "next/server";

import { REDIRECT_TO_COOKIE, sanitizeRedirectPath } from "@/lib/auth/redirect";
import { createMiddlewareSupabaseClient } from "@/lib/supabase/middleware";

type ProfileRow = {
  role?: string | null;
  is_admin?: boolean | null;
};

function copyCookies(from: NextResponse, to: NextResponse) {
  from.cookies.getAll().forEach((cookie) => {
    to.cookies.set(cookie.name, cookie.value, cookie);
  });
}

function redirectToLogin(request: NextRequest, response: NextResponse) {
  const loginUrl = new URL("/login", request.url);
  const redirectPath = sanitizeRedirectPath(
    `${request.nextUrl.pathname}${request.nextUrl.search}`,
    "/dashboard"
  );

  if (redirectPath !== "/dashboard") {
    loginUrl.searchParams.set("next", redirectPath);
  }

  const redirectResponse = NextResponse.redirect(loginUrl);
  copyCookies(response, redirectResponse);
  redirectResponse.cookies.set(REDIRECT_TO_COOKIE, encodeURIComponent(redirectPath), {
    path: "/",
    maxAge: 60 * 10,
    sameSite: "lax",
    secure: request.nextUrl.protocol === "https:"
  });
  return redirectResponse;
}

function redirectToDashboard(request: NextRequest, response: NextResponse) {
  const dashboardUrl = new URL("/dashboard", request.url);
  const redirectResponse = NextResponse.redirect(dashboardUrl);
  copyCookies(response, redirectResponse);
  return redirectResponse;
}

export async function middleware(request: NextRequest) {
  let middlewareContext: ReturnType<typeof createMiddlewareSupabaseClient> | null = null;

  try {
    middlewareContext = createMiddlewareSupabaseClient(request);
  } catch {
    return NextResponse.next();
  }

  const { supabase, getResponse } = middlewareContext;

  // Refresh auth cookies on every request.
  const {
    data: { user }
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isDashboardRoute = pathname.startsWith("/dashboard");
  const isAdminRoute = pathname.startsWith("/admin");
  const isNewListingRoute =
    pathname === "/listings/new" || pathname.startsWith("/listings/new/");

  if ((isDashboardRoute || isAdminRoute || isNewListingRoute) && !user) {
    return redirectToLogin(request, getResponse());
  }

  if (isAdminRoute && user) {
    const { data } = await supabase
      .from("profiles")
      .select("role, is_admin")
      .eq("id", user.id)
      .maybeSingle();

    const profile = (data as ProfileRow | null) ?? null;

    const isAdmin = profile?.role === "admin" || Boolean(profile?.is_admin);

    if (!isAdmin) {
      return redirectToDashboard(request, getResponse());
    }
  }

  return getResponse();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"
  ]
};
