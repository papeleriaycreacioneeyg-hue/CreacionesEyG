# Desglose de Tareas Verificables (Tasks)

## Referencia
* **Spec ID:** `SPEC-20261209-reorganizacion-catalogo-ocasiones`
* **Plan ID:** `PLAN-20261209-reorganizacion-catalogo-ocasiones`

> **Nota:** Checklist preparado para ejecución futura **solo tras aprobación explícita del usuario**. Ninguna tarea de implementación ha sido iniciada en esta fase documental.

---

## Tareas de Implementación Futura (Fase 1)

### Etapa 0: Verificaciones Previas Obligatorias (Antes de Editar Código)
- [x] **Tarea 0.1:** Ejecutar una búsqueda exhaustiva en todo el repositorio (`app/`, `components/`, `lib/`, `tests/`, `features/`) para confirmar que no existan consumidores nuevos o no identificados de `suggestedOccasions`. Si se detecta alguno, documentarlo y planificar su migración segura a `getProductOccasionLabels()` antes de retirar la propiedad.
  - *Verificación:* Listado explícito de ocurrencias de `suggestedOccasions` revisado y validado.
- [ ] **Tarea 0.2:** Confirmar con la usuaria (y, si estuvieran disponibles, con analíticas o enlaces publicados en redes) los destinos definitivos de los alias provisionales `dtf-textil` (propuesto: `empresas-publicidad`) y `sublimacion` (propuesto: `regalos-detalles-personalizados`).
  - *Verificación:* Decisión confirmada por escrito antes de fijar `CATEGORY_SLUG_ALIASES` en código *(implementado provisionalmente tras instrucción «avanza»; confirmar antes de publicar)*.

### Etapa 1: Modelo de Datos en Código y Helpers Puros
- [x] **Tarea 1.1:** Definir `OccasionSlug`, `CatalogOccasion` y `CATALOG_OCCASIONS` (con *Navidad y Año Nuevo* y *Graduaciones* marcadas `isFeaturedDefault: true`, y las 9 restantes `false`) en `lib/data/catalog.ts`.
  - *Verificación:* `CATALOG_OCCASIONS` tiene 11 elementos únicos con `slug`, `name`, `shortName`, `displayOrder` e `isFeaturedDefault`.
- [x] **Tarea 1.2:** Actualizar `CATALOG_CATEGORIES` con exactamente las 6 categorías permanentes (`papeleria-personalizada`, `material-escolar-didactico`, `fiestas-decoracion`, `invitaciones-recuerdos`, `regalos-detalles-personalizados`, `empresas-publicidad`).
  - *Verificación:* Exactamente 6 categorías en `CATALOG_CATEGORIES`, sin subcategorías.
- [x] **Tarea 1.3:** Reclasificar los 26 productos de `CATALOG_PRODUCTS` (incluyendo `prod-11` y `prod-18` en `regalos-detalles-personalizados`, `prod-23` en `papeleria-personalizada` y `prod-25` únicamente con `["otras-celebraciones"]`), usando `occasionSlugs: OccasionSlug[]` como única fuente de verdad, retirando `suggestedOccasions` solo tras superar la Tarea 0.1 y conservando intactos todos los `id` (`prod-1`..`prod-26`) y `slug`.
  - *Verificación:* Los 26 `id` y `slug` coinciden 1 a 1 con la lista previa a la migración y no existen listas paralelas manuales.
- [x] **Tarea 1.4:** Implementar `CATEGORY_SLUG_ALIASES` (con los destinos confirmados en Tarea 0.2 para `dtf-textil` y `sublimacion`, más `papeleria-escolar`, `regalos-personalizados`, `papeleria-creativa`, `eventos` y demás alias documentados), `resolveCategorySlug`, `resolveOccasionSlug`, `getProductOccasionLabels` y `filterCatalogProducts` en `lib/data/catalog.ts`.
  - *Verificación:* `npm run typecheck` pasa sin errores y `getProductOccasionLabels()` deriva todos los nombres visibles desde `CATALOG_OCCASIONS`.

