-- ==============================================================================
-- Migración: Foto Principal de Colección (is_primary) e Integridad Referencial
-- Archivo: 20261025000100_collection_images_primary_photo.sql
-- Estado: LOCAL (Pendiente de ejecución remota con autorización del usuario)
-- Idempotente: Sí (admite múltiples ejecuciones seguras)
-- ==============================================================================

-- 1. Agregar columna is_primary a collection_images si no existe
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_schema = 'public' 
          AND table_name = 'collection_images' 
          AND column_name = 'is_primary'
    ) THEN
        ALTER TABLE public.collection_images 
        ADD COLUMN is_primary BOOLEAN DEFAULT false NOT NULL;
    END IF;
END $$;

-- 2. Retrocompatibilidad para datos existentes:
-- Si existen colecciones con imágenes donde ninguna tenga is_primary = true,
-- se promueve automáticamente la primera imagen (menor posición o created_at).
WITH ranked_photos AS (
    SELECT id, collection_id,
           ROW_NUMBER() OVER (
               PARTITION BY collection_id 
               ORDER BY position ASC, created_at ASC
           ) AS rank_num
    FROM public.collection_images
)
UPDATE public.collection_images ci
SET is_primary = true,
    updated_at = timezone('utc'::text, now())
FROM ranked_photos rp
WHERE ci.id = rp.id
  AND rp.rank_num = 1
  AND NOT EXISTS (
      SELECT 1 
      FROM public.collection_images existing_primary
      WHERE existing_primary.collection_id = ci.collection_id
        AND existing_primary.is_primary = true
  );

-- 3. Índice Único Condicional (Partial Unique Index)
-- Garantiza de forma estricta e inviolable a nivel de motor PostgreSQL que
-- NUNCA puedan coexistir dos fotografías con is_primary = true en la misma colección.
CREATE UNIQUE INDEX IF NOT EXISTS idx_collection_images_unique_primary
ON public.collection_images(collection_id)
WHERE is_primary = true;

-- 4. Índice para acelerar la consulta pública del catálogo que busca la foto de portada
CREATE INDEX IF NOT EXISTS idx_collection_images_is_primary
ON public.collection_images(collection_id, is_primary);

-- 5. Función RPC Segura (SECURITY DEFINER) para establecer la foto principal de una colección
CREATE OR REPLACE FUNCTION public.set_collection_primary_image(
    p_collection_id VARCHAR(50),
    p_image_id UUID
)
RETURNS BOOLEAN AS $$
DECLARE
    v_image_exists BOOLEAN;
BEGIN
    -- 5.1. Comprobación estricta de autorización: Solo administradores verificados
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Acceso denegado: Se requieren permisos de administrador (rol admin).'
            USING ERRCODE = '42501';
    END IF;

    -- 5.2. Comprobar que la imagen pertenezca efectivamente a la colección indicada
    SELECT EXISTS (
        SELECT 1 FROM public.collection_images
        WHERE id = p_image_id AND collection_id = p_collection_id
    ) INTO v_image_exists;

    IF NOT v_image_exists THEN
        RAISE EXCEPTION 'La fotografía especificada no existe o no pertenece a la colección %', p_collection_id
            USING ERRCODE = 'P0002';
    END IF;

    -- 5.3. Actualización atómica transaccional:
    -- En una única sentencia, marca la imagen objetivo como true y todas las demás de la colección como false.
    -- Esto respeta plenamente el índice condicional y previene cualquier condición de carrera.
    UPDATE public.collection_images
    SET is_primary = (id = p_image_id),
        updated_at = timezone('utc'::text, now())
    WHERE collection_id = p_collection_id;

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
