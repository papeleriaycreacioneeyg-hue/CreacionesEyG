import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const SUPABASE_MIDDLEWARE_TIMEOUT_MS = 3000;

function hasSupabaseAuthCookie(request: NextRequest): boolean {
  return request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-") && cookie.name.includes("-auth-token"));
}

function createAbortingFetch(controller: AbortController): typeof fetch {
  return (input, init) => {
    if (controller.signal.aborted) {
      return Promise.reject(new DOMException("Supabase middleware timeout aborted", "AbortError"));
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
