import { NextResponse, type NextRequest } from "next/server";
import { LOGIN_PATH, SESSION_COOKIE } from "@/lib/auth";

// Sends anyone without a session cookie to the login page. This only checks the cookie is there:
// the API checks the session itself on every request, and scopes data to whoever it belongs to.
export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();

  const loginUrl = new URL(LOGIN_PATH, request.url);
  const { pathname, search } = request.nextUrl;
  if (pathname !== "/") loginUrl.searchParams.set("next", `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  // Everything except the login page, the API (which answers 401 itself) and static files.
  matcher: ["/((?!login|api|_next/static|_next/image|favicon.ico|.*\\.[\\w]+$).*)"],
};
