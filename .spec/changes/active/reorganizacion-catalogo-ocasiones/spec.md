# Especificación de Requisitos (Spec)

## Identificador y Título
* **ID:** `SPEC-20261209-reorganizacion-catalogo-ocasiones`
* **Título:** `Reorganización del Catálogo por Seis Categorías Permanentes y Ocasiones Independientes (Fase 1)`
* **Fecha:** `2026-12-09`
* **Autor:** `Antigravity AI / Taller Creaciones E&G`
* **Estado:** `APPROVED_FOR_SPEC_CLOSURE` *(Fase 1 SDD cerrada en documentación; implementación pendiente de autorización explícita)*

> **Ubicación SDD:** Esta especificación se registra en `.spec/changes/active/reorganizacion-catalogo-ocasiones/` siguiendo la convención de carpetas del repositorio (paralela a `.spec/changes/active/catalogo-cotizaciones/` y a las especificaciones archivadas en `.spec/changes/archive/`), para no mezclar su alcance con la iniciativa pendiente de envío de cotizaciones por Email/WhatsApp (`SPEC-20261011-catalogo-cotizaciones`).

---

## 1. Contexto y Problema
* **Descripción del problema:** Actualmente `lib/data/catalog.ts` organiza las 26 colecciones (`prod-1` a `prod-26`) bajo 6 categorías mixtas que combinan tipos de producto con ocasiones o formatos (*"Bodas y Recuerdos Especiales"*, *"Cajas y Desayunos Sorpresa"*, *"Regalos y Fechas Especiales"*), mientras `suggestedOccasions` contiene textos libres sin normalizar y no se utiliza en filtros ni búsquedas. Adicionalmente, `components/home/CategoriesSection.tsx` y `components/layout/Footer.tsx` enlazan a `/productos?categoria=...` con 5 slugs heredados que no coinciden con `CATALOG_CATEGORIES`, y `app/productos/page.tsx` no lee parámetros de URL.
* **Justificación de negocio:** Permite que los clientes encuentren productos de forma intuitiva mediante 6 categorías permanentes estables en el tiempo, y al mismo tiempo descubran productos por ocasiones de temporada (destacando inicialmente **Navidad y Año Nuevo** y **Graduaciones**) sin duplicar productos en la base de datos ni saturar la interfaz.
* **Público objetivo:** Visitantes y clientes finales (familias, colegios, novios, emprendedores/pymes) y administradora del taller Creaciones E&G.

---

## 2. Alcance (Scope)

### 2.1. Dentro del Alcance de Fase 1 (In Scope)
* [ ] Definir exactamente **6 categorías principales permanentes** en `lib/data/catalog.ts`, sin subcategorías.
* [ ] Reclasificar los **26 productos existentes** (`prod-1` a `prod-26`) asignando una única categoría principal a cada uno y conservando intactos todos sus `id` y `slug`.
* [ ] Definir un **catálogo maestro tipado de ocasiones** (`CATALOG_OCCASIONS`) con `slug` estable, nombre visible, nombre corto, orden y bandera `isFeaturedDefault` (con **Navidad y Año Nuevo** y **Graduaciones** destacadas inicialmente).
* [ ] Establecer una **única fuente de verdad** para la relación producto–ocasión (`occasionSlugs` en cada `CatalogProduct`), aprobándose la eliminación de `suggestedOccasions` únicamente tras una verificación exhaustiva de todas sus referencias en la futura fase de implementación.
* [ ] Incorporar filtrado por categoría, ocasión y búsqueda de texto combinables en `/productos`, garantizando cero duplicados en los resultados.
* [ ] Mantener una franja visual compacta para las ocasiones destacadas y un control secundario accesible para las demás ocasiones del catálogo maestro.
* [ ] Leer y resolver parámetros de URL `?categoria=` y `?ocasion=` en `/productos`, incluyendo un mapa de **alias compatibles** para los slugs antiguos de `CategoriesSection.tsx`, `Footer.tsx`, `CATALOG_CATEGORIES` previos y `lib/mock/categories.ts`.
* [ ] Alinear los enlaces de categorías de `components/home/CategoriesSection.tsx` y `components/layout/Footer.tsx` con las 6 categorías permanentes.

