import { createServerClient } from "@supabase/ssr";
import type { NextRequest } from "next/server";

import { getEnv } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type AuthState = {
  isLoggedIn: boolean;
  isAdmin: boolean;
  userId: string | null;
  email: string | null;
  fullName: string | null;
};

const anonymousAuthState: AuthState = {
  isLoggedIn: false,
  isAdmin: false,
  userId: null,
  email: null,
  fullName: null
};

export async function getServerAuthState(): Promise<AuthState> {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (!user) {
      return anonymousAuthState;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("is_admin, full_name")
      .eq("id", user.id)
      .maybeSingle();

    return {
      isLoggedIn: true,
      isAdmin: Boolean(profile?.is_admin),
      userId: user.id,
      email: user.email ?? null,
      fullName:
        typeof profile?.full_name === "string" && profile.full_name.length > 0
          ? profile.full_name
          : typeof user.user_metadata?.full_name === "string"
            ? user.user_metadata.full_name
            : null
    };
  } catch {
    return anonymousAuthState;
  }
}

export async function getRouteAuthState(request: NextRequest): Promise<AuthState> {
  try {
    const supabase = createServerClient(
      getEnv("NEXT_PUBLIC_SUPABASE_URL"),
      getEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll() {
            // No cookie writes required in this helper.
          }
        }
      }
    );

    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (!user) {
      return anonymousAuthState;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("is_admin, full_name")
      .eq("id", user.id)
      .maybeSingle();

    return {
      isLoggedIn: true,
      isAdmin: Boolean(profile?.is_admin),
      userId: user.id,
      email: user.email ?? null,
      fullName:
        typeof profile?.full_name === "string" && profile.full_name.length > 0
          ? profile.full_name
          : typeof user.user_metadata?.full_name === "string"
            ? user.user_metadata.full_name
            : null
    };
  } catch {
    return anonymousAuthState;
  }
}
