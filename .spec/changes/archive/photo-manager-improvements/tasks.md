# Tareas de Implementación (Atomic Tasks)

- [x] **Tarea 1:** Actualizar `lib/validations/imageUpload.ts` para soportar HEIC/HEIF en Magic Bytes y extensiones.
- [x] **Tarea 2:** Actualizar tests unitarios en `tests/unit/imageUpload.test.ts` con casos de prueba para HEIC válido, falso y límites.
- [x] **Tarea 3:** Crear archivo de migración SQL local `supabase/migrations/20261025000100_collection_images_primary_photo.sql`.
- [x] **Tarea 4:** Implementar conversión HEIC a JPEG y lógica de `is_primary` en `app/actions/admin-images.ts`.
- [x] **Tarea 5:** Rediseñar `components/admin/CollectionPhotoManager.tsx` con cola de carga múltiple, miniaturas, barra de progreso, control de concurrencia y selección de foto principal.
- [x] **Tarea 6:** Asegurar que `components/catalog/ProductCard.tsx` y `components/catalog/ProductDetailModal.tsx` prioricen siempre la foto principal de forma reactiva y robusta.
- [x] **Tarea 7:** Ejecutar Quality Gates (`test`, `typecheck`, `lint`, `build`) y verificar cero errores.
