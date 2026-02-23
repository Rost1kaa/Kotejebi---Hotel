"use client";

import { useState } from "react";

import {
  DEFAULT_AUTH_REDIRECT_PATH,
  REDIRECT_TO_COOKIE,
  sanitizeRedirectPath
} from "@/lib/auth/redirect";
import { useLocale } from "@/lib/providers/LocaleProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type GoogleOAuthButtonProps = {
  nextPath?: string;
};

function persistRedirectTarget(path: string) {
  const encodedPath = encodeURIComponent(path);
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${REDIRECT_TO_COOKIE}=${encodedPath}; Path=/; Max-Age=600; SameSite=Lax${secure}`;
}

export function GoogleOAuthButton({
  nextPath = DEFAULT_AUTH_REDIRECT_PATH
}: GoogleOAuthButtonProps) {
  const { t } = useLocale();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGoogleSignIn() {
    setLoading(true);
    setError(null);

    try {
      const safeNextPath = sanitizeRedirectPath(nextPath, DEFAULT_AUTH_REDIRECT_PATH);
      persistRedirectTarget(safeNextPath);

      const redirectTo = `${window.location.origin}/auth/callback`;

      const supabase = getSupabaseBrowserClient();
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo
        }
      });

      if (oauthError) {
        setError(oauthError.message);
      }
    } catch {
      setError(t("auth.genericError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={loading}
        className="flex w-full items-center justify-center gap-3 rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-70"
      >
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8-3.3 0-6-2.8-6-6.2s2.7-6.2 6-6.2c1.9 0 3.2.8 3.9 1.5l2.7-2.6C17 2.8 14.7 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.3-.2-2H12z"
            />
          </svg>
        </span>
        {loading ? t("common.loading") : t("auth.googleButton")}
      </button>
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
    </div>
  );
}
