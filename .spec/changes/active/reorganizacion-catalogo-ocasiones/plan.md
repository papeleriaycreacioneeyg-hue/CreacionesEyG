# Plan Técnico de Implementación (Technical Plan)

## Referencia
* **Spec ID:** `SPEC-20261209-reorganizacion-catalogo-ocasiones`
* **Plan ID:** `PLAN-20261209-reorganizacion-catalogo-ocasiones`
* **Estado:** `APPROVED_FOR_SPEC_CLOSURE` *(Plan técnico cerrado para Fase 1; sin autorización de implementación aún)*

---

## 1. Resumen de la Solución Técnica

La reorganización del catálogo se implementará íntegramente sobre la arquitectura actual basada en `lib/data/catalog.ts` y App Router, **sin tocar la base de datos ni el almacenamiento de imágenes**:

1. **Modelo tipado único en `lib/data/catalog.ts`:**
   - Se actualizan las 6 categorías permanentes en `CATALOG_CATEGORIES`.
   - Se define el catálogo maestro `CATALOG_OCCASIONS` y el tipo literal `OccasionSlug`.
   - Cada producto en `CATALOG_PRODUCTS` conserva su `id` (`prod-1`..`prod-26`) y `slug`, actualiza su `categorySlug`/`categoryName` y declara `occasionSlugs: OccasionSlug[]` como **única fuente de verdad** para ocasiones.
   - Se incorporan helpers puros y determinísticos (`CATEGORY_SLUG_ALIASES`, `resolveCategorySlug`, `resolveOccasionSlug`, `getOccasionBySlug`, `getProductOccasionLabels`, `filterCatalogProducts`).
2. **Estrategia de fuente única de verdad y retiro seguro de `suggestedOccasions`:**
   - Durante la inspección del repositorio (`app/`, `components/`, `lib/`, `tests/`, `docs/`, `AI/`), las únicas referencias halladas a `suggestedOccasions` pertenecen al propio archivo `lib/data/catalog.ts` (definición en la interfaz `CatalogProduct` y sus 26 objetos).
   - No obstante, como salvaguarda obligatoria previa a cualquier edición de código, al iniciar la futura fase de implementación se deberá ejecutar una búsqueda exhaustiva en todo el repositorio (incluyendo archivos nuevos que pudieran existir en ese momento).
   - **Si no existe ningún consumidor:** se elimina `suggestedOccasions` de `CatalogProduct` y de los 26 productos, dejando `occasionSlugs: OccasionSlug[]` como fuente única y exponiendo `getProductOccasionLabels(product)` para derivar etiquetas visibles desde `CATALOG_OCCASIONS`.
   - **Si aparece algún consumidor no identificado previamente:** se detiene la eliminación directa, se documenta el consumidor detectado y se migra de forma segura a `getProductOccasionLabels(product)` (o se deriva temporalmente desde `occasionSlugs`) antes de retirar la propiedad, garantizando en todo caso que nunca coexistan dos listas manuales paralelas.
3. **Resolución de URL y filtros en `/productos`:**
   - `app/productos/page.tsx` leerá `?categoria=` y `?ocasion=` mediante `useSearchParams()` dentro de un límite `<Suspense>` (obligatorio en Next.js 15 para prerenderizado estático limpio, tal como ya hace `app/login/page.tsx`) o desde un Server Component padre que pase `initialCategory` e `initialOccasion`.
   - Se aplicará filtrado unificado por `selectedCategory` + `selectedOccasion` + `searchQuery` mediante `filterCatalogProducts(...)` sin duplicados.
4. **UX compacta para ocasiones y sincronización de enlaces:**
   - En `CategoryFilter.tsx`: fila superior para las 6 categorías permanentes; franja secundaria compacta con las ocasiones destacadas (`isFeaturedDefault === true`: *Navidad y Año Nuevo* y *Graduaciones*) y un control desplegable/secundario accesible (*"Más ocasiones"*) con las 9 ocasiones restantes.
   - En `CategoriesSection.tsx` y `Footer.tsx`: actualizar los 5 enlaces antiguos a las 6 categorías permanentes vigentes (`grilla` responsive de 6 tarjetas en Home).

---

## 2. Verificación Histórica de Alias y Contraste con el Código Real

