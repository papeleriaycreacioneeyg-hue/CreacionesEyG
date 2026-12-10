# Registro de Corrección Urgente (Hotfix)

## Identificador y Datos
* **ID:** `HOTFIX-20261209-middleware-timeout`
* **Fecha:** `2026-12-09`
* **Severidad:** `CRÍTICA`
* **Estado:** `IN PROGRESS`

---

## 1. Incidente y Comportamiento Observado
* **Descripción del fallo:** Al abrir el sitio publicado (`https://creaciones-ey-g-lx4k.vercel.app/`), Vercel Routing Middleware responde con error `504 MIDDLEWARE_INVOCATION_TIMEOUT` (`Routing Middleware for this page took too long to respond`).
* **Impacto:** Bloqueo de acceso al sitio público y rutas protegidas cuando hay cookies de sesión Supabase y el servicio de Auth está lento, pausado o inalcanzable.
* **Evidencia del error:**
  ```text
  504 MIDDLEWARE_INVOCATION_TIMEOUT
  Routing Middleware for this page took too long to respond.
  gru1::xd84q-1796853990757-ad17e7fafb48
  ```

---

## 2. Causa Raíz
* **Explicación técnica:** En `middleware.ts`, `await supabase.auth.getUser()` ejecutaba peticiones HTTP sin `AbortSignal` ni límite de tiempo. Cuando la petición incluía cookies `sb-*-auth-token` y Supabase Auth no respondía o devolvía error transitorio (`503`/red), `@supabase/auth-js` entraba en su bucle de reintentos exponenciales de hasta 30 segundos (`AUTO_REFRESH_TICK_DURATION_MS = 30000`), agotando el timeout del middleware Edge en Vercel antes de alcanzar el `catch`.
* **Archivos implicados:**
  - `middleware.ts`
  - `lib/supabase/middleware.ts`

---

## 3. Solución Mínima Necesaria
* **Cambio propuesto:**
  1. Mantener Edge Runtime, `config.matcher` y la lógica autocontenida directamente dentro de `middleware.ts` (sin importar alias `@/lib/supabase/middleware`, ya que el empaquetador de Edge Functions de Vercel rechaza la referencia `@/lib/supabase/middleware` en `Deploying outputs`).
  2. Vía rápida por ruta y cookie (`requiresSessionRefresh` + `hasSupabaseAuthCookie`): omitir llamadas a Supabase Auth en rutas públicas (`/`, `/productos`, etc.) o cuando la petición a `/admin` o `/mi-cuenta` no contiene cookies `sb-*-auth-token`.
  3. Timeout estricto de `4000ms` mediante `AbortController` en el `fetch` de `createServerClient` + `Promise.race` + guarda `responseFinalized` en `setAll`, evitando `504` y `500 MIDDLEWARE_INVOCATION_FAILED` en Vercel Edge.
* **Archivos a modificar:**
  - `lib/supabase/middleware.ts`
  - `middleware.ts`
  - `tests/unit/middleware.test.ts`
* **No-alcance:** No se cambia el runtime Edge a Node.js, no se desactivan validaciones de `/admin` ni RLS, y no se modifican datos de Supabase.

---

## 4. Validaciones Obligatorias
- [x] `npm run typecheck` → 0 errores de TypeScript.
- [x] `npm run lint` → 0 errores y 0 advertencias.
- [x] `npm run test` → todas las pruebas pasando (incluyendo `tests/unit/middleware.test.ts`).
- [x] `npm run build` → compilación de producción exitosa.
- [ ] Revisión del diff, commit y push a `main`.
- [ ] Comprobación en Vercel (`Ready`) y dominio en vivo.
