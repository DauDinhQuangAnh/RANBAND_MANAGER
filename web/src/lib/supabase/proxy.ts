import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublicEnv } from "./env";

function hasSupabaseAuthCookie(request: NextRequest): boolean {
  return request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-") && cookie.name.includes("-auth-token"));
}

export async function updateSession(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isPortalRoute = pathname.startsWith("/portal");
  const isLoginRoute = pathname === "/portal/login";

  let supabaseResponse = NextResponse.next({ request });

  const env = getSupabasePublicEnv();
  if (!env) {
    return supabaseResponse;
  }

  if (isPortalRoute) {
    supabaseResponse.headers.set("Cache-Control", "private, no-store");
  }

  // Fast-path: không có cookie phiên Supabase -> không cần gọi mạng xác thực!
  if (!hasSupabaseAuthCookie(request)) {
    if (isPortalRoute && !isLoginRoute) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/portal/login";
      loginUrl.search = "";
      loginUrl.searchParams.set("next", pathname + request.nextUrl.search);
      const redirectResp = NextResponse.redirect(loginUrl);
      redirectResp.headers.set("Cache-Control", "private, no-store");
      return redirectResp;
    }
    return supabaseResponse;
  }

  const supabase = createServerClient(env.url, env.key, {
    cookieOptions: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    },
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        if (isPortalRoute) {
          supabaseResponse.headers.set("Cache-Control", "private, no-store");
        }
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
      },
    },
  });

  // getClaims() xác thực chữ ký JWT cục bộ bằng khóa công khai (nhanh hơn nhiều so với gọi mạng getUser).
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (isPortalRoute && !isLoginRoute && !claims) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/portal/login";
    loginUrl.search = "";
    loginUrl.searchParams.set("next", pathname + request.nextUrl.search);
    loginUrl.searchParams.set("reason", "expired");
    const redirectResp = NextResponse.redirect(loginUrl);
    redirectResp.headers.set("Cache-Control", "private, no-store");
    // Xóa cookie phiên hết hạn để tránh vòng lặp redirect với LoginForm.
    for (const cookie of request.cookies.getAll()) {
      if (cookie.name.startsWith("sb-") && cookie.name.includes("-auth-token")) {
        redirectResp.cookies.delete(cookie.name);
      }
    }
    return redirectResp;
  }

  return supabaseResponse;
}
