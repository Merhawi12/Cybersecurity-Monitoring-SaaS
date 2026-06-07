import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Protect all dashboard routes — redirect unauthenticated users to login
export default auth((req: NextRequest & { auth: { user?: { id?: string } } | null }) => {
  const { pathname } = req.nextUrl;
  const isAuthed = !!req.auth?.user?.id;

  // Already on auth pages — let through
  if (pathname.startsWith("/auth")) return NextResponse.next();

  // API routes authenticated separately (API key or session)
  if (pathname.startsWith("/api")) return NextResponse.next();

  // Dashboard routes require session
  if (!isAuthed) {
    const loginUrl = new URL("/auth/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