### 2.2. Fuera del Alcance (Out of Scope en Fase 1)
* Migración del catálogo a las tablas `public.products`, `public.categories`, `public.tags` o `public.product_tags`.
* Creación de tablas, migraciones SQL o cambios de políticas RLS en Supabase (la configuración dinámica desde `/admin` mediante una tabla dedicada se evaluará por separado en **Fase 2**).
* Creación de subcategorías (se evaluarán en el futuro solo cuando exista volumen suficiente de productos que justifique subdividir una categoría).
* Cambios en `public.collection_images`, bucket `catalog-images`, `app/actions/admin-images.ts` o `CollectionPhotoManager.tsx`.
* Cambios en `QuoteContext.tsx`, `QuoteDrawer.tsx`, `QuoteForm.tsx` o `app/actions/quotes.ts`.
* Revisión de los precios estáticos mostrados en `components/home/ProductsSection.tsx`.
* Cambios en autenticación, `middleware.ts`, `lib/supabase/middleware.ts` o configuración de Vercel.
* Modificación de `.spec/CONSTITUTION.md` o `.spec/ARCHITECTURE_MAP.md`.

---

## 3. Definición del Catálogo (Categorías, Ocasiones y Matriz de 26 Productos)

### 3.1. Seis Categorías Permanentes
| Orden | ID | `slug` | `name` | `shortName` |
|---|---|---|---|---|
| 1 | `cat-1` | `papeleria-personalizada` | Papelería personalizada | Papelería |
| 2 | `cat-2` | `material-escolar-didactico` | Material escolar y didáctico | Escolar y Didáctico |
| 3 | `cat-3` | `fiestas-decoracion` | Fiestas y decoración | Fiestas y Decoración |
| 4 | `cat-4` | `invitaciones-recuerdos` | Invitaciones y recuerdos | Invitaciones y Recuerdos |
| 5 | `cat-5` | `regalos-detalles-personalizados` | Regalos y detalles personalizados | Regalos y Detalles |
| 6 | `cat-6` | `empresas-publicidad` | Empresas y publicidad | Empresas y Publicidad |

### 3.2. Catálogo Maestro de Ocasiones (`CATALOG_OCCASIONS`)
| `displayOrder` | `slug` | `name` | `shortName` | `isFeaturedDefault` |
|---|---|---|---|---|
| 1 | `navidad-ano-nuevo` | Navidad y Año Nuevo | Navidad y Año Nuevo | `true` |
| 2 | `graduaciones` | Graduaciones | Graduaciones | `true` |
| 3 | `vuelta-a-clases` | Vuelta a clases | Vuelta a clases | `false` |
| 4 | `cumpleanos` | Cumpleaños | Cumpleaños | `false` |
| 5 | `matrimonios` | Matrimonios | Matrimonios | `false` |
| 6 | `baby-shower-revelacion` | Baby shower y revelación de género | Baby shower | `false` |
| 7 | `dia-de-la-madre` | Día de la Madre | Día de la Madre | `false` |
| 8 | `dia-del-padre` | Día del Padre | Día del Padre | `false` |
| 9 | `pascua-resurreccion` | Pascua de Resurrección | Pascua | `false` |
| 10 | `regalos-corporativos` | Regalos corporativos | Corporativos | `false` |
| 11 | `otras-celebraciones` | Otras celebraciones | Otras celebraciones | `false` |

### 3.3. Clasificación Confirmada de los 26 Productos
> Se preservan sin modificación los 26 `id` (`prod-1` a `prod-26`) y sus 26 `slug` actuales en `lib/data/catalog.ts`.
> Decisiones específicas confirmadas: `prod-11` (*Arreglos de Cursos Estudiantiles*) y `prod-18` (*Mini Cajitas de Pascua de Resurrección*) en `regalos-detalles-personalizados`; `prod-23` (*Agenda Devocional*) en `papeleria-personalizada`; `prod-25` (*Caja de Desayuno Día del Carabinero*) asignado únicamente a `otras-celebraciones`.