### 2.1. Resultado de la inspección histórica de `dtf-textil` y `sublimacion`
Se revisó el historial Git (`28d1d5c`, `0c5de3d`, `8959847`, `9b4ea5d`), la documentación histórica (`AI/`, `docs/`) y el código actual:
* **Origen verificado en código e historial:**
  - En `28d1d5c` (2026-07-18), `lib/mock/categories.ts` definió `dtf-textil-uv` (*"Estampados de alta durabilidad y transferencias de relieve para Pymes y marcas"*) y `sublimacion` (*"Tazas, tazones y merchandising personalizado con colores vibrantes"*), y `lib/mock/products.ts` asoció `Stickers Troquelados DTF UV` y `Tazón Cerámico Sublimado` a dichos slugs.
  - En `0c5de3d` (2026-07-18) y `8959847` (2026-10-16), `components/home/CategoriesSection.tsx` usó 5 tarjetas estáticas hacia `/productos?categoria=...`, reemplazando `dtf-textil-uv` por `dtf-textil` (*"Estampados de alta calidad"*) y manteniendo `sublimacion` (*"Productos personalizados con diseño único"*); `components/layout/Footer.tsx` replicó esos mismos 5 enlaces.
  - En `AI/Architecture/PRODUCT_CATALOG_ARCHITECTURE.md`, DTF y Sublimación figuran como **técnicas de producción** (`production_techniques`), no como categorías comerciales.
  - En `app/productos/page.tsx` nunca existió lectura de `?categoria=`, y en `lib/data/catalog.ts` ninguna de las 26 colecciones reales corresponde a estampado DTF textil ni existe una categoría llamada Sublimación (solo `prod-17` y `prod-25` mencionan tazones estampados dentro de desayunos).
* **Qué no pudo confirmarse (incertidumbre documentada):**
  - No se dispone de registros de analítica web (Vercel Analytics / Search Console / tráfico real de campañas) para comprobar si existen enlaces externos publicados o marcadores que apunten a `/productos?categoria=dtf-textil` o `/productos?categoria=sublimacion`.
  - Tampoco está confirmado comercialmente qué espera encontrar un usuario que haga clic en esas técnicas: `dtf-textil` apunta hoy hacia `empresas-publicidad` por su enfoque B2B/Pymes en `lib/mock/categories.ts`, mientras `sublimacion` apunta a `regalos-detalles-personalizados` por tazones/regalos (aunque también podría corresponder a `empresas-publicidad` por merchandising).
* **Decisión en el plan:** Mantener ambos alias en `CATEGORY_SLUG_ALIASES` como **provisionales** (`dtf-textil` → `empresas-publicidad` y `sublimacion` → `regalos-detalles-personalizados`) y exigir su validación comercial/histórica explícita con la usuaria antes de implementar código (sin alterar enlaces ni código durante esta fase).

### 2.2. Contraste de otras diferencias entre auditoría previa y código real

Durante la inspección de contraste previa a esta especificación se confirmaron los siguientes puntos exactos en el código actual:

1. **`AdminDashboard.tsx` (`components/admin/AdminDashboard.tsx:104-117`):** Los botones de filtro del administrador muestran `c.name.split(" ")[0]`. Con las 6 nuevas categorías, las primeras palabras (`"Papelería"`, `"Material"`, `"Fiestas"`, `"Invitaciones"`, `"Regalos"`, `"Empresas"`) son todas distintas entre sí, aunque resulta más claro usar `shortName` desde `CATALOG_CATEGORIES` o mantener la derivación segura sin romper el layout compacto.
2. **`suggestedOccasions` en `lib/data/catalog.ts`:** Verificado que ningún componente, Server Action o test actual lo lee; esto simplifica la unificación de la fuente de verdad sin riesgo para consumidores externos.
3. **`app/productos/page.tsx` y `useSearchParams()`:** Actualmente `app/productos/page.tsx` es un Client Component puro sin `<Suspense>`. En Next.js 15.5.20, agregar `useSearchParams()` directamente en la página sin `<Suspense>` fallaría durante `next build`; por ello el plan contempla explícitamente envolver el cliente en `<Suspense>` (o convertir `app/productos/page.tsx` en Server Component que lea `searchParams`).
4. **`CategoriesSection.tsx` (`components/home/CategoriesSection.tsx`):** Hoy renderiza una grilla de 5 columnas (`lg:grid-cols-5`) con slugs heredados, y `CategoryCard.tsx` (que importaba `lib/mock/categories.ts`) no es utilizado por `app/page.tsx`.
5. **`app/mi-cuenta/page.tsx` vs `app/admin/page.tsx`:** Confirmado que `app/admin/page.tsx` valida `user` y `profiles.role === "admin"`, mientras `app/mi-cuenta/page.tsx` y `app/mi-cuenta/catalogo/page.tsx` delegan la autorización en las Server Actions de `app/actions/admin-images.ts`. Queda fuera del alcance de Fase 1 modificar rutas privadas o autenticación.

---

## 3. Análisis de Impacto en la Arquitectura Existente

* **Rutas afectadas (`app/`):**
  - `app/productos/page.tsx`: inicialización de filtros por URL (`?categoria=`, `?ocasion=`), filtrado combinado con ocasión y `<Suspense>` si usa `useSearchParams()`.