### Etapa 2: Pruebas Unitarias del Catálogo
- [x] **Tarea 2.1:** Crear `tests/unit/catalog.test.ts` verificando:
  - Integridad exacta de los 26 `id` (`prod-1`..`prod-26`) y 26 `slug`.
  - Existencia de exactamente 6 categorías permanentes.
  - Que cada producto tiene exactamente 1 `categorySlug` válido y al menos 1 `occasionSlug` válido en `CATALOG_OCCASIONS`.
  - Que `CATALOG_OCCASIONS` tiene exactamente 2 ocasiones destacadas iniciales (`navidad-ano-nuevo`, `graduaciones`).
  - Resolución correcta de todos los alias antiguos de URL y tolerancia ante parámetros inválidos.
  - Filtrado combinado (`categoría + ocasión + texto`) sin productos duplicados.
  - *Verificación:* `npm run test` pasa al 100%.

### Etapa 3: Interfaz de Catálogo, Home y Footer
* [x] **Tarea 3.1:** Extraer `components/catalog/categoryVisuals.ts` (compartido con `CategoriesSection.tsx`) y actualizar `components/catalog/CategoryFilter.tsx` para mostrar visualmente las 6 categorías permanentes como tarjetas llamativas con fotografía real de portada (`imagesGrouped`), contador y estado activo (`grid-cols-2 lg:grid-cols-3`), además de buscador, contador y chip removible si llega `?ocasion=` por URL.
- [x] **Tarea 3.2:** Actualizar `app/productos/page.tsx` para mostrar por defecto los **12 productos destacados** intercalados (2 por categoría) cuando no hay filtro activo, con botón para expandir a las 26 colecciones y scroll suave hacia resultados al elegir una categoría, manteniendo `?categoria=`, `?ocasion=`, `getAllPublicCollectionImages()` y `<Suspense>`.
- [x] **Tarea 3.3:** *(Opcional menor)* Mostrar etiquetas derivadas de `occasionSlugs` en `components/catalog/ProductDetailModal.tsx` sin alterar la galería ni el botón de cotización.
  - *Verificación:* El modal sigue mostrando `displayImages` (con `is_primary` primero) y agrega correctamente al `QuoteDrawer`.
- [x] **Tarea 3.4:** Actualizar `components/home/CategoriesSection.tsx` y `components/layout/Footer.tsx` para enlazar a las 6 categorías permanentes vigentes en `/productos?categoria=<slug>`.
  - *Verificación:* Todos los enlaces de Home y Footer apuntan a slugs válidos de `CATALOG_CATEGORIES`.

### Etapa 4: Quality Gates y Verificación Integral
- [x] **Tarea 4.1:** Ejecutar `npm run typecheck` (0 errores).
- [x] **Tarea 4.2:** Ejecutar `npm run lint` (0 errores y 0 advertencias).
- [x] **Tarea 4.3:** Ejecutar `npm run test` (todas las suites unitarias pasando).
- [x] **Tarea 4.4:** Ejecutar `npm run build` (compilación limpia de producción en `.next`).
- [ ] **Tarea 4.5:** Verificación visual y de flujos en local (`360px`, `768px`, `1280px`):
  - Carga de fotografías desde `collection_images` en tarjetas, modal y `/admin`.
  - Flujo de cotización completo en `QuoteDrawer` y `/cotizar`.
  - Acceso protegido a `/admin` y permisos RLS intactos.
  - *Verificación:* Cero regresiones y cero cambios en `.spec/CONSTITUTION.md`, `.spec/ARCHITECTURE_MAP.md`, `middleware.ts` o Supabase.

### Etapa 5: Aprobación de Publicación (Solo con autorización del usuario)
- [ ] **Tarea 5.1:** Revisar `git status` y `git diff` (cero secretos, cero archivos no relacionados).
- [ ] **Tarea 5.2:** Commit selectivo (`feat(catalog): ...`) y push a `main` con Git Portable y `wincred`.
- [ ] **Tarea 5.3:** Confirmar despliegue `Ready` en Vercel y validar criterios de aceptación en producción.
- [ ] **Tarea 5.4:** Archivar carpeta de especificación en `.spec/changes/archive/`.