| ID | Slug (preservado) | Nombre | Categoría principal | `occasionSlugs` |
|---|---|---|---|---|
| `prod-1` | `etiquetas-escolares-personalizadas` | Etiquetas Escolares Personalizadas | `papeleria-personalizada` | `["vuelta-a-clases"]` |
| `prod-2` | `horario-escolar-personalizado` | Horarios Escolares Personalizados | `papeleria-personalizada` | `["vuelta-a-clases"]` |
| `prod-3` | `libro-de-sumas-personalizado` | Libros de Sumas Didácticos | `material-escolar-didactico` | `["vuelta-a-clases"]` |
| `prod-4` | `pizarra-suma-y-resta` | Pizarras Didácticas de Suma y Resta | `material-escolar-didactico` | `["vuelta-a-clases"]` |
| `prod-5` | `tablas-de-multiplicar` | Tablas de Multiplicar de Bolsillo | `material-escolar-didactico` | `["vuelta-a-clases", "graduaciones"]` |
| `prod-6` | `cotillones-personalizados` | Cotillones Personalizados | `fiestas-decoracion` | `["cumpleanos", "graduaciones", "navidad-ano-nuevo"]` |
| `prod-7` | `kits-cumpleanos-personalizado` | Kits de Cumpleaños Personalizados | `fiestas-decoracion` | `["cumpleanos", "baby-shower-revelacion"]` |
| `prod-8` | `lienzo-revelacion-de-genero` | Lienzo de Revelación de Género | `fiestas-decoracion` | `["baby-shower-revelacion"]` |
| `prod-9` | `pulseras-fluorescentes-eventos` | Pulseras Fluorescentes para Fiestas | `fiestas-decoracion` | `["cumpleanos", "matrimonios", "navidad-ano-nuevo"]` |
| `prod-10` | `toppers-de-tortas` | Cake Toppers y Adornos para Tortas | `fiestas-decoracion` | `["cumpleanos", "baby-shower-revelacion", "matrimonios", "otras-celebraciones"]` |
| `prod-11` | `arreglos-cursos-estudiantiles` | Arreglos de Cursos Estudiantiles | `regalos-detalles-personalizados` | `["graduaciones"]` |
| `prod-12` | `etiquetas-botellas-15-anos` | Etiquetas para Botellas de 15 Años | `invitaciones-recuerdos` | `["cumpleanos", "matrimonios", "otras-celebraciones"]` |
| `prod-13` | `kits-bodas-personalizados` | Papelería y Kits para Bodas | `invitaciones-recuerdos` | `["matrimonios"]` |
| `prod-14` | `llaveros-personalizados` | Llaveros de Recuerdo Personalizados | `invitaciones-recuerdos` | `["matrimonios", "graduaciones", "baby-shower-revelacion", "otras-celebraciones"]` |
| `prod-15` | `caja-sorpresa-hombres` | Caja Sorpresa para Hombres | `regalos-detalles-personalizados` | `["cumpleanos", "dia-del-padre", "otras-celebraciones"]` |
| `prod-16` | `caja-sorpresa-mujeres` | Caja Sorpresa para Mujeres | `regalos-detalles-personalizados` | `["cumpleanos", "dia-de-la-madre", "otras-celebraciones"]` |
| `prod-17` | `desayuno-sorpresa` | Desayunos Sorpresa | `regalos-detalles-personalizados` | `["cumpleanos", "dia-de-la-madre", "dia-del-padre", "otras-celebraciones"]` |
| `prod-18` | `mini-cajitas-de-pascua` | Mini Cajitas de Pascua de Resurrección | `regalos-detalles-personalizados` | `["pascua-resurreccion"]` |
| `prod-19` | `avisos-personalizados` | Avisos Publicitarios Personalizados | `empresas-publicidad` | `["regalos-corporativos", "otras-celebraciones"]` |
| `prod-20` | `calendarios-escritorio-imantados` | Calendarios de Escritorio e Imantados | `empresas-publicidad` | `["regalos-corporativos", "navidad-ano-nuevo"]` |
| `prod-21` | `material-corporativo-personalizado` | Merchandising y Papelería Corporativa | `empresas-publicidad` | `["regalos-corporativos"]` |
| `prod-22` | `tarjetas-imantadas-personalizadas` | Tarjetas Imantadas Publicitarias | `empresas-publicidad` | `["regalos-corporativos", "otras-celebraciones"]` |
| `prod-23` | `agenda-devocional` | Agenda Devocional | `papeleria-personalizada` | `["cumpleanos", "navidad-ano-nuevo", "dia-de-la-madre", "otras-celebraciones"]` |
| `prod-24` | `arreglos-dia-del-padre` | Arreglos del Día del Padre | `regalos-detalles-personalizados` | `["dia-del-padre", "cumpleanos"]` |
| `prod-25` | `caja-desayuno-dia-del-carabinero` | Caja de Desayuno Día del Carabinero | `regalos-detalles-personalizados` | `["otras-celebraciones"]` |
| `prod-26` | `cuadros-dia-de-la-madre` | Cuadros Personalizados Día de la Madre | `regalos-detalles-personalizados` | `["dia-de-la-madre", "cumpleanos", "navidad-ano-nuevo"]` |

