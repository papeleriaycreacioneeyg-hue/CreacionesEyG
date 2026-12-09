import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "@/middleware";

function createExpiredSessionCookieValue(): string {
  const payload = JSON.stringify({
    access_token: "expired.jwt.token",
    refresh_token: "expired-refresh-token",
    expires_at: 1000000000,
    expires_in: 3600,
    token_type: "bearer",
    user: { id: "user-123", email: "admin@creacioneseyg.cl" },
  });
  return `base64-${Buffer.from(payload, "utf-8").toString("base64url")}`;
}

describe("Middleware Supabase Session Resilience", () => {
  const originalEnv = process.env;
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    process.env = {
      ...originalEnv,
      NEXT_PUBLIC_SUPABASE_URL: "https://example-project.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-anon-key",
    };
  });

  afterEach(() => {
    process.env = originalEnv;
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("permite el paso inmediato en rutas públicas sin cookies de sesión y sin llamadas de red", async () => {
    const fetchSpy = vi.fn();
    globalThis.fetch = fetchSpy as unknown as typeof fetch;

    const req = new NextRequest("https://creaciones-ey-g-lx4k.vercel.app/");
    const start = Date.now();
    const res = await middleware(req);
    const elapsed = Date.now() - start;

    expect(res.status).toBe(200);
    expect(elapsed).toBeLessThan(200);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("aborta y responde dentro del límite cuando Supabase Auth se queda colgado", async () => {
    const fetchSpy = vi.fn(
      (_input: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => {
            reject(new DOMException("The operation was aborted", "AbortError"));
          });
        })
    );
    globalThis.fetch = fetchSpy as unknown as typeof fetch;

    const req = new NextRequest("https://creaciones-ey-g-lx4k.vercel.app/", {
      headers: {
        cookie: `sb-example-project-auth-token=${createExpiredSessionCookieValue()}`,
      },
    });

    const start = Date.now();
    const res = await middleware(req);
    const elapsed = Date.now() - start;

    expect(res.status).toBe(200);
    expect(elapsed).toBeLessThan(4000);
    expect(fetchSpy).toHaveBeenCalled();
  }, 10000);

  it("corta los reintentos de Supabase Auth (30s) cuando Supabase devuelve 503", async () => {
    const fetchSpy = vi.fn(async () => {
      return new Response(JSON.stringify({ message: "Project paused or unavailable" }), {
        status: 503,
        headers: { "Content-Type": "application/json" },
      });
    });
    globalThis.fetch = fetchSpy as unknown as typeof fetch;

    const req = new NextRequest("https://creaciones-ey-g-lx4k.vercel.app/", {
      headers: {
        cookie: `sb-example-project-auth-token=${createExpiredSessionCookieValue()}`,
      },
    });

    const start = Date.now();
    const res = await middleware(req);
    const elapsed = Date.now() - start;

    expect(res.status).toBe(200);
    expect(elapsed).toBeLessThan(4000);
    expect(fetchSpy).toHaveBeenCalled();
  }, 10000);

  it("refresca la sesión y propaga las cookies cuando Supabase Auth responde normalmente", async () => {
    const newExpiresAt = Math.floor(Date.now() / 1000) + 3600;
    const fetchSpy = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.includes("/token?grant_type=refresh_token")) {
        return new Response(
          JSON.stringify({
            access_token: "new.jwt.token",
            refresh_token: "new-refresh-token",
            expires_in: 3600,
            expires_at: newExpiresAt,
            token_type: "bearer",
            user: { id: "user-123", email: "admin@creacioneseyg.cl" },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response(
        JSON.stringify({
          id: "user-123",
          email: "admin@creacioneseyg.cl",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    });
    globalThis.fetch = fetchSpy as unknown as typeof fetch;

    const req = new NextRequest("https://creaciones-ey-g-lx4k.vercel.app/admin", {
      headers: {
        cookie: `sb-example-project-auth-token=${createExpiredSessionCookieValue()}`,
      },
    });

    const res = await middleware(req);

    expect(res.status).toBe(200);
    // 1) POST /token?grant_type=refresh_token, 2) GET /user
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    const setCookieHeader = res.headers.get("set-cookie");
    expect(setCookieHeader).toContain("sb-example-project-auth-token=");
  });
});
