export function verifyAdminPassword(password: string | null | undefined) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || !password) {
    return false;
  }
  return password === expected;
}

export function getAdminPasswordFromRequest(request: Request) {
  return (
    request.headers.get("x-admin-password") ||
    new URL(request.url).searchParams.get("password")
  );
}