### 3.4. Alias Compatibles de URL (`?categoria=...`)
| Origen del slug antiguo | Slug antiguo | Categoría vigente destino | Estado de verificación histórica |
|---|---|---|---|
| `CategoriesSection.tsx` / `Footer.tsx` | `regalos-personalizados` | `regalos-detalles-personalizados` | Mapeo directo por continuidad semántica |
| `CategoriesSection.tsx` / `Footer.tsx` | `papeleria-creativa` | `papeleria-personalizada` | Mapeo directo por continuidad semántica |
| `CategoriesSection.tsx` / `Footer.tsx` | `dtf-textil` | `empresas-publicidad` *(provisional)* | **Pendiente de verificación histórica** (ver `plan.md` §2.2) |
| `CategoriesSection.tsx` / `Footer.tsx` | `sublimacion` | `regalos-detalles-personalizados` *(provisional)* | **Pendiente de verificación histórica** (ver `plan.md` §2.2) |
| `CategoriesSection.tsx` / `Footer.tsx` | `eventos` | `fiestas-decoracion` | Mapeo directo por continuidad semántica |
| `CATALOG_CATEGORIES` previo | `papeleria-escolar` | `material-escolar-didactico` | Alias de transición documentado |
| `CATALOG_CATEGORIES` previo | `fiestas-eventos` | `fiestas-decoracion` | Alias de transición documentado |
| `CATALOG_CATEGORIES` previo | `bodas-recuerdos` | `invitaciones-recuerdos` | Alias de transición documentado |
| `CATALOG_CATEGORIES` previo | `cajas-desayunos` | `regalos-detalles-personalizados` | Alias de transición documentado |
| `CATALOG_CATEGORIES` previo | `corporativo-emprendedores` | `empresas-publicidad` | Alias de transición documentado |
| `CATALOG_CATEGORIES` previo | `regalos-especiales` | `regalos-detalles-personalizados` | Alias de transición documentado |
| `lib/mock/categories.ts` | `dtf-textil-uv` | `empresas-publicidad` *(provisional)* | Heredado de `lib/mock/categories.ts` (en desuso en `/productos`) |
| `lib/mock/categories.ts` | `eventos-colegios` | `material-escolar-didactico` | Heredado de `lib/mock/categories.ts` (en desuso en `/productos`) |

