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

type ProfileRow = {
  is_admin?: boolean | null;
  role?: string | null;
  full_name?: string | null;
};

function mapAuthState(user: { id: string; email?: string | null; user_metadata?: unknown }, profile: ProfileRow | null): AuthState {
  const fullNameFromProfile = typeof profile?.full_name === "string" ? profile.full_name.trim() : "";
  const metadata = user.user_metadata as { full_name?: unknown } | undefined;
  const fullNameFromMetadata = typeof metadata?.full_name === "string" ? metadata.full_name.trim() : "";

  return {
    isLoggedIn: true,
    isAdmin: profile?.role === "admin" || Boolean(profile?.is_admin),
    userId: user.id,
    email: user.email ?? null,
    fullName: fullNameFromProfile || fullNameFromMetadata || null
  };
}

export async function getServerAuthState(): Promise<AuthState> {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error: authError
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return anonymousAuthState;
    }

    let profile: ProfileRow | null = null;

    try {
      const { data } = await supabase
        .from("profiles")
        .select("is_admin, role, full_name")
        .eq("id", user.id)
        .maybeSingle<ProfileRow>();

      profile = data ?? null;
    } catch {
      profile = null;
    }

    return mapAuthState(user, profile);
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
      data: { user },
      error: authError
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return anonymousAuthState;
    }

    let profile: ProfileRow | null = null;

    try {
      const { data } = await supabase
        .from("profiles")
        .select("is_admin, role, full_name")
        .eq("id", user.id)
        .maybeSingle<ProfileRow>();

      profile = data ?? null;
    } catch {
      profile = null;
    }

    return mapAuthState(user, profile);
  } catch {
    return anonymousAuthState;
  }
}
