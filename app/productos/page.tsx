"use client";

import React, { useState, useMemo, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CatalogHeader } from "@/components/catalog/CatalogHeader";
import { CategoryFilter } from "@/components/catalog/CategoryFilter";
import { ProductCard } from "@/components/catalog/ProductCard";
import { ProductDetailModal } from "@/components/catalog/ProductDetailModal";
import { FloatingQuoteButton } from "@/components/catalog/FloatingQuoteButton";
import {
  CATALOG_CATEGORIES,
  CATALOG_PRODUCTS,
  CatalogProduct,
  OccasionSlug,
  filterCatalogProducts,
  getInterleavedCatalogProducts,
  getOccasionBySlug,
  resolveCategorySlug,
  resolveOccasionSlug,
} from "@/lib/data/catalog";
import { Sparkles, Heart, SearchX, ChevronDown, ChevronUp, RotateCcw } from "lucide-react";
import { getAllPublicCollectionImages, CollectionImageRecord } from "@/app/actions/admin-images";
import { buildWhatsAppUrl } from "@/lib/constants/contact";

const FEATURED_PRODUCTS_LIMIT = 12;

function ProductosCatalogContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const resultsSectionRef = useRef<HTMLElement | null>(null);

  const urlCategory = resolveCategorySlug(searchParams.get("categoria"));
  const urlOccasion = resolveOccasionSlug(searchParams.get("ocasion"));

  const [selectedCategory, setSelectedCategory] = useState<string | null>(urlCategory);
  const [selectedOccasion, setSelectedOccasion] = useState<OccasionSlug | null>(urlOccasion);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [selectedProductForModal, setSelectedProductForModal] = useState<CatalogProduct | null>(
    null
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [imagesGrouped, setImagesGrouped] = useState<Record<string, CollectionImageRecord[]>>({});

  useEffect(() => {
    setSelectedCategory(urlCategory);
  }, [urlCategory]);

  useEffect(() => {
    setSelectedOccasion(urlOccasion);
  }, [urlOccasion]);

  useEffect(() => {
    getAllPublicCollectionImages().then((data) => {
      if (data) {
        setImagesGrouped(data);
      }
    });
  }, []);

  const syncUrlParams = (nextCategory: string | null, nextOccasion: OccasionSlug | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (nextCategory) {
      params.set("categoria", nextCategory);
    } else {
      params.delete("categoria");
    }
    if (nextOccasion) {
      params.set("ocasion", nextOccasion);
    } else {
      params.delete("ocasion");
    }
    const queryStr = params.toString();
    router.replace(queryStr ? `${pathname}?${queryStr}` : pathname, { scroll: false });
  };

  const handleSelectCategory = (categorySlug: string | null) => {
    setSelectedCategory(categorySlug);
    syncUrlParams(categorySlug, selectedOccasion);
    if (categorySlug) {
      requestAnimationFrame(() => {
        resultsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  };

  const handleSelectOccasion = (occasionSlug: OccasionSlug | null) => {
    setSelectedOccasion(occasionSlug);
    syncUrlParams(selectedCategory, occasionSlug);
  };

  const handleResetFilters = () => {
    setSelectedCategory(null);
    setSelectedOccasion(null);
    setSearchQuery("");
    setShowAllProducts(false);
    syncUrlParams(null, null);
  };

  const interleavedProducts = useMemo(() => getInterleavedCatalogProducts(CATALOG_PRODUCTS), []);

  const filteredProducts = useMemo(() => {
    return filterCatalogProducts(interleavedProducts, {
      categorySlug: selectedCategory,
      occasionSlug: selectedOccasion,
      query: searchQuery,
    });
  }, [interleavedProducts, selectedCategory, selectedOccasion, searchQuery]);

  const isFiltered = Boolean(selectedCategory || selectedOccasion || searchQuery.trim());
  const isShowingFeaturedSubset =
    !isFiltered && !showAllProducts && filteredProducts.length > FEATURED_PRODUCTS_LIMIT;

  const visibleProducts = useMemo(() => {
    return isShowingFeaturedSubset
      ? filteredProducts.slice(0, FEATURED_PRODUCTS_LIMIT)
      : filteredProducts;
  }, [filteredProducts, isShowingFeaturedSubset]);

  const activeCategoryMeta = selectedCategory
    ? CATALOG_CATEGORIES.find((cat) => cat.slug === selectedCategory)
    : undefined;
  const activeOccasionMeta = selectedOccasion ? getOccasionBySlug(selectedOccasion) : undefined;

  const handleOpenDetails = (product: CatalogProduct) => {
    setSelectedProductForModal(product);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedProductForModal(null);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Navbar />

      {/* Catalog Editorial Header */}
      <CatalogHeader />

      {/* Main Catalog Explorer Section */}
      <main className="flex-1 container mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10 max-w-7xl">
        {/* Search & Visual 6-Category Explorer Zone */}
        <section
          aria-label="Buscador y categorías de productos"
          className="bg-white p-4 sm:p-6 rounded-3xl border border-rose-100 shadow-xs"
        >
          <CategoryFilter
            selectedCategory={selectedCategory}
            onSelectCategory={handleSelectCategory}
            selectedOccasion={selectedOccasion}
            onSelectOccasion={handleSelectOccasion}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            totalFiltered={visibleProducts.length}
            totalProducts={CATALOG_PRODUCTS.length}
            onResetFilters={handleResetFilters}
            imagesGrouped={imagesGrouped}
            isShowingFeaturedSubset={isShowingFeaturedSubset}
          />
        </section>

        {/* Product Grid or Empty State */}
        <section
          ref={resultsSectionRef}
          id="catalogo-resultados"
          aria-label="Catálogo de productos"
          className="space-y-6 scroll-mt-24"
        >
          {/* Contextual Results Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-rose-100/80 pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {activeCategoryMeta
                    ? "Categoría seleccionada"
                    : isFiltered
                      ? "Resultados filtrados"
                      : isShowingFeaturedSubset
                        ? "Selección variada"
                        : "Catálogo completo"}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-plum tracking-tight">
                {activeCategoryMeta
                  ? activeCategoryMeta.name
                  : isFiltered
                    ? activeOccasionMeta
                      ? `Creaciones para ${activeOccasionMeta.name}`
                      : `Resultados para "${searchQuery.trim()}"`
                    : isShowingFeaturedSubset
                      ? "Productos destacados de nuestro taller"
                      : `Todas nuestras colecciones (${visibleProducts.length})`}
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                {activeCategoryMeta
                  ? `${activeCategoryMeta.description} (${visibleProducts.length} colecciones disponibles).`
                  : isFiltered
                    ? `Encontramos ${visibleProducts.length} ${visibleProducts.length === 1 ? "colección" : "colecciones"} para tu selección.`
                    : isShowingFeaturedSubset
                      ? "¿Aún no sabes cuál elegir? Aquí tienes 12 productos destacados de nuestras 6 categorías."
                      : "Mostrando las 26 colecciones organizadas de forma variada por categoría."}
              </p>
            </div>

            {isFiltered ? (
              <button
                type="button"
                onClick={handleResetFilters}
                className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-plum bg-white hover:bg-rose-50 border border-rose-200 shadow-2xs transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-primary" />
                <span>Ver los 12 destacados</span>
              </button>
            ) : (
              showAllProducts && (
                <button
                  type="button"
                  onClick={() => setShowAllProducts(false)}
                  className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-plum bg-white hover:bg-rose-50 border border-rose-200 shadow-2xs transition-colors cursor-pointer"
                >
                  <ChevronUp className="w-3.5 h-3.5 text-primary" />
                  <span>Mostrar solo 12 destacados</span>
                </button>
              )
            )}
          </div>

          {visibleProducts.length === 0 ? (
            /* Empty State */
            <div className="py-20 px-6 text-center bg-white rounded-3xl border border-dashed border-rose-200 max-w-xl mx-auto space-y-5">
              <div className="w-16 h-16 rounded-full bg-rose-50 flex items-center justify-center text-primary mx-auto">
                <SearchX className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-xl font-bold text-plum">
                  No encontramos productos para tu búsqueda
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Intenta buscando con otro término o selecciona otra categoría u ocasión para ver
                  más creaciones.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-bold text-white bg-primary hover:bg-[#c93d75] shadow-xs transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Ver los 12 productos destacados</span>
              </button>
            </div>
          ) : (
            <>
              {/* Grid of Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {visibleProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onOpenDetails={handleOpenDetails}
                    images={imagesGrouped[product.id]}
                  />
                ))}
              </div>

              {/* Expand / Collapse Remaining Catalog when browsing unfiltered */}
              {!isFiltered && filteredProducts.length > FEATURED_PRODUCTS_LIMIT && (
                <div className="pt-4 flex justify-center">
                  {!showAllProducts ? (
                    <button
                      type="button"
                      onClick={() => setShowAllProducts(true)}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-sm font-bold text-plum bg-white hover:bg-rose-50 border border-rose-200 shadow-xs hover:shadow-md transition-all cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-primary" />
                      <span>Ver todo el catálogo ({filteredProducts.length} colecciones)</span>
                      <ChevronDown className="w-4 h-4 text-primary" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setShowAllProducts(false);
                        resultsSectionRef.current?.scrollIntoView({
                          behavior: "smooth",
                          block: "start",
                        });
                      }}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-bold text-plum bg-white hover:bg-rose-50 border border-rose-200 shadow-2xs transition-all cursor-pointer"
                    >
                      <ChevronUp className="w-4 h-4 text-primary" />
                      <span>Volver a mostrar los 12 destacados</span>
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </section>

        {/* Bottom Banner: Custom Project Advice */}
        <section className="bg-gradient-to-r from-[#f1ebfc]/80 via-white to-rose-50/80 p-8 sm:p-10 rounded-3xl border border-rose-100/70 text-center max-w-4xl mx-auto space-y-4 shadow-xs">
          <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-primary mx-auto shadow-2xs border border-rose-100">
            <Heart className="w-6 h-6 fill-current text-primary" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-plum">
            ¿Tienes una idea especial que no ves en el catálogo?
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto leading-relaxed">
            En Creaciones E&G confeccionamos proyectos únicos a medida. Cuéntanos tu temática,
            colores o evento y diseñaremos una propuesta exclusiva para ti.
          </p>
          <div className="pt-2">
            <a
              href={buildWhatsAppUrl(
                "Hola Creaciones E&G, tengo una idea especial y me gustaría consultar..."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-sm font-bold text-white bg-[#e04b88] hover:bg-[#c93d75] shadow-sm transition-all"
            >
              <span>Conversar con el taller por WhatsApp</span>
            </a>
          </div>
        </section>
      </main>

      <Footer />

      {/* Floating Quote Access Button */}
      <FloatingQuoteButton />

      {/* Detailed Modal View */}
      <ProductDetailModal
        product={selectedProductForModal}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        images={selectedProductForModal ? imagesGrouped[selectedProductForModal.id] : []}
      />
    </div>
  );
}

export default function ProductosPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col min-h-screen bg-background items-center justify-center text-sm text-muted-foreground">
          Cargando catálogo de creaciones...
        </div>
      }
    >
      <ProductosCatalogContent />
    </Suspense>
  );
}
