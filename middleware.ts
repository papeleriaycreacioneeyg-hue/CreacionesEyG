import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const SUPABASE_MIDDLEWARE_TIMEOUT_MS = 4000;
const AUTH_REFRESH_PREFIXES = ["/admin", "/mi-cuenta"];

function requiresSessionRefresh(pathname: string): boolean {
  return AUTH_REFRESH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function hasSupabaseAuthCookie(request: NextRequest): boolean {
  return request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-") && cookie.name.includes("-auth-token"));
}

function createAbortingFetch(controller: AbortController): typeof fetch {
  return (input, init) => {
    if (controller.signal.aborted) {
      return Promise.reject(new Error("Supabase middleware timeout aborted"));
    }

    if (!init?.signal) {
      return fetch(input, { ...init, signal: controller.signal });
    }

    if (
      typeof AbortSignal !== "undefined" &&
      "any" in AbortSignal &&
      typeof AbortSignal.any === "function"
    ) {
      return fetch(input, {
        ...init,
        signal: AbortSignal.any([init.signal, controller.signal]),
      });
    }

    return fetch(input, { ...init, signal: controller.signal });
  };
}

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  // Public routes (/, /productos, etc.) do not read user auth and must never block on Supabase in Edge
  if (!requiresSessionRefresh(request.nextUrl.pathname)) {
    return supabaseResponse;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey || !supabaseUrl.startsWith("http")) {
    return supabaseResponse;
  }

  // Skip Supabase Auth round-trips when the request carries no session cookie
  if (!hasSupabaseAuthCookie(request)) {
    return supabaseResponse;
  }

  const controller = new AbortController();
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  let responseFinalized = false;

  try {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      global: {
        fetch: createAbortingFetch(controller),
      },
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          if (responseFinalized) return;
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    });

    const timeoutPromise = new Promise<"timeout">((resolve) => {
      timeoutId = setTimeout(() => {
        controller.abort();
        resolve("timeout");
      }, SUPABASE_MIDDLEWARE_TIMEOUT_MS);
    });

    // Bound session verification/refresh so Edge Middleware never hits Vercel's 504 timeout
    const authPromise = supabase.auth.getUser().catch(() => undefined);
    const outcome = await Promise.race([authPromise, timeoutPromise]);

    if (outcome === "timeout") {
      console.warn(
        `Middleware Supabase session refresh timed out after ${SUPABASE_MIDDLEWARE_TIMEOUT_MS}ms`
      );
    }
  } catch (error) {
    console.error("Middleware Supabase update error:", error);
  } finally {
    responseFinalized = true;
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public (public static assets)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
