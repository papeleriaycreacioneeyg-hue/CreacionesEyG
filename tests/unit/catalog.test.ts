import { describe, it, expect } from "vitest";
import {
  CATALOG_CATEGORIES,
  CATALOG_OCCASIONS,
  CATALOG_PRODUCTS,
  CATEGORY_SLUG_ALIASES,
  filterCatalogProducts,
  getInterleavedCatalogProducts,
  getProductOccasionLabels,
  resolveCategorySlug,
  resolveOccasionSlug,
} from "@/lib/data/catalog";
import {
  DEFAULT_CATEGORY_VISUAL,
  getCategoryPreviewData,
  getCategoryVisual,
} from "@/components/catalog/categoryVisuals";
import type { CollectionImageRecord } from "@/app/actions/admin-images";

const PRESERVED_PRODUCTS: Array<{ id: string; slug: string }> = [
  { id: "prod-1", slug: "etiquetas-escolares-personalizadas" },
  { id: "prod-2", slug: "horario-escolar-personalizado" },
  { id: "prod-3", slug: "libro-de-sumas-personalizado" },
  { id: "prod-4", slug: "pizarra-suma-y-resta" },
  { id: "prod-5", slug: "tablas-de-multiplicar" },
  { id: "prod-6", slug: "cotillones-personalizados" },
  { id: "prod-7", slug: "kits-cumpleanos-personalizado" },
  { id: "prod-8", slug: "lienzo-revelacion-de-genero" },
  { id: "prod-9", slug: "pulseras-fluorescentes-eventos" },
  { id: "prod-10", slug: "toppers-de-tortas" },
  { id: "prod-11", slug: "arreglos-cursos-estudiantiles" },
  { id: "prod-12", slug: "etiquetas-botellas-15-anos" },
  { id: "prod-13", slug: "kits-bodas-personalizados" },
  { id: "prod-14", slug: "llaveros-personalizados" },
  { id: "prod-15", slug: "caja-sorpresa-hombres" },
  { id: "prod-16", slug: "caja-sorpresa-mujeres" },
  { id: "prod-17", slug: "desayuno-sorpresa" },
  { id: "prod-18", slug: "mini-cajitas-de-pascua" },
  { id: "prod-19", slug: "avisos-personalizados" },
  { id: "prod-20", slug: "calendarios-escritorio-imantados" },
  { id: "prod-21", slug: "material-corporativo-personalizado" },
  { id: "prod-22", slug: "tarjetas-imantadas-personalizadas" },
  { id: "prod-23", slug: "agenda-devocional" },
  { id: "prod-24", slug: "arreglos-dia-del-padre" },
  { id: "prod-25", slug: "caja-desayuno-dia-del-carabinero" },
  { id: "prod-26", slug: "cuadros-dia-de-la-madre" },
];

