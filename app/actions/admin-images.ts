"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { validateImageFile, MAX_IMAGES_PER_COLLECTION } from "@/lib/validations/imageUpload";
import { CATALOG_PRODUCTS } from "@/lib/data/catalog";

export interface CollectionImageRecord {
  id: string;
  collection_id: string;
  collection_slug: string;
  storage_path: string;
  public_url: string;
  file_name: string;
  file_size_bytes: number;
  mime_type: string;
  position: number;
  is_primary?: boolean;
  created_at: string;
}

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Verifica si las variables de entorno de Supabase están configuradas.
 */
function isSupabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

/**
 * Verifica si el usuario actual tiene rol de administrador.
 */
async function verifyAdminUser(): Promise<{
  isAdmin: boolean;
  userId?: string;
  error?: string;
}> {
  if (!isSupabaseConfigured()) {
    return {
      isAdmin: false,
      error:
        "Supabase no está configurado en el entorno local. Por favor define NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en .env.local.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return {
      isAdmin: false,
      error: "No has iniciado sesión o la sesión ha expirado.",
    };
  }

  // Comprobar rol en la tabla profiles
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile || profile.role !== "admin") {
    return {
      isAdmin: false,
      userId: user.id,
      error: "Acceso denegado: se requieren permisos de administrador (rol 'admin').",
    };
  }

  return { isAdmin: true, userId: user.id };
}

/**
 * Obtiene las fotografías actuales de una colección.
 */
export async function getCollectionImages(
  collectionId: string
): Promise<ActionResult<CollectionImageRecord[]>> {
  if (!isSupabaseConfigured()) {
    return {
      success: true,
      data: [],
    };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("collection_images")
      .select("*")
      .eq("collection_id", collectionId)
      .order("position", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) {
      return { success: false, error: error.message };
    }

    const records = (data || []) as CollectionImageRecord[];
    // Priorizar foto marcada como is_primary en primer lugar
    records.sort((a, b) => {
      const aPrimary = Boolean(a.is_primary);
      const bPrimary = Boolean(b.is_primary);
      if (aPrimary && !bPrimary) return -1;
      if (!aPrimary && bPrimary) return 1;
      if (a.position !== b.position) return a.position - b.position;
      return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    });

    return { success: true, data: records };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error al consultar fotografías.";
    return { success: false, error: message };
  }
}

/**
 * Sube una fotografía a Supabase Storage y registra la referencia en collection_images.
 */
