"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { CatalogProduct } from "@/lib/data/catalog";
import {
  CollectionImageRecord,
  uploadCollectionImage,
  deleteCollectionImage,
  setCollectionPrimaryImage,
} from "@/app/actions/admin-images";
import {
  UploadCloud,
  Trash2,
  AlertCircle,
  CheckCircle2,
  X,
  FileImage,
  Sparkles,
  Info,
  Star,
  RefreshCw,
  Plus,
  Layers,
} from "lucide-react";
import { MAX_IMAGES_PER_COLLECTION } from "@/lib/validations/imageUpload";

interface CollectionPhotoManagerProps {
  product: CatalogProduct;
  initialImages: CollectionImageRecord[];
  onImagesUpdated: (newImages: CollectionImageRecord[]) => void;
}

interface QueueItem {
  id: string;
  file: File;
  previewUrl: string | null;
  isHeic: boolean;
  status: "pending" | "uploading" | "success" | "error";
  progress: number;
  errorMessage?: string;
  uploadedRecord?: CollectionImageRecord;
}

const CONCURRENT_UPLOAD_LIMIT = 2;

export function CollectionPhotoManager({
  product,
  initialImages,
  onImagesUpdated,
}: CollectionPhotoManagerProps) {
  const [images, setImages] = useState<CollectionImageRecord[]>(initialImages);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [isProcessingQueue, setIsProcessingQueue] = useState(false);
  const [uploadFeedback, setUploadFeedback] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);

  // Estados para acción de foto principal
  const [settingPrimaryId, setSettingPrimaryId] = useState<string | null>(null);

  // Estados para modal de eliminación
  const [imageToDelete, setImageToDelete] = useState<CollectionImageRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sincronizar estado cuando cambia la colección seleccionada
  useEffect(() => {
    setImages(initialImages);
    setQueue([]);
    setUploadFeedback(null);
  }, [product.id, initialImages]);

  const currentSavedCount = images.length;
  const pendingCount = queue.filter((item) => item.status === "pending").length;
  const totalOccupied = currentSavedCount + pendingCount;
  const availableSlots = Math.max(0, MAX_IMAGES_PER_COLLECTION - currentSavedCount);
  const isQuotaFull = currentSavedCount >= MAX_IMAGES_PER_COLLECTION;

  // Limpiar Object URLs creados al desmontar
  useEffect(() => {
    return () => {
      queue.forEach((item) => {
        if (item.previewUrl) {
          URL.revokeObjectURL(item.previewUrl);
        }
      });
    };
  }, [queue]);

  /**
   * Manejo acumulativo de selección múltiple de archivos
   */
  const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadFeedback(null);
    const selectedFiles = Array.from(e.target.files || []);

    if (selectedFiles.length === 0) return;

    if (availableSlots <= 0) {
      setUploadFeedback({
        type: "error",
        message: `Límite alcanzado: La colección ya tiene el cupo máximo de 10 fotografías. Elimina alguna para subir nuevas.`,
      });
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const currentPending = queue.filter((q) => q.status === "pending").length;
    const remainingSlots = Math.max(0, availableSlots - currentPending);

    if (remainingSlots <= 0) {
      setUploadFeedback({
        type: "error",
        message: `Ya tienes ${currentPending} fotos pendientes de subir que completan los 10 cupos disponibles.`,
      });
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    let filesToAdd = selectedFiles;
    if (selectedFiles.length > remainingSlots) {
      filesToAdd = selectedFiles.slice(0, remainingSlots);
      setUploadFeedback({
        type: "info",
        message: `Solo se pudieron agregar ${remainingSlots} de los ${selectedFiles.length} archivos seleccionados para no superar el límite de 10 fotos.`,
      });
    }

    const validExtensions = [".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"];
    const newItems: QueueItem[] = [];

    for (const file of filesToAdd) {
      const lowerName = file.name.toLowerCase();
      const hasValidExt = validExtensions.some((ext) => lowerName.endsWith(ext));

      if (!hasValidExt) {
        setUploadFeedback({
          type: "error",
          message: `El archivo "${file.name}" fue omitido porque su formato no es compatible. Se aceptan JPG, PNG, WebP o HEIC/HEIF.`,
        });
        continue;
      }

      if (file.size > 5 * 1024 * 1024) {
        const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
        setUploadFeedback({
          type: "error",
          message: `El archivo "${file.name}" supera el tamaño de 5 MB (${sizeMb} MB) y fue omitido.`,
        });
        continue;
      }

      const isHeic = lowerName.endsWith(".heic") || lowerName.endsWith(".heif");
      const previewUrl = isHeic ? null : URL.createObjectURL(file);

      newItems.push({
        id: crypto.randomUUID(),
        file,
        previewUrl,
        isHeic,
        status: "pending",
        progress: 0,
      });
    }

    if (newItems.length > 0) {
      setQueue((prev) => [...prev, ...newItems]);
    }

    // Resetear el input para permitir volver a seleccionar los mismos archivos si se desea
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  /**
   * Quitar un archivo individual de la cola
   */
  const handleRemoveFromQueue = (itemId: string) => {
    setQueue((prev) => {
      const item = prev.find((i) => i.id === itemId);
      if (item?.previewUrl) {
        URL.revokeObjectURL(item.previewUrl);
      }
      return prev.filter((i) => i.id !== itemId);
    });
  };

  /**
   * Limpiar todos los archivos completados de la cola
   */
  const handleClearCompleted = () => {
    setQueue((prev) => prev.filter((item) => item.status !== "success"));
  };

  /**
   * Subir un archivo individual de la cola
   */
  const uploadSingleItem = async (item: QueueItem): Promise<boolean> => {
    setQueue((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, status: "uploading", progress: 40 } : i))
    );

    try {
      const formData = new FormData();
      formData.append("file", item.file);
      formData.append("collectionId", product.id);

      const result = await uploadCollectionImage(formData);

      if (!result.success || !result.data) {
        setQueue((prev) =>
          prev.map((i) =>
            i.id === item.id
              ? {
                  ...i,
                  status: "error",
                  progress: 0,
                  errorMessage: result.error || "Error al subir fotografía",
                }
              : i
          )
        );
        return false;
      }

      const newRecord = result.data;
      setQueue((prev) =>
        prev.map((i) =>
          i.id === item.id
            ? { ...i, status: "success", progress: 100, uploadedRecord: newRecord }
            : i
        )
      );

      // Actualizar la lista en vivo de imágenes guardadas
      setImages((prev) => {
        const nextList = [...prev, newRecord];
        // Mantener orden con is_primary al inicio
        nextList.sort((a, b) => {
          const aPrimary = Boolean(a.is_primary);
          const bPrimary = Boolean(b.is_primary);
          if (aPrimary && !bPrimary) return -1;
          if (!aPrimary && bPrimary) return 1;
          return a.position - b.position;
        });
        onImagesUpdated(nextList);
        return nextList;
      });

      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error inesperado de red o servidor";
      setQueue((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, status: "error", progress: 0, errorMessage: msg } : i
        )
      );
      return false;
    }
  };

  /**
   * Procesar toda la cola con concurrencia controlada (pool de 2)
   */
  const handleUploadQueue = async () => {
    const pendingItems = queue.filter(
      (item) => item.status === "pending" || item.status === "error"
    );
    if (pendingItems.length === 0) return;

    setIsProcessingQueue(true);
    setUploadFeedback(null);

    let successCount = 0;
    let errorCount = 0;

    // Procesar con pool de concurrencia
    const pool = new Set<Promise<void>>();

    for (const item of pendingItems) {
      const task = (async () => {
        const ok = await uploadSingleItem(item);
        if (ok) successCount++;
        else errorCount++;
      })();

      pool.add(task);
      task.finally(() => pool.delete(task));

      if (pool.size >= CONCURRENT_UPLOAD_LIMIT) {
        await Promise.race(pool);
      }
    }

    await Promise.all(pool);
    setIsProcessingQueue(false);

    if (errorCount === 0) {
      setUploadFeedback({
        type: "success",
        message: `¡Todas las ${successCount} fotografías fueron subidas y almacenadas exitosamente!`,
      });
    } else {
      setUploadFeedback({
        type: "error",
        message: `${successCount} fotos subidas exitosamente. ${errorCount} ${
          errorCount === 1 ? "foto tuvo un error" : "fotos tuvieron errores"
        }. Puedes reintentarlas individualmente.`,
      });
    }
  };

  /**
   * Reintentar un archivo con error
   */
  const handleRetryItem = async (item: QueueItem) => {
    setUploadFeedback(null);
    await uploadSingleItem(item);
  };

  /**
   * Establecer una fotografía como la principal de la colección
   */
  const handleSetPrimary = async (targetImage: CollectionImageRecord) => {
    if (targetImage.is_primary) return;

    setSettingPrimaryId(targetImage.id);
    setUploadFeedback(null);

    try {
      const result = await setCollectionPrimaryImage(product.id, targetImage.id);

      if (!result.success) {
        setUploadFeedback({
          type: "error",
          message: result.error || "No fue posible actualizar la fotografía principal.",
        });
        setSettingPrimaryId(null);
        return;
      }

      // Actualizar estado local reactivo
      const updatedList = images.map((img) => ({
        ...img,
        is_primary: img.id === targetImage.id,
      }));

      // Reordenar para que la principal quede en el índice 0
      updatedList.sort((a, b) => {
        const aPrimary = Boolean(a.is_primary);
        const bPrimary = Boolean(b.is_primary);
        if (aPrimary && !bPrimary) return -1;
        if (!aPrimary && bPrimary) return 1;
        return a.position - b.position;
      });

      setImages(updatedList);
      onImagesUpdated(updatedList);

      setUploadFeedback({
        type: "success",
        message: `Fotografía "${targetImage.file_name}" establecida como portada principal del catálogo.`,
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Error inesperado al asignar foto principal.";
      setUploadFeedback({ type: "error", message: msg });
    } finally {
      setSettingPrimaryId(null);
    }
  };

  /**
   * Confirmar eliminación de fotografía
   */
  const handleConfirmDelete = async () => {
    if (!imageToDelete) return;

    setIsDeleting(true);
    setDeleteError(null);

    try {
      const wasPrimary = Boolean(imageToDelete.is_primary);
      const result = await deleteCollectionImage(imageToDelete.id, imageToDelete.storage_path);

      if (!result.success) {
        setDeleteError(result.error || "No fue posible eliminar la imagen.");
        setIsDeleting(false);
        return;
      }

      // Filtrar la imagen eliminada
      let remaining = images.filter((img) => img.id !== imageToDelete.id);

      // Si era la principal y quedan imágenes, la primera restante asume el rol principal
      if (wasPrimary && remaining.length > 0) {
        remaining = remaining.map((img, idx) => ({
          ...img,
          is_primary: idx === 0,
        }));
      }

      setImages(remaining);
      onImagesUpdated(remaining);
      setImageToDelete(null);

      setUploadFeedback({
        type: "success",
        message:
          wasPrimary && remaining.length > 0
            ? `Fotografía eliminada. La siguiente foto de la colección fue promovida a portada principal.`
            : `Fotografía eliminada exitosamente.`,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error al eliminar fotografía.";
      setDeleteError(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Resumen de Colección & Barra de Cupo */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-rose-100 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-rose-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-primary uppercase tracking-wider">
                {product.categoryName}
              </span>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground">
                {product.id}
              </span>
            </div>
            <h2 className="text-2xl font-extrabold text-plum mt-1">{product.name}</h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1 max-w-2xl">
              {product.shortDescription}
            </p>
          </div>

          {/* Indicador de Cupos */}
          <div className="flex flex-col items-start sm:items-end">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Cupo de Fotos:
              </span>
              <span
                className={`text-sm font-black px-3 py-1 rounded-full ${
                  isQuotaFull
                    ? "bg-rose-100 text-rose-800 border border-rose-300"
                    : currentSavedCount >= 8
                      ? "bg-amber-100 text-amber-800 border border-amber-300"
                      : "bg-emerald-100 text-emerald-800 border border-emerald-300"
                }`}
              >
                {currentSavedCount} / {MAX_IMAGES_PER_COLLECTION} guardadas
              </span>
            </div>
            <span className="text-[11px] text-muted-foreground mt-1">
              {availableSlots === 0
                ? "Cupo agotado (máximo 10)"
                : `${availableSlots} ${availableSlots === 1 ? "cupo disponible" : "cupos disponibles"}`}
            </span>
          </div>
        </div>

        {/* Barra de Progreso Visual del Cupo */}
        <div className="space-y-1.5">
          <div className="w-full h-3 rounded-full bg-rose-50 border border-rose-100 overflow-hidden flex">
            <div
              className={`h-full transition-all duration-300 ${
                isQuotaFull
                  ? "bg-primary"
                  : currentSavedCount >= 8
                    ? "bg-amber-500"
                    : "bg-emerald-500"
              }`}
              style={{ width: `${(currentSavedCount / MAX_IMAGES_PER_COLLECTION) * 100}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-muted-foreground px-1">
            <span>0 fotos</span>
            <span>5 fotos</span>
            <span>10 fotos (máximo)</span>
          </div>
        </div>
      </div>

      {/* Zona de Subida Múltiple y Cola */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-rose-100 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2">
          <div className="flex items-center gap-2">
            <UploadCloud className="w-5 h-5 text-primary" />
            <h3 className="text-base font-bold text-plum">Carga de Fotografías</h3>
          </div>
          <span className="text-xs text-muted-foreground">
            Acepta: JPG, PNG, WebP y <strong>HEIC / HEIF</strong> (iPhone/Android, máx. 5 MB)
          </span>
        </div>

        {/* Alertas de Notificación */}
        {uploadFeedback && (
          <div
            className={`p-4 rounded-2xl text-xs flex items-start gap-2.5 animate-in fade-in duration-200 ${
              uploadFeedback.type === "success"
                ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                : uploadFeedback.type === "error"
                  ? "bg-destructive/10 border border-destructive/20 text-destructive"
                  : "bg-blue-50 border border-blue-200 text-blue-800"
            }`}
          >
            {uploadFeedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
            ) : uploadFeedback.type === "error" ? (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-destructive" />
            ) : (
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-blue-600" />
            )}
            <span className="leading-relaxed">{uploadFeedback.message}</span>
          </div>
        )}

        {/* Zona Interactiva de Selección */}
        {isQuotaFull && queue.length === 0 ? (
          <div className="p-6 rounded-2xl bg-secondary/50 border border-purple-100 text-center space-y-2">
            <Info className="w-6 h-6 text-primary mx-auto" />
            <p className="text-sm font-bold text-plum">
              Has alcanzado el límite de 10 fotografías para esta colección
            </p>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Para agregar nuevas fotografías o sustituir existentes, primero debes eliminar alguna
              de las fotos guardadas en la galería inferior.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.webp,.heic,.heif"
              onChange={handleFilesSelected}
              className="hidden"
            />

            {/* Botón / Zona Drag & Click */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-rose-200 hover:border-primary/60 rounded-2xl p-7 text-center cursor-pointer transition-colors bg-rose-50/20 hover:bg-rose-50/40 space-y-2 group"
            >
              <div className="w-12 h-12 rounded-full bg-white text-primary group-hover:scale-110 flex items-center justify-center mx-auto shadow-2xs border border-rose-100 transition-transform">
                <FileImage className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-plum">
                Selecciona una o múltiples fotografías (con Ctrl o Shift)
              </p>
              <p className="text-xs text-muted-foreground">
                Soporta archivos <strong>HEIC/HEIF</strong> originales de teléfono (se convertirán
                automáticamente a JPG).
              </p>
            </div>
          </div>
        )}

        {/* Cola de Carga Pendiente (Multi-Upload Queue) */}
        {queue.length > 0 && (
          <div className="p-5 rounded-2xl border-2 border-primary/30 bg-rose-50/30 space-y-4 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-rose-200/60">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-primary" />
                <span className="text-xs font-bold text-plum uppercase tracking-wider">
                  Cola de Fotografías ({queue.length})
                </span>
                <span className="text-[11px] text-muted-foreground">
                  • {pendingCount} pendientes de subida
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessingQueue || totalOccupied >= MAX_IMAGES_PER_COLLECTION}
                  className="px-3 py-1.5 rounded-full text-xs font-bold text-plum bg-white hover:bg-rose-50 border border-rose-200 flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Añadir más</span>
                </button>

                {queue.some((i) => i.status === "success") && (
                  <button
                    type="button"
                    onClick={handleClearCompleted}
                    disabled={isProcessingQueue}
                    className="px-3 py-1.5 rounded-full text-xs font-medium text-muted-foreground hover:text-plum hover:bg-rose-100/60 transition-colors cursor-pointer"
                  >
                    Limpiar completadas
                  </button>
                )}
              </div>
            </div>

            {/* Listado de Archivos en la Cola */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
              {queue.map((item) => (
                <div
                  key={item.id}
                  className="p-3 bg-white rounded-xl border border-rose-100 shadow-2xs flex items-center justify-between gap-3"
                >
                  {/* Miniatura o Placeholder HEIC */}
                  <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-rose-50 border border-rose-100 shrink-0 flex items-center justify-center">
                    {item.previewUrl ? (
                      <Image
                        src={item.previewUrl}
                        alt={item.file.name}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    ) : item.isHeic ? (
                      <div className="text-center p-1">
                        <Sparkles className="w-4 h-4 text-primary mx-auto" />
                        <span className="text-[9px] font-black text-primary">HEIC</span>
                      </div>
                    ) : (
                      <FileImage className="w-5 h-5 text-muted-foreground" />
                    )}
                  </div>

                  {/* Datos del archivo */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <p className="text-xs font-bold text-plum truncate" title={item.file.name}>
                      {item.file.name}
                    </p>
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                      <span>{(item.file.size / 1024).toFixed(0)} KB</span>
                      {item.isHeic && (
                        <span className="text-primary font-bold bg-rose-50 px-1.5 py-0.2 rounded">
                          Convierte a JPG
                        </span>
                      )}
                    </div>

                    {/* Estado del Item */}
                    {item.status === "uploading" && (
                      <div className="space-y-1">
                        <div className="w-full bg-rose-100 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-primary h-full animate-pulse w-3/4 rounded-full" />
                        </div>
                        <span className="text-[10px] text-primary font-medium flex items-center gap-1">
                          <div className="w-2.5 h-2.5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                          Subiendo y procesando...
                        </span>
                      </div>
                    )}

                    {item.status === "success" && (
                      <span className="text-[10px] font-bold text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        Guardada en Storage
                      </span>
                    )}

                    {item.status === "error" && (
                      <span
                        className="text-[10px] font-medium text-destructive flex items-center gap-1 truncate"
                        title={item.errorMessage}
                      >
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        {item.errorMessage || "Error al subir"}
                      </span>
                    )}
                  </div>

                  {/* Acciones del Item */}
                  <div className="shrink-0 flex items-center gap-1">
                    {item.status === "error" && (
                      <button
                        type="button"
                        onClick={() => handleRetryItem(item)}
                        disabled={isProcessingQueue}
                        className="p-1.5 rounded-lg text-primary hover:bg-rose-100 transition-colors cursor-pointer"
                        title="Reintentar esta fotografía"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {item.status !== "uploading" && item.status !== "success" && (
                      <button
                        type="button"
                        onClick={() => handleRemoveFromQueue(item.id)}
                        disabled={isProcessingQueue}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-rose-100 transition-colors cursor-pointer"
                        title="Quitar de la cola"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Botón Principal de Confirmación */}
            {pendingCount > 0 && (
              <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-rose-200/60">
                <span className="text-xs text-muted-foreground">
                  Concurrencia controlada: se procesarán de a 2 imágenes simultáneas para máxima
                  estabilidad.
                </span>

                <button
                  type="button"
                  onClick={handleUploadQueue}
                  disabled={isProcessingQueue}
                  className="w-full sm:w-auto px-7 py-2.5 rounded-full text-xs font-bold text-white bg-primary hover:bg-[#c93d75] disabled:opacity-50 flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  {isProcessingQueue ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Subiendo fotografías...</span>
                    </>
                  ) : (
                    <>
                      <UploadCloud className="w-4 h-4" />
                      <span>
                        Subir {pendingCount}{" "}
                        {pendingCount === 1 ? "foto pendiente" : "fotos pendientes"}
                      </span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Galería de Fotografías Guardadas en Catálogo */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-rose-100 shadow-xs space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-rose-100">
          <div className="flex items-center gap-2">
            <FileImage className="w-5 h-5 text-primary" />
            <h3 className="text-base font-bold text-plum">
              Fotografías Activas en el Catálogo ({images.length})
            </h3>
          </div>
          <span className="text-xs font-semibold text-muted-foreground">
            {images.length === 0 ? "Sin fotografías cargadas" : "Visibles públicamente"}
          </span>
        </div>

        {images.length === 0 ? (
          /* Estado Vacío */
          <div className="py-12 px-6 text-center space-y-3 bg-secondary/20 rounded-2xl border border-dashed border-rose-200">
            <p className="text-sm font-bold text-plum">
              Esta colección aún no tiene fotografías en Supabase Storage
            </p>
            <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
              En el catálogo público y en los modales se exhibe automáticamente la ilustración
              artesanal oficial como alternativa estética garantizada.
            </p>
          </div>
        ) : (
          /* Cuadrícula de Fotografías */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map((img, index) => {
              const isPrimary =
                Boolean(img.is_primary) || (index === 0 && !images.some((i) => i.is_primary));
              const isSettingThisPrimary = settingPrimaryId === img.id;

              return (
                <div
                  key={img.id}
                  className={`group relative bg-white rounded-2xl border overflow-hidden shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between ${
                    isPrimary ? "ring-2 ring-primary border-primary/50" : "border-rose-100"
                  }`}
                >
                  {/* Contenedor de la Imagen */}
                  <div className="relative aspect-square w-full bg-rose-50/50 overflow-hidden">
                    <Image
                      src={img.public_url}
                      alt={img.file_name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 25vw"
                    />

                    {/* Insignia de Portada Principal */}
                    {isPrimary ? (
                      <span className="absolute top-2 left-2 px-2.5 py-1 rounded-full bg-primary text-white text-[10px] font-extrabold shadow-sm flex items-center gap-1 z-10 backdrop-blur-xs">
                        <Star className="w-3 h-3 fill-white" />
                        <span>Portada Principal</span>
                      </span>
                    ) : (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/60 text-white text-[10px] font-bold backdrop-blur-xs">
                        #{index + 1}
                      </span>
                    )}
                  </div>

                  {/* Metadatos y Acciones */}
                  <div className="p-3 space-y-2">
                    <div className="space-y-0.5 text-left">
                      <p className="text-xs font-bold text-plum truncate" title={img.file_name}>
                        {img.file_name}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {(img.file_size_bytes / 1024).toFixed(1)} KB •{" "}
                        {img.mime_type.split("/")[1]?.toUpperCase()}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-rose-50 flex flex-col gap-1.5">
                      {/* Botón para Establecer como Principal */}
                      {!isPrimary && (
                        <button
                          type="button"
                          onClick={() => handleSetPrimary(img)}
                          disabled={isSettingThisPrimary}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold text-plum bg-secondary hover:bg-rose-100 border border-purple-100 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {isSettingThisPrimary ? (
                            <>
                              <div className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                              <span>Asignando...</span>
                            </>
                          ) : (
                            <>
                              <Star className="w-3.5 h-3.5 text-primary" />
                              <span>Establecer como principal</span>
                            </>
                          )}
                        </button>
                      )}

                      {/* Botón Eliminar */}
                      <button
                        type="button"
                        onClick={() => setImageToDelete(img)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold text-destructive hover:bg-rose-50 transition-colors cursor-pointer w-full justify-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Eliminar</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal de Confirmación para Eliminación */}
      {imageToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-md w-full border border-rose-100 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-destructive flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h4 className="text-lg font-extrabold text-plum">Confirmar Eliminación</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                ¿Estás seguro de que deseas eliminar permanentemente la fotografía{" "}
                <strong className="text-plum">&ldquo;{imageToDelete.file_name}&rdquo;</strong>?
              </p>
              {imageToDelete.is_primary && (
                <p className="text-[11px] text-primary font-semibold bg-rose-50 p-2 rounded-xl border border-rose-200">
                  ⚠️ Esta imagen es la portada principal. Si la eliminas, otra foto de la colección
                  asumirá automáticamente el rol de principal.
                </p>
              )}
              <p className="text-[11px] text-muted-foreground">
                Esta acción eliminará el archivo de Supabase Storage y su referencia en la base de
                datos. No afectará las imágenes de tu computadora.
              </p>
            </div>

            {deleteError && (
              <div className="p-3 rounded-xl bg-destructive/10 text-destructive text-xs">
                {deleteError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setImageToDelete(null)}
                disabled={isDeleting}
                className="px-4 py-2.5 rounded-full text-xs font-bold text-plum bg-secondary hover:bg-rose-100 border border-purple-100 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-4 py-2.5 rounded-full text-xs font-bold text-white bg-destructive hover:bg-red-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                {isDeleting ? "Eliminando..." : "Sí, Eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
