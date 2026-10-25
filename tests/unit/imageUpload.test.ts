import { describe, it, expect } from "vitest";
import {
  validateImageFile,
  detectImageMagicBytes,
  MAX_FILE_SIZE_BYTES,
} from "@/lib/validations/imageUpload";
import { OFFICIAL_CONTACT, buildWhatsAppUrl, buildMailtoUrl } from "@/lib/constants/contact";

describe("Validación de Fotografías e Integridad de Archivos", () => {
  it("detecta correctamente una imagen JPEG válida por magic bytes", () => {
    // Magic bytes JPEG: FF D8 FF E0 ...
    const jpegBuffer = new Uint8Array([
      0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
    ]);
    expect(detectImageMagicBytes(jpegBuffer)).toBe("image/jpeg");

    const result = validateImageFile("foto-etiquetas.jpg", 1024, jpegBuffer);
    expect(result.valid).toBe(true);
    expect(result.detectedMimeType).toBe("image/jpeg");
  });

  it("detecta correctamente una imagen PNG válida por magic bytes", () => {
    // Magic bytes PNG: 89 50 4E 47 0D 0A 1A 0A
    const pngBuffer = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    ]);
    expect(detectImageMagicBytes(pngBuffer)).toBe("image/png");

    const result = validateImageFile("producto.png", 2048, pngBuffer);
    expect(result.valid).toBe(true);
    expect(result.detectedMimeType).toBe("image/png");
  });

  it("detecta correctamente una imagen WebP válida por magic bytes", () => {
    // Magic bytes WebP: RIFF .... WEBP
    const webpBuffer = new Uint8Array([
      0x52,
      0x49,
      0x46,
      0x46, // RIFF
      0x20,
      0x00,
      0x00,
      0x00, // length
      0x57,
      0x45,
      0x42,
      0x50, // WEBP
    ]);
    expect(detectImageMagicBytes(webpBuffer)).toBe("image/webp");

    const result = validateImageFile("muestra.webp", 4096, webpBuffer);
    expect(result.valid).toBe(true);
    expect(result.detectedMimeType).toBe("image/webp");
  });

  it("detecta correctamente una imagen HEIC válida por magic bytes (ftypheic)", () => {
    // Magic bytes HEIC: 00 00 00 18 'f' 't' 'y' 'p' 'h' 'e' 'i' 'c' ...
    const heicBuffer = new Uint8Array([
      0x00,
      0x00,
      0x00,
      0x18, // box size: 24 bytes
      0x66,
      0x74,
      0x79,
      0x70, // 'ftyp'
      0x68,
      0x65,
      0x69,
      0x63, // 'heic'
      0x00,
      0x00,
      0x00,
      0x00, // minor version
      0x6d,
      0x69,
      0x66,
      0x31, // compatible brand 'mif1'
      0x68,
      0x65,
      0x69,
      0x63, // compatible brand 'heic'
    ]);
    expect(detectImageMagicBytes(heicBuffer)).toBe("image/heic");

    const result = validateImageFile("foto-original.heic", 3500, heicBuffer);
    expect(result.valid).toBe(true);
    expect(result.detectedMimeType).toBe("image/heic");
  });

  it("detecta correctamente una imagen HEIF válida con marca mif1", () => {
    // Magic bytes HEIF: 00 00 00 18 'f' 't' 'y' 'p' 'm' 'i' 'f' '1' ...
    const heifBuffer = new Uint8Array([
      0x00,
      0x00,
      0x00,
      0x18,
      0x66,
      0x74,
      0x79,
      0x70, // 'ftyp'
      0x6d,
      0x69,
      0x66,
      0x31, // 'mif1'
      0x00,
      0x00,
      0x00,
      0x00,
      0x6d,
      0x69,
      0x66,
      0x31,
      0x6d,
      0x73,
      0x66,
      0x31,
    ]);
    expect(detectImageMagicBytes(heifBuffer)).toBe("image/heif");

    const result = validateImageFile("foto-iphone.heif", 4200, heifBuffer);
    expect(result.valid).toBe(true);
    expect(result.detectedMimeType).toBe("image/heif");
  });

  it("rechaza archivos con extensión .svg aunque el nombre parezca válido", () => {
    const dummyBuffer = new Uint8Array(20);
    const result = validateImageFile("logo.svg", 500, dummyBuffer);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("SVG");
  });

  it("rechaza archivos disfrazados (ej: script o ejecutable renombrado a .jpg o .heic)", () => {
    // Archivo con contenido de texto "<script>" renombrado a foto.jpg
    const fakeBuffer = new TextEncoder().encode("<script>alert('hack')</script>   ");
    const resultJpg = validateImageFile("foto-maliciosa.jpg", fakeBuffer.length, fakeBuffer);
    expect(resultJpg.valid).toBe(false);
    expect(resultJpg.error).toContain("no corresponde a una imagen válida");

    // Archivo de texto plano falso renombrado a foto.heic
    const fakeHeicBuffer = new TextEncoder().encode("Esto no es un archivo HEIC real");
    const resultHeic = validateImageFile("foto-falsa.heic", fakeHeicBuffer.length, fakeHeicBuffer);
    expect(resultHeic.valid).toBe(false);
    expect(resultHeic.error).toContain("no corresponde a una imagen válida");
  });

  it("rechaza archivos que exceden el límite de 5 MB", () => {
    const jpegBuffer = new Uint8Array([
      0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
    ]);
    const oversized = MAX_FILE_SIZE_BYTES + 1024;
    const result = validateImageFile("foto-pesada.jpg", oversized, jpegBuffer);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("supera el tamaño máximo");
  });

  it("rechaza archivos vacíos de 0 bytes", () => {
    const emptyBuffer = new Uint8Array(0);
    const result = validateImageFile("vacio.jpg", 0, emptyBuffer);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("vacío");
  });
});

describe("Canales Oficiales de Contacto", () => {
  it("contiene los datos comerciales oficiales exactos", () => {
    expect(OFFICIAL_CONTACT.email).toBe("papeleriaycreacioneseyg@gmail.com");
    expect(OFFICIAL_CONTACT.whatsappNumber).toBe("56948672300");
  });

  it("genera enlaces de WhatsApp con formato internacional wa.me y codificación segura", () => {
    const urlSinMensaje = buildWhatsAppUrl();
    expect(urlSinMensaje).toBe("https://wa.me/56948672300");

    const urlConMensaje = buildWhatsAppUrl("Hola Creaciones E&G, cotización para etiquetas");
    expect(urlConMensaje).toContain("https://wa.me/56948672300?text=");
    expect(urlConMensaje).toContain(
      encodeURIComponent("Hola Creaciones E&G, cotización para etiquetas")
    );
  });

  it("genera enlaces mailto oficiales con parámetros codificados", () => {
    const url = buildMailtoUrl("Cotización Colección 1", "Deseo consultar por 50 unidades");
    expect(url).toContain("mailto:papeleriaycreacioneseyg@gmail.com");
    expect(url).toContain("subject=Cotizaci%C3%B3n%20Colecci%C3%B3n%201");
  });
});