> **Nota de incertidumbre histórica:** La inspección del historial Git (`28d1d5c`, `0c5de3d`, `8959847`) y de los archivos del repositorio muestra que `dtf-textil` y `sublimacion` aparecieron únicamente como tarjetas/enlaces estáticos del Home/Footer y en `lib/mock/*`, sin haber tenido lectura de `?categoria=` implementada en `app/productos/page.tsx` ni productos exclusivos en `CATALOG_PRODUCTS`. Sus destinos propuestos (`empresas-publicidad` y `regalos-detalles-personalizados`) se mantienen provisionales hasta validar uso real o preferencia comercial de la usuaria.

---

## 4. Requisitos Funcionales y No Funcionales

### 4.1. Requisitos Funcionales (RF)
* **RF-01 (Seis Categorías Permanentes):** `CATALOG_CATEGORIES` debe contener exactamente las 6 categorías definidas en §3.1, sin subcategorías. Cada producto de `CATALOG_PRODUCTS` debe pertenecer a una sola categoría válida.
* **RF-02 (Única Fuente de Verdad para Ocasiones):** Cada `CatalogProduct` debe declarar sus ocasiones únicamente mediante `occasionSlugs: OccasionSlug[]` referenciando `CATALOG_OCCASIONS`. No deben mantenerse dos listas manuales paralelas. Los nombres visibles deben derivarse de las ocasiones normalizadas mediante `getProductOccasionLabels()` (o mecanismo equivalente). Se aprueba eliminar `suggestedOccasions` únicamente después de verificar exhaustivamente en la futura implementación que no exista ningún consumidor no identificado; si apareciera alguno, deberá evaluarse y documentarse su migración segura antes de eliminar la propiedad.
* **RF-03 (Vista Limpia de Seis Categorías y Destacados Intercalados):** En `/productos`, la barra superior muestra visualmente únicamente las **6 categorías permanentes** (junto al buscador y contador). Cuando no hay categoría seleccionada, los 26 productos se ordenan de forma intercalada por categoría (`getInterleavedCatalogProducts`, priorizando destacados con `badge`) para mostrar variedad de las 6 categorías sin necesidad de entrar a una específica. El filtrado por `?ocasion=` sigue soportado vía URL y búsqueda por texto (mostrando un chip removible únicamente si viene activo por URL), sin recargar la barra principal con píldoras de ocasiones.
* **RF-04 (Filtrado Combinado Sin Duplicados):** El usuario debe poder combinar `categoría + ocasión + búsqueda por texto` (buscando en nombre, descripción corta, categoría, detalles de personalización y nombres visibles de sus ocasiones asociadas). Cada producto coincidente debe aparecer exactamente una vez en la grilla.
* **RF-05 (Inicialización y Compatibilidad de URL):** Al abrir `/productos?categoria=<valor>&ocasion=<valor>`, los filtros iniciales deben resolverse mediante `resolveCategorySlug()` (aceptando slugs vigentes y alias de §3.4) y `resolveOccasionSlug()`. Valores desconocidos o vacíos deben ignorarse de forma segura mostrando el catálogo completo.
* **RF-06 (Sincronización de Enlaces en Home y Footer):** `CategoriesSection.tsx` y `Footer.tsx` deben enlazar hacia las 6 categorías permanentes vigentes en `/productos?categoria=...`.
* **RF-07 (Preservación de Activos y Flujos Existentes):** Todos los `id` (`prod-1`..`prod-26`), `slug`, integración con `public.collection_images` / `catalog-images`, `ProductDetailModal`, `QuoteContext`, `QuoteDrawer`, `/cotizar` y `/admin` deben seguir operando sin alteraciones.

### 4.2. Requisitos No Funcionales (RNF)
* **RNF-01 (Sin Cambios de BD ni Dependencias):** Cero migraciones SQL, cero llamadas nuevas a Supabase y cero paquetes npm adicionales en Fase 1.
* **RNF-02 (Compatibilidad Next.js 15 / Vercel):** El uso de `searchParams` / `useSearchParams` en `/productos` debe ser compatible con `next build` sin errores de prerenderizado estático.
* **RNF-03 (UX, Responsive y Accesibilidad):** Conservar la estética oficial (ciruela `#4A154B`, rosa `#E04B88`, crema `#FDFAF6`), soporte completo en 360px, 768px y 1280px sin desbordamiento horizontal, botones con área táctil adecuada y atributos `aria-pressed` / `aria-expanded` / `aria-label` claros en controles de filtro.
* **RNF-04 (Calidad TypeScript y Tests):** Tipado estricto (sin `any`), cumplimiento de Prettier/ESLint y cobertura unitaria en `tests/unit/` para integridad del catálogo, alias y filtros.

