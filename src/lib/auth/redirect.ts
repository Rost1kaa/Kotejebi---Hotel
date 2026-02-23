export const DEFAULT_AUTH_REDIRECT_PATH = "/dashboard";
export const REDIRECT_TO_COOKIE = "redirect_to";

export function sanitizeRedirectPath(
  path: string | null | undefined,
  fallback = DEFAULT_AUTH_REDIRECT_PATH
): string {
  if (!path) {
    return fallback;
  }

  if (!path.startsWith("/") || path.startsWith("//")) {
    return fallback;
  }

  return path;
}