* **Componentes (`components/`):**
  - `components/catalog/categoryVisuals.ts` *(nuevo)*: mapa compartido de iconos, estilos por categoría y selector `getCategoryPreviewImage()` / conteo para reutilizar entre Home y `/productos`.
  - `components/catalog/CategoryFilter.tsx`: 6 categorías permanentes en tarjetas visuales con fotografía real de Supabase (`grid-cols-2 lg:grid-cols-3`), icono, contador de colecciones, estado activo marcado, buscador y chip removible de ocasión si llega por URL.
  - `components/catalog/ProductDetailModal.tsx` *(opcional menor)*: mostrar chips informativos de las ocasiones del producto derivadas de `occasionSlugs`.
  - `components/home/CategoriesSection.tsx`: reutiliza `CATEGORY_VISUALS` desde `components/catalog/categoryVisuals.ts` para las 6 categorías permanentes y sus enlaces `/productos?categoria=<slug>`.
  - `components/layout/Footer.tsx`: actualizar los enlaces de la columna *"Categorías"* / *"Servicios"* a las 6 categorías permanentes.
  - `components/admin/AdminDashboard.tsx`: sin cambios funcionales obligatorios (lee categorías dinámicamente desde `CATALOG_PRODUCTS`; opcionalmente usar `shortName` si se desea mejor etiqueta).
* **Lógica y datos (`lib/`):**
  - `lib/data/catalog.ts`: taxonomía definitiva, `CATALOG_OCCASIONS`, `CATEGORY_SLUG_ALIASES` y funciones puras de resolución y filtrado.
* **Tests (`tests/unit/`):**
  - `tests/unit/catalog.test.ts` *(nuevo)*: cobertura de integridad de datos, alias, ocasiones y no duplicación.
* **Base de datos (`supabase/`), Auth y Middleware:**
  - **Sin cambios.** No se agregan migraciones, no se modifican `collection_images`, `catalog-images`, RLS, `admin-images.ts`, `quotes.ts` ni `middleware.ts`.
* **Compatibilidad de Runtime:**
  - Todo el código nuevo/modificado es TypeScript puro isomórfico y React Client/Server estándar compatible con Next.js 15.5.20 y Vercel. No altera el Edge Runtime del middleware.

---

## 4. Diseño Técnico Detallado

### 4.1. Tipos y Fuente de Verdad en `lib/data/catalog.ts`

```typescript
export type OccasionSlug =
  | "navidad-ano-nuevo"
  | "graduaciones"
  | "vuelta-a-clases"
  | "cumpleanos"
  | "matrimonios"
  | "baby-shower-revelacion"
  | "dia-de-la-madre"
  | "dia-del-padre"
  | "pascua-resurreccion"
  | "regalos-corporativos"
  | "otras-celebraciones";

export interface CatalogOccasion {
  slug: OccasionSlug;
  name: string;
  shortName: string;
  displayOrder: number;
  isFeaturedDefault: boolean;
}

export interface CatalogCategory {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  description: string;
  iconName: string;
  color: string;
}

export interface CatalogProduct {
  id: string; // "prod-1" .. "prod-26" (inmutable)
  slug: string; // inmutable
  name: string;
  categorySlug: string; // una de las 6 categorías permanentes
  categoryName: string;
  shortDescription: string;
  fullDescription: string;
  customizationDetails: string[];
  occasionSlugs: OccasionSlug[]; // única fuente de verdad
  badge?: string;
  themeColor: string;
  accentColor: string;
  icon: string;
  galleryImages: { title: string; subtitle: string }[];
  targetWebpFilename: string;
}
```

> **Nota sobre compatibilidad con `suggestedOccasions`:** La eliminación de `suggestedOccasions` queda condicionada a la verificación exhaustiva previa en la etapa de implementación. Si algún consumidor no detectado previamente dependiera de esa propiedad, se migrará primero a `getProductOccasionLabels(product)` o se documentará una capa derivada temporal antes de retirarla.

### 4.2. Flujo de Resolución de URL y Filtrado Sin Duplicados

```mermaid
flowchart TD
    URL["URL /productos?categoria=X&ocasion=Y"] --> ResolveCat["resolveCategorySlug(X)"]
    URL --> ResolveOcc["resolveOccasionSlug(Y)"]
    ResolveCat -->|"Slug vigente o alias conocido"| CatState["selectedCategory"]
    ResolveCat -->|"Desconocido / vacío"| CatNull["null (Todas)"]
    ResolveOcc -->|"Slug en CATALOG_OCCASIONS"| OccState["selectedOccasion"]
    ResolveOcc -->|"Desconocido / vacío"| OccNull["null (Todas)"]

    CatState --> Filter["filterCatalogProducts(CATALOG_PRODUCTS, { categorySlug, occasionSlug, query })"]
    OccState --> Filter
    Query["searchQuery"] --> Filter
    Filter -->|"Evaluación única por producto (Array.filter)"| Result["Lista única sin duplicados (0..26)"]
```

