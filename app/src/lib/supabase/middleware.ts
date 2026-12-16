import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseReady } from "./env";

/** Refresh Supabase session on every request. No-op when Supabase isn't configured. */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  if (!isSupabaseReady) return response;

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(
        cookiesToSet: { name: string; value: string; options?: CookieOptions }[],
      ) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  // Touch the session to refresh it.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Protect /dashboard, /pipeline, etc. — redirect to /login if not authenticated.
  const isAuthRoute = request.nextUrl.pathname.startsWith("/login");
  const isPublic = isAuthRoute || request.nextUrl.pathname.startsWith("/auth/callback");

  // Pilote is a one-person tool: when PILOTE_ALLOWED_EMAILS is set (server
  // env, comma-separated), any other signed-in account is signed out.
  if (user && !isAllowedEmail(user.email)) {
    await supabase.auth.signOut();
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "?error=not_allowed";
    const denied = NextResponse.redirect(url);
    for (const c of response.cookies.getAll()) denied.cookies.set(c);
    return denied;
  }

  if (!user && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  return response;
}

export function isAllowedEmail(email: string | undefined, raw = process.env.PILOTE_ALLOWED_EMAILS): boolean {
  const allowed = (raw ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (allowed.length === 0) return true;
  return Boolean(email && allowed.includes(email.toLowerCase()));
}
