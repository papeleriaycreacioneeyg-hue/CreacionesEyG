# Especificación de Requisitos (Spec)

## Identificador y Título
* **ID:** `SPEC-20261025-photo-manager-improvements`
* **Título:** `Mejoras en el Administrador de Fotografías: Soporte HEIC/HEIF, Carga Múltiple y Selección de Foto Principal`
* **Fecha:** `2026-10-25`
* **Autor:** `Antigravity AI / Taller Creaciones E&G`
* **Estado:** `APPROVED`

---

## 1. Contexto y Problema
* **Descripción del problema:** El taller captura las fotografías de sus creaciones artesanales frecuentemente desde dispositivos móviles modernos en formato HEIC/HEIF. Actualmente el panel solo admite subidas individuales de JPG/PNG/WebP, lo que hace tediosa la carga y no permite subir archivos directos de iPhone. Además, no es posible designar cuál imagen representa a la colección en la tarjeta de portada y portada del modal.
* **Justificación de negocio:** Facilita la labor de la administradora de Creaciones E&G para mantener su catálogo actualizado con fotos reales del taller en pocos clics, asegurando que las mejores fotografías aparezcan como portada oficial de cada una de las 26 colecciones.
* **Público objetivo:** Administradora del taller Creaciones E&G y clientes que navegan el catálogo público `/productos`.

---

## 2. Alcance (Scope)

### 2.1. Dentro del Alcance (In Scope)
* [x] **Objetivo 1:** Soporte de archivos `.heic` y `.heif` con validación estricta de Magic Bytes (ISOBMFF ftyp brands), conversión en servidor a JPEG optimizado sin binarios pesados (usando `heic-convert` con WebAssembly), almacenamiento en bucket `catalog-images` con tipo `image/jpeg` y extensión `.jpg`, conservando el límite de 5 MB del archivo original.
* [x] **Objetivo 2:** Selección múltiple de archivos en `CollectionPhotoManager.tsx` con acumulación sin pérdida de selección previa, cola visual de archivos pendientes, miniaturas, barra de progreso individual, control de concurrencia a nivel de carga, respeto estricto del límite de 10 fotos por colección (en cliente y servidor con bloqueos transaccionales), y reintento de fallos aislados.
* [x] **Objetivo 3:** Sistema de Selección de Fotografía Principal (`is_primary`) para cada colección. Identificación clara en el administrador con insignia y botón "Establecer como principal", visualización en `ProductCard.tsx` y primera diapositiva de `ProductDetailModal.tsx`. Fallback automático si se elimina la principal o si no hay fotos (vuelve a `ProductVisual`). Migración SQL idempotente preparada localmente con índice único condicional.

### 2.2. Fuera del Alcance (Out of Scope)
* Ejecución automática de SQL remoto en la base de datos de producción (requiere autorización explícita del usuario).
* Modificación del catálogo comercial estático de las 26 colecciones.
* Eliminación o alteración de datos de usuarios, cotizaciones o pedidos existentes.
* Carga desatendida o sincronización automática de carpetas completas del disco del usuario.

---

## 3. Requisitos Funcionales y No Funcionales

### 3.1. Requisitos Funcionales (RF)
* **RF-01 (Magic Bytes HEIC):** Detectar firmas ISOBMFF `ftyp` con marcas `heic`, `heix`, `hevc`, `hevx`, `mif1`, `msf1` en `detectImageMagicBytes`.
* **RF-02 (Conversión en Servidor):** Convertir buffers HEIC a JPEG antes de subir a Supabase Storage con `heic-convert`.
* **RF-03 (Cola Múltiple):** Componente interactivo que permita agregar múltiples archivos a la cola, cancelar elementos individuales y subirlos con concurrencia acotada (pool de 2).
* **RF-04 (Cupo Máximo 10 Fotos):** Validar antes de iniciar la subida y a nivel de servidor que el total acumulado no supere 10 fotos.
* **RF-05 (Foto Principal):** Permitir a administradores cambiar la foto principal mediante Server Action `setCollectionPrimaryImage`.
* **RF-06 (Reflejo en Catálogo):** La foto principal se muestra en la tarjeta del producto y como imagen inicial del modal.

### 3.2. Requisitos No Funcionales (RNF)
* **RNF-01 (Seguridad & RLS):** Validar sesión y rol `admin` en todas las acciones mutadoras.
* **RNF-02 (Rendimiento Serverless):** Librería `heic-convert` empaquetada en WASM puro compatible con Vercel Serverless Functions y Windows/Linux sin `node-gyp`.
* **RNF-03 (Calidad & Tests):** Suite de pruebas unitarias cubriendo Magic Bytes HEIC, conversiones y validaciones de límites con 100% de éxito en Vitest.

---

## 4. Criterios de Aceptación (Acceptance Criteria)
* [x] **AC-1:** Archivos HEIC/HEIF reales son detectados y convertidos a JPEG, subidos a Storage con MIME `image/jpeg` y extension `.jpg`.
* [x] **AC-2:** Archivos con extensión `.heic` falsa son rechazados por Magic Bytes.
* [x] **AC-3:** Archivos mayores a 5 MB son rechazados con mensaje claro.
* [x] **AC-4:** Se pueden seleccionar múltiples fotos (Ctrl/Shift o selector múltiple) y añadirlas a la cola sin perder las existentes.
* [x] **AC-5:** No se permite superar 10 fotos en una colección.
* [x] **AC-6:** La foto principal se marca visualmente y se refleja en la portada del catálogo público y en el modal.
* [x] **AC-7:** Si se borra la foto principal, otra foto asume automáticamente el rol de principal.
* [x] **AC-8:** Los Quality Gates (`npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`) se ejecutan sin errores.
