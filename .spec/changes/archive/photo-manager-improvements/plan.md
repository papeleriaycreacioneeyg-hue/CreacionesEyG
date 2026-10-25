# Plan Técnico de Implementación

## 1. Arquitectura y Modelo de Datos
- **Tabla:** `public.collection_images`
- **Columna nueva:** `is_primary BOOLEAN DEFAULT false NOT NULL`
- **Índice único condicional:** `idx_collection_images_unique_primary ON public.collection_images(collection_id) WHERE is_primary = true`
- **Migración local:** `supabase/migrations/20261025000100_collection_images_primary_photo.sql`

## 2. Detección y Conversión HEIC
- **Validación en `lib/validations/imageUpload.ts`:**
  - Ampliar `ALLOWED_MIME_TYPES` con `'image/heic'` y `'image/heif'`.
  - En `detectImageMagicBytes`, comprobar la caja `ftyp` (bytes 4-7: `ftyp`) y major/compatible brands (`heic`, `heix`, `hevc`, `hevx`, `mif1`, `msf1`).
  - En `validateImageFile`, permitir `.heic` y `.heif`.
- **Conversión en `app/actions/admin-images.ts`:**
  - Si el MIME detectado es `image/heic` o `image/heif`, convertir con `heicConvert({ buffer, format: 'JPEG', quality: 0.9 })`.
  - El buffer resultante se sube a Supabase Storage con extensión `.jpg` y mime `image/jpeg`.

## 3. Carga Múltiple y Manejador de Cola
- **En `components/admin/CollectionPhotoManager.tsx`:**
  - Estado `queue`: array de `QueueItem`.
  - Selector con atributo `multiple`.
  - Agrupación acumulativa: añadir más archivos no descarta los pendientes.
  - Concurrencia controlada: procesar en bloques de 2 archivos concurrentes.
  - Resumen visual de estado y botón para reintentar items con error.

## 4. Gestión de Foto Principal
- **En `app/actions/admin-images.ts`:**
  - Nueva función `setCollectionPrimaryImage(collectionId, imageId)`.
  - En `uploadCollectionImage`: si la colección no tiene fotos, la primera subida se marca con `is_primary = true`.
  - En `deleteCollectionImage`: si la foto eliminada era `is_primary`, promover la primera foto restante a `is_primary = true`.
  - En `getCollectionImages` y `getAllPublicCollectionImages`: ordenar por `is_primary DESC, position ASC, created_at ASC`.
- **En el catálogo y modal:**
  - `ProductCard.tsx` y `ProductDetailModal.tsx` usan la foto principal (primer elemento del array ordenado o `images.find(i => i.is_primary)`).