export async function uploadCollectionImage(
  formData: FormData
): Promise<ActionResult<CollectionImageRecord>> {
  try {
    // 1. Verificación de permisos de administrador
    const authCheck = await verifyAdminUser();
    if (!authCheck.isAdmin) {
      return { success: false, error: authCheck.error };
    }

    // 2. Extraer parámetros
    const file = formData.get("file") as File | null;
    const collectionId = formData.get("collectionId") as string | null;

    if (!file || !(file instanceof File)) {
      return { success: false, error: "Debes seleccionar un archivo de imagen válido." };
    }

    if (!collectionId) {
      return { success: false, error: "Falta el identificador de la colección." };
    }

    // 3. Validar que la colección exista entre las 26 oficiales
    const validProduct = CATALOG_PRODUCTS.find((p) => p.id === collectionId);
    if (!validProduct) {
      return {
        success: false,
        error: `La colección "${collectionId}" no existe en el catálogo de 26 colecciones.`,
      };
    }

    const supabase = await createClient();

    // 4. Comprobar límite de 10 fotografías a nivel de aplicación antes de procesar el archivo
    const { count, error: countError } = await supabase
      .from("collection_images")
      .select("*", { count: "exact", head: true })
      .eq("collection_id", collectionId);

    if (countError) {
      return { success: false, error: `Error verificando cupo: ${countError.message}` };
    }

    if (count !== null && count >= MAX_IMAGES_PER_COLLECTION) {
      return {
        success: false,
        error: `Límite alcanzado: La colección "${validProduct.name}" ya tiene el máximo permitido de 10 fotografías. Elimina una para poder subir otra.`,
      };
    }

    // 5. Validar buffer e integridad del archivo (Magic Bytes, tamaño, formato)
    const arrayBuffer = await file.arrayBuffer();
    const nodeBuffer = Buffer.from(arrayBuffer);

    const validation = validateImageFile(file.name, file.size, new Uint8Array(arrayBuffer));
    if (!validation.valid || !validation.detectedMimeType) {
      return { success: false, error: validation.error || "Archivo no válido." };
    }

    // 5.1. Conversión de HEIC / HEIF a JPEG compatible con Web y Supabase Storage
    let uploadBuffer: Buffer = nodeBuffer;
    let uploadMimeType: string = validation.detectedMimeType;
    let uploadExt = file.name.split(".").pop()?.toLowerCase() || "webp";
    let uploadSizeBytes = file.size;

    if (
      validation.detectedMimeType === "image/heic" ||
      validation.detectedMimeType === "image/heif"
    ) {
      try {
        const heicConvert = (await import("heic-convert")).default;
        const convertedArrayBuffer = await heicConvert({
          buffer: nodeBuffer,
          format: "JPEG",
          quality: 0.9,
        });

        uploadBuffer = Buffer.from(convertedArrayBuffer);
        uploadMimeType = "image/jpeg";
        uploadExt = "jpg";
        uploadSizeBytes = uploadBuffer.length;
      } catch (convErr: unknown) {
        console.error("Error al convertir imagen HEIC/HEIF a JPEG:", convErr);
        return {
          success: false,
          error:
            "No fue posible procesar o convertir la fotografía HEIC/HEIF. Asegúrate de que el archivo no esté dañado.",
        };
      }
    }

    // 6. Generar ruta estructurada en Storage
    const uniqueId = crypto.randomUUID();
    const storagePath = `collections/${collectionId}/${Date.now()}_${uniqueId}.${uploadExt}`;

    // 7. Cargar archivo al bucket de Supabase Storage ('catalog-images')
    const { error: storageError } = await supabase.storage
      .from("catalog-images")
      .upload(storagePath, uploadBuffer, {
        contentType: uploadMimeType,
        cacheControl: "3600",
        upsert: false,
      });

    if (storageError) {
      console.error("Storage upload error:", storageError);
      return {
        success: false,
        error: `Error al almacenar la imagen en Supabase Storage: ${storageError.message}`,
      };
    }

    // 8. Obtener URL pública
    const {
      data: { publicUrl },
    } = supabase.storage.from("catalog-images").getPublicUrl(storagePath);

    // 9. Registrar en la tabla persistente collection_images
    // Si la colección no tiene fotos aún, esta primera foto se designa automáticamente como principal (is_primary: true)
    const nextPosition = count ?? 0;
    const isFirstImage = (count ?? 0) === 0;

    const insertPayload: Record<string, unknown> = {
      collection_id: collectionId,
      collection_slug: validProduct.slug,
      storage_path: storagePath,
      public_url: publicUrl,
      file_name: file.name,
      file_size_bytes: uploadSizeBytes,
      mime_type: uploadMimeType,
      position: nextPosition,
      is_primary: isFirstImage,
    };

    let { data: insertedRecord, error: dbError } = await supabase
      .from("collection_images")
      .insert(insertPayload)
      .select()
      .single();

    // Fallback defensivo: si la columna is_primary aún no se ha agregado a la BD remota, reintentar sin ella
    if (dbError && dbError.message.includes("is_primary")) {
      delete insertPayload.is_primary;
      const retryResult = await supabase
        .from("collection_images")
        .insert(insertPayload)
        .select()
        .single();
      insertedRecord = retryResult.data;
      dbError = retryResult.error;
    }

    // 10. Si la inserción en BD falla (por ejemplo, por el trigger de 10 imágenes ante concurrencia)
    // eliminamos el archivo subido en Storage inmediatamente para evitar registros huérfanos.
    if (dbError) {
      await supabase.storage.from("catalog-images").remove([storagePath]);
      return {
        success: false,
        error: `Error al registrar en base de datos: ${dbError.message}`,
      };
    }

    // 11. Revalidar rutas para actualización instantánea
    try {
      revalidatePath("/productos");
      revalidatePath("/admin");
      revalidatePath("/mi-cuenta");
      revalidatePath("/mi-cuenta/catalogo");
    } catch (revalidateErr) {
      console.warn("Revalidate error (ignorado):", revalidateErr);
    }

    return {
      success: true,
      data: insertedRecord as CollectionImageRecord,
    };
  } catch (err: unknown) {
    console.error("Error inesperado en uploadCollectionImage:", err);
    const message =
      err instanceof Error ? err.message : "Error inesperado al procesar la subida de imagen.";
    return {
      success: false,
      error: message,
    };
  }
}

/**
 * Elimina una fotografía de Supabase Storage y de collection_images.
 * Si la foto eliminada era la principal, promueve automáticamente otra foto existente como principal.
 */