---

## 5. Criterios de Aceptación (Acceptance Criteria)

* [ ] **AC-01:** `CATALOG_CATEGORIES` contiene exactamente 6 categorías con los nombres y slugs definidos en §3.1, y cero subcategorías.
* [ ] **AC-02:** `CATALOG_PRODUCTS` contiene exactamente 26 productos con `id` `prod-1` a `prod-26` y `slug` idénticos a los actuales, cada uno asignado a una única categoría principal válida según §3.3.
* [ ] **AC-03:** `CATALOG_OCCASIONS` contiene las 11 ocasiones maestras con `slug`, `name`, `shortName`, `displayOrder` y `isFeaturedDefault`, siendo únicamente `navidad-ano-nuevo` y `graduaciones` las destacadas iniciales.
* [ ] **AC-04:** Todos los `occasionSlugs` de los 26 productos existen en `CATALOG_OCCASIONS`, constituyen la única fuente de verdad sin listas paralelas manuales, `prod-25` tiene únicamente `["otras-celebraciones"]`, los nombres visibles se derivan mediante `getProductOccasionLabels()` y la eliminación de `suggestedOccasions` se ejecutó solo tras verificar exhaustivamente la ausencia de consumidores pendientes.
* [ ] **AC-05:** En `/productos`, visualmente se muestran únicamente las 6 categorías permanentes como tarjetas visuales con fotografía de portada real (o respaldo editorial si no hay imagen), contador de colecciones y descripción; sin filtro seleccionado ni búsqueda activa se muestran por defecto los **12 productos destacados** intercalados (2 por cada categoría) bajo *"Productos destacados del taller"*, con botón para expandir a las 26 colecciones, sin duplicados y con contador acorde a las tarjetas visibles.
* [ ] **AC-06:** Abrir `/productos?categoria=regalos-personalizados` o `/productos?categoria=fiestas-eventos` (y demás alias vigentes o provisionales confirmados según §3.4) inicializa el filtro en la categoría vigente correspondiente; abrir `/productos?ocasion=graduaciones` filtra por Graduaciones; un parámetro inválido no provoca error.
* [ ] **AC-07:** Los botones de `CategoriesSection.tsx` y enlaces de servicio de `Footer.tsx` apuntan a las 6 categorías vigentes y aplican el filtro al navegar a `/productos`.
* [ ] **AC-08:** Las fotografías reales cargadas en `collection_images` (incluida `is_primary`) siguen mostrándose en `ProductCard`, `ProductDetailModal` y `AdminDashboard`.
* [ ] **AC-09:** `QuoteDrawer`, `FloatingQuoteButton` y `/cotizar` continúan agregando, editando y mostrando productos sin errores.
* [ ] **AC-10:** `/admin` mantiene su verificación de sesión y rol `admin` en Supabase sin cambios en middleware ni políticas RLS.
* [ ] **AC-11:** En `360px`, `768px` y `1280px` los filtros de categorías y ocasiones se muestran legibles y sin scroll horizontal de página.
* [ ] **AC-12:** `npm run typecheck`, `npm run lint`, `npm run test` y `npm run build` terminan con código `0`.

---

## 6. Dependencias y Riesgos
* **Dependencias:** `lib/data/catalog.ts`, componentes de `components/catalog/`, `components/home/CategoriesSection.tsx`, `components/layout/Footer.tsx` y `app/productos/page.tsx`.
* **Riesgos:** Ver detalle de riesgos y mitigaciones en `plan.md` §5.