* **Garantía de cero duplicados:** El filtrado opera con `CATALOG_PRODUCTS.filter(...)` evaluando por cada producto si cumple simultáneamente:
  1. `!categorySlug || product.categorySlug === categorySlug`
  2. `!occasionSlug || product.occasionSlugs.includes(occasionSlug)`
  3. Coincidencia de `searchQuery` en `name`, `shortDescription`, `categoryName`, `customizationDetails` o los nombres de ocasión resueltos mediante `getProductOccasionLabels(product)`.
* **Sincronización bidireccional limpia en `/productos`:**
  - Al cambiar un filtro manualmente en `CategoryFilter`, actualizar el estado de React y sincronizar la query string con `router.replace(..., { scroll: false })` para que el enlace siga siendo compartible y recargable sin perder filtros (con botón *"Restablecer"* limpiando categoría, ocasión y búsqueda).

### 4.3. Manejo de Errores y Casos Borde
* **Parámetro `?categoria=` inválido o inexistente (ej. `?categoria=inexistente`):** `resolveCategorySlug` retorna `null` y muestra todos los productos sin lanzar excepciones ni mostrar vista vacía errónea.
* **Combinación `categoria + ocasion` sin coincidencias (ej. `empresas-publicidad` + `pascua-resurreccion`):** Muestra el estado vacío amigable existente con botón para restablecer filtros.
* **Carrito `localStorage` previo en `QuoteContext`:** Productos agregados antes del cambio conservan su `id` y `slug`; si muestran el `categoryName` anterior en el drawer, no afecta ninguna operación ni validación.
* **Fallback de imágenes:** `ProductCard` y `ProductDetailModal` siguen priorizando `is_primary` de `collection_images` y haciendo fallback a `ProductVisual` usando el nuevo `categoryName`.

---

## 5. Riesgos y Mitigaciones

| Riesgo | Probabilidad | Impacto | Mitigación |
|---|---|---|---|
| Modificar accidentalmente un `id` (`prod-1`..`prod-26`) o `slug` rompiendo `collection_images` | Baja | Alto | Test unitario explícito que compare los 26 `(id, slug)` contra la lista congelada actual. |
| Error de `next build` por `useSearchParams()` sin `<Suspense>` en Next.js 15 | Media | Medio | Envolver el cliente de `/productos` en `<Suspense>` (o resolver `searchParams` en Server Component). |
| Desbordamiento horizontal en móvil (`360px`) al añadir la fila de ocasiones | Media | Medio | Píldoras compactas con `flex-wrap` o contenedor accesible y dropdown/popover contenido dentro del viewport. |
| Enlaces externos antiguos con `?categoria=regalos-personalizados` u otros slugs viejos | Alta | Bajo | Mapa `CATEGORY_SLUG_ALIASES` validado por unit tests. |
| Destino provisional de alias `dtf-textil` / `sublimacion` no coincida con expectativa comercial o enlaces históricos externos | Media | Bajo | Mantenerlos marcados como provisionales y confirmar con la usuaria / fuentes externas antes de ejecutar la Etapa 1 de implementación. |
| Existencia de un consumidor oculto de `suggestedOccasions` al momento de implementar | Baja | Bajo | Verificación grep obligatoria previa; si aparece un consumidor, migrarlo a `getProductOccasionLabels()` antes de eliminar la propiedad. |
| Confusión entre ocasiones destacadas y catálogo completo | Baja | Bajo | Separar visualmente las 2 píldoras destacadas (*Navidad y Año Nuevo*, *Graduaciones*) de un selector secundario *"Otras ocasiones"* con las 9 restantes. |

---

## 6. Plan de Pruebas y Verificación Futura
* **Comandos obligatorios:**
  - `npm run typecheck`
  - `npm run lint`
  - `npm run test` (incluyendo `tests/unit/catalog.test.ts`)
  - `npm run build`
* **Pruebas funcionales y responsive:** Verificadas en `360px`, `768px` y `1280px`, comprobando carga de `collection_images`, modal de producto, `QuoteDrawer`, `/cotizar` y `/admin`.

---

## 7. Estrategia de Rollback
* Al no existir migraciones ni cambios de BD en Fase 1, cualquier reversión futura consiste únicamente en revertir el commit en `main` con `git revert <hash>` y hacer `push` a `main` (sin `git push --force` ni `git reset --hard`), dejando intactas todas las fotos, cotizaciones y usuarios en Supabase.
