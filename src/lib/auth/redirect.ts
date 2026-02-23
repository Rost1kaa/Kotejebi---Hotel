export function sanitizeRedirectPath(path: string | null | undefined): string {
  if (!path) {
    return "/";
  }

  if (!path.startsWith("/") || path.startsWith("//")) {
    return "/";
  }

  return path;
}