describe("Integridad del Catálogo Reorganizado y Ocasiones", () => {
  it("preserva exactamente los 26 productos con sus IDs y slugs históricos sin cambios", () => {
    expect(CATALOG_PRODUCTS).toHaveLength(26);
    expect(CATALOG_PRODUCTS.map(({ id, slug }) => ({ id, slug }))).toEqual(PRESERVED_PRODUCTS);
  });

  it("define exactamente seis categorías principales permanentes sin duplicados", () => {
    expect(CATALOG_CATEGORIES).toHaveLength(6);
    expect(CATALOG_CATEGORIES.map((c) => c.slug)).toEqual([
      "papeleria-personalizada",
      "material-escolar-didactico",
      "fiestas-decoracion",
      "invitaciones-recuerdos",
      "regalos-detalles-personalizados",
      "empresas-publicidad",
    ]);
  });

  it("asigna cada producto a una única categoría válida y respeta las reclasificaciones confirmadas", () => {
    const categoryBySlug = new Map(CATALOG_CATEGORIES.map((c) => [c.slug, c]));

    for (const product of CATALOG_PRODUCTS) {
      const cat = categoryBySlug.get(product.categorySlug);
      expect(cat).toBeDefined();
      expect(product.categoryName).toBe(cat?.name);
    }

    const byId = new Map(CATALOG_PRODUCTS.map((p) => [p.id, p]));
    expect(byId.get("prod-11")?.categorySlug).toBe("regalos-detalles-personalizados");
    expect(byId.get("prod-18")?.categorySlug).toBe("regalos-detalles-personalizados");
    expect(byId.get("prod-23")?.categorySlug).toBe("papeleria-personalizada");
    expect(byId.get("prod-25")?.categorySlug).toBe("regalos-detalles-personalizados");
    expect(byId.get("prod-25")?.occasionSlugs).toEqual(["otras-celebraciones"]);
  });

  it("define las 11 ocasiones maestras con solo Navidad y Año Nuevo y Graduaciones destacadas por defecto", () => {
    expect(CATALOG_OCCASIONS).toHaveLength(11);
    const featuredSlugs = CATALOG_OCCASIONS.filter((o) => o.isFeaturedDefault).map((o) => o.slug);
    expect(featuredSlugs).toEqual(["navidad-ano-nuevo", "graduaciones"]);

    const secondaryOccasions = CATALOG_OCCASIONS.filter((o) => !o.isFeaturedDefault);
    expect(secondaryOccasions).toHaveLength(9);
  });

  it("valida que todas las asociaciones producto-ocasión existan en CATALOG_OCCASIONS y deriven etiquetas sin duplicados", () => {
    const validOccasionSlugs = new Set(CATALOG_OCCASIONS.map((o) => o.slug));

    for (const product of CATALOG_PRODUCTS) {
      expect(product.occasionSlugs.length).toBeGreaterThan(0);
      expect(new Set(product.occasionSlugs).size).toBe(product.occasionSlugs.length);

      for (const slug of product.occasionSlugs) {
        expect(validOccasionSlugs.has(slug)).toBe(true);
      }

      const labels = getProductOccasionLabels(product);
      expect(labels).toHaveLength(product.occasionSlugs.length);
    }
  });

  it("resuelve categorías vigentes, alias heredados y parámetros inválidos de forma segura", () => {
    for (const cat of CATALOG_CATEGORIES) {
      expect(resolveCategorySlug(cat.slug)).toBe(cat.slug);
      expect(resolveCategorySlug(` ${cat.slug.toUpperCase()} `)).toBe(cat.slug);
    }

    for (const [alias, expected] of Object.entries(CATEGORY_SLUG_ALIASES)) {
      expect(resolveCategorySlug(alias)).toBe(expected);
    }

    expect(resolveCategorySlug("regalos-personalizados")).toBe("regalos-detalles-personalizados");
    expect(resolveCategorySlug("papeleria-creativa")).toBe("papeleria-personalizada");
    expect(resolveCategorySlug("eventos")).toBe("fiestas-decoracion");
    expect(resolveCategorySlug("papeleria-escolar")).toBe("material-escolar-didactico");
    expect(resolveCategorySlug("inexistente")).toBeNull();
    expect(resolveCategorySlug("")).toBeNull();
    expect(resolveCategorySlug(null)).toBeNull();

    expect(resolveOccasionSlug("graduaciones")).toBe("graduaciones");
    expect(resolveOccasionSlug(" NAVIDAD-ANO-NUEVO ")).toBe("navidad-ano-nuevo");
    expect(resolveOccasionSlug("inexistente")).toBeNull();
  });

  it("filtra por categoría, ocasión y texto sin duplicar productos", () => {
    const all = filterCatalogProducts(CATALOG_PRODUCTS, {});
    expect(all).toHaveLength(26);

    const graduaciones = filterCatalogProducts(CATALOG_PRODUCTS, {
      occasionSlug: "graduaciones",
    });
    expect(graduaciones.map((p) => p.id)).toEqual(["prod-5", "prod-6", "prod-11", "prod-14"]);
    expect(new Set(graduaciones.map((p) => p.id)).size).toBe(graduaciones.length);

    const fiestasNavidad = filterCatalogProducts(CATALOG_PRODUCTS, {
      categorySlug: "fiestas-decoracion",
      occasionSlug: "navidad-ano-nuevo",
    });
    expect(fiestasNavidad.map((p) => p.id)).toEqual(["prod-6", "prod-9"]);

    const searchByOccasion = filterCatalogProducts(CATALOG_PRODUCTS, {
      query: "pascua",
    });
    expect(searchByOccasion.map((p) => p.id)).toEqual(["prod-18"]);
  });

  it("intercala productos destacados de las 6 categorías al mostrar el catálogo sin filtro", () => {
    const interleaved = getInterleavedCatalogProducts(CATALOG_PRODUCTS);
    expect(interleaved).toHaveLength(26);
    expect(new Set(interleaved.map((p) => p.id)).size).toBe(26);

    // Los primeros 6 productos cubren exactamente las 6 categorías distintas
    const firstSixCategories = interleaved.slice(0, 6).map((p) => p.categorySlug);
    expect(new Set(firstSixCategories).size).toBe(6);

    // Los primeros 12 productos destacados muestran exactamente 2 creaciones por cada categoría
    const firstTwelve = interleaved.slice(0, 12);
    expect(firstTwelve).toHaveLength(12);
    for (const category of CATALOG_CATEGORIES) {
      const countInTop12 = firstTwelve.filter((p) => p.categorySlug === category.slug).length;
      expect(countInTop12).toBe(2);
    }
  });

  it("resuelve metadata visual, conteo e imagen principal representativa para cada categoría", () => {
    const fakePhoto = (id: string, isPrimary: boolean): CollectionImageRecord => ({
      id,
      collection_id: "prod-1",
      collection_slug: "etiquetas-escolares-personalizadas",
      storage_path: `collections/prod-1/${id}.jpg`,
      public_url: `https://example.com/${id}.jpg`,
      alt_text: null,
      is_primary: isPrimary,
      sort_order: 0,
      created_at: "2026-01-01T00:00:00Z",
    });

    for (const category of CATALOG_CATEGORIES) {
      const visual = getCategoryVisual(category.slug);
      expect(visual).not.toBe(DEFAULT_CATEGORY_VISUAL);

      const preview = getCategoryPreviewData(category.slug, CATALOG_PRODUCTS);
      expect(preview.count).toBeGreaterThanOrEqual(3);
      expect(preview.primaryImage).toBeNull();
    }

    expect(getCategoryVisual("desconocida")).toBe(DEFAULT_CATEGORY_VISUAL);

    const withImages = getCategoryPreviewData("papeleria-personalizada", CATALOG_PRODUCTS, {
      "prod-1": [fakePhoto("sec", false), fakePhoto("prim", true)],
    });
    expect(withImages.count).toBe(3);
    expect(withImages.primaryImage?.id).toBe("prim");
  });
});