export async function deleteCollectionImage(
  imageId: string,
  storagePath: string
): Promise<ActionResult<null>> {
  try {
    // 1. Verificación de permisos de administrador
    const authCheck = await verifyAdminUser();
    if (!authCheck.isAdmin) {
      return { success: false, error: authCheck.error };
    }

    const supabase = await createClient();

    // 2. Obtener datos de la imagen antes de eliminarla para conocer su colección y si era principal
    const { data: targetImage } = await supabase
      .from("collection_images")
      .select("id, collection_id, is_primary")
      .eq("id", imageId)
      .maybeSingle();

    // 3. Eliminar registro en base de datos primero
    const { error: dbError } = await supabase.from("collection_images").delete().eq("id", imageId);

    if (dbError) {
      return { success: false, error: `Error eliminando de base de datos: ${dbError.message}` };
    }

    // 4. Si la imagen eliminada era la principal, promover la siguiente foto restante
    if (targetImage && targetImage.collection_id && targetImage.is_primary) {
      const { data: remainingImages } = await supabase
        .from("collection_images")
        .select("id")
        .eq("collection_id", targetImage.collection_id)
        .order("position", { ascending: true })
        .order("created_at", { ascending: true })
        .limit(1);

      if (remainingImages && remainingImages.length > 0) {
        await supabase
          .from("collection_images")
          .update({ is_primary: true })
          .eq("id", remainingImages[0].id);
      }
    }

    // 5. Eliminar archivo en Supabase Storage
    if (storagePath) {
      const { error: storageError } = await supabase.storage
        .from("catalog-images")
        .remove([storagePath]);

      if (storageError) {
        console.error("Advertencia: archivo en Storage no eliminado:", storageError.message);
      }
    }

    // 6. Revalidar rutas
    try {
      revalidatePath("/productos");
      revalidatePath("/admin");
      revalidatePath("/mi-cuenta");
      revalidatePath("/mi-cuenta/catalogo");
    } catch (revalidateErr) {
      console.warn("Revalidate error (ignorado):", revalidateErr);
    }

    return { success: true, data: null };
  } catch (err: unknown) {
    console.error("Error inesperado en deleteCollectionImage:", err);
    const message = err instanceof Error ? err.message : "Error inesperado al eliminar la imagen.";
    return {
      success: false,
      error: message,
    };
  }
}

/**
 * Establece una fotografía específica como la principal de su colección.
 * Desactiva cualquier fotografía principal previa en la misma colección de forma atómica.
 */
export async function setCollectionPrimaryImage(
  collectionId: string,
  imageId: string
): Promise<ActionResult<null>> {
  try {
    // 1. Verificación de permisos de administrador
    const authCheck = await verifyAdminUser();
    if (!authCheck.isAdmin) {
      return { success: false, error: authCheck.error };
    }

    const supabase = await createClient();

    // 2. Intentar ejecutar la función RPC atómica de PostgreSQL si está disponible
    const { error: rpcError } = await supabase.rpc("set_collection_primary_image", {
      p_collection_id: collectionId,
      p_image_id: imageId,
    });

    if (rpcError) {
      // Fallback: Si la función RPC aún no se ha creado en la base de datos remota,
      // actualizamos mediante sentencias secuenciales controladas
      const { error: resetError } = await supabase
        .from("collection_images")
        .update({ is_primary: false })
        .eq("collection_id", collectionId);

      if (resetError) {
        return {
          success: false,
          error: `Error al reiniciar estado principal: ${resetError.message}`,
        };
      }

      const { error: setPrimaryError } = await supabase
        .from("collection_images")
        .update({ is_primary: true })
        .eq("id", imageId)
        .eq("collection_id", collectionId);

      if (setPrimaryError) {
        return {
          success: false,
          error: `Error al establecer imagen principal: ${setPrimaryError.message}`,
        };
      }
    }

    // 3. Revalidar rutas para actualización instantánea
    try {
      revalidatePath("/productos");
      revalidatePath("/admin");
      revalidatePath("/mi-cuenta");
      revalidatePath("/mi-cuenta/catalogo");
    } catch (revalidateErr) {
      console.warn("Revalidate error (ignorado):", revalidateErr);
    }

    return { success: true, data: null };
  } catch (err: unknown) {
    console.error("Error inesperado en setCollectionPrimaryImage:", err);
    const message =
      err instanceof Error ? err.message : "Error inesperado al establecer fotografía principal.";
    return {
      success: false,
      error: message,
    };
  }
}

/**
 * Obtiene todas las fotografías del catálogo agrupadas por collection_id para visualización pública.
 * Las fotografías marcadas como principales (is_primary) se ordenan al inicio de cada lista.
 */
export async function getAllPublicCollectionImages(): Promise<
  Record<string, CollectionImageRecord[]>
> {
  if (!isSupabaseConfigured()) {
    return {};
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("collection_images")
      .select("*")
      .order("position", { ascending: true })
      .order("created_at", { ascending: true });

    if (error || !data) {
      return {};
    }

    const grouped: Record<string, CollectionImageRecord[]> = {};
    for (const img of data) {
      if (!grouped[img.collection_id]) {
        grouped[img.collection_id] = [];
      }
      grouped[img.collection_id].push(img as CollectionImageRecord);
    }

    // Ordenar cada colección para que la foto principal (is_primary = true) quede en la primera posición [0]
    for (const key of Object.keys(grouped)) {
      grouped[key].sort((a, b) => {
        const aPrimary = Boolean(a.is_primary);
        const bPrimary = Boolean(b.is_primary);
        if (aPrimary && !bPrimary) return -1;
        if (!aPrimary && bPrimary) return 1;
        if (a.position !== b.position) return a.position - b.position;
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      });
    }

    return grouped;
  } catch {
    return {};
  }
}
