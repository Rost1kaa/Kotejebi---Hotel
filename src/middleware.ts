import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { REDIRECT_TO_COOKIE, sanitizeRedirectPath } from "@/lib/auth/redirect";

type ProfileRow = {
  role?: string | null;
  is_admin?: boolean | null;
};

function copyResponseCookies(from: NextResponse, to: NextResponse) {
  from.cookies.getAll().forEach((cookie) => {
    to.cookies.set(cookie.name, cookie.value, cookie);
  });
}

function buildLoginRedirect(request: NextRequest, response: NextResponse) {
  const loginUrl = new URL("/login", request.url);
  const redirectPath = sanitizeRedirectPath(
    `${request.nextUrl.pathname}${request.nextUrl.search}`,
    "/dashboard"
  );

  if (redirectPath !== "/dashboard") {
    loginUrl.searchParams.set("next", redirectPath);
  }

  const redirectResponse = NextResponse.redirect(loginUrl);
  copyResponseCookies(response, redirectResponse);
  redirectResponse.cookies.set(REDIRECT_TO_COOKIE, encodeURIComponent(redirectPath), {
    path: "/",
    maxAge: 60 * 10,
    sameSite: "lax",
    secure: request.nextUrl.protocol === "https:"
  });
  return redirectResponse;
}

function buildDashboardRedirect(request: NextRequest, response: NextResponse) {
  const dashboardUrl = new URL("/dashboard", request.url);
  const redirectResponse = NextResponse.redirect(dashboardUrl);
  copyResponseCookies(response, redirectResponse);
  return redirectResponse;
}

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers
    }
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return response;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options?: CookieOptions }[]) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));

        response = NextResponse.next({
          request: {
            headers: request.headers
          }
        });

        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      }
    }
  });

  const {
    data: { user }
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isDashboardRoute = pathname.startsWith("/dashboard");
  const isAdminRoute = pathname.startsWith("/admin");

  if ((isDashboardRoute || isAdminRoute) && !user) {
    return buildLoginRedirect(request, response);
  }

  if (isAdminRoute && user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_admin")
      .eq("id", user.id)
      .maybeSingle<ProfileRow>();

    const isAdmin = profile?.role === "admin" || Boolean(profile?.is_admin);
    if (!isAdmin) {
      return buildDashboardRedirect(request, response);
    }
  }

  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"]
};
