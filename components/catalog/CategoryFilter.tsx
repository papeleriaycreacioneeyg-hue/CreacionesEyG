"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Search, X, LayoutGrid, ArrowRight, Check } from "lucide-react";
import {
  CATALOG_CATEGORIES,
  CATALOG_PRODUCTS,
  OccasionSlug,
  getOccasionBySlug,
} from "@/lib/data/catalog";
import type { CollectionImageRecord } from "@/app/actions/admin-images";
import { getCategoryPreviewData, getCategoryVisual } from "./categoryVisuals";

interface CategoryFilterProps {
  selectedCategory: string | null;
  onSelectCategory: (categorySlug: string | null) => void;
  selectedOccasion: OccasionSlug | null;
  onSelectOccasion: (occasionSlug: OccasionSlug | null) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  totalFiltered: number;
  totalProducts: number;
  onResetFilters?: () => void;
  imagesGrouped?: Record<string, CollectionImageRecord[]>;
  isShowingFeaturedSubset?: boolean;
}

export function CategoryFilter({
  selectedCategory,
  onSelectCategory,
  selectedOccasion,
  onSelectOccasion,
  searchQuery,
  onSearchChange,
  totalFiltered,
  totalProducts,
  onResetFilters,
  imagesGrouped,
  isShowingFeaturedSubset = false,
}: CategoryFilterProps) {
  const [failedImageSlugs, setFailedImageSlugs] = useState<Record<string, boolean>>({});
  const isFiltered = Boolean(selectedCategory || selectedOccasion || searchQuery.trim());
  const selectedOccasionMeta = selectedOccasion ? getOccasionBySlug(selectedOccasion) : undefined;

  const handleClearFilters = () => {
    if (onResetFilters) {
      onResetFilters();
    } else {
      onSelectCategory(null);
      onSelectOccasion(null);
      onSearchChange("");
    }
  };

  const markImageFailed = (slug: string) => {
    setFailedImageSlugs((prev) => (prev[slug] ? prev : { ...prev, [slug]: true }));
  };

  return (
    <div className="space-y-6">
      {/* Search Bar & Active Status */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar por producto, técnica u ocasión..."
            aria-label="Buscar productos en el catálogo"
            className="w-full pl-10 pr-10 py-2.5 rounded-full bg-white border border-rose-200/80 focus:border-primary focus:ring-2 focus:ring-primary/20 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all shadow-2xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-muted-foreground hover:text-plum hover:bg-rose-100 transition-colors cursor-pointer"
              aria-label="Limpiar búsqueda"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Counter and Clear Filters Button */}
        <div className="flex flex-wrap items-center justify-between md:justify-end gap-2.5 text-xs sm:text-sm text-muted-foreground">
          <span>
            Mostrando <strong className="text-plum font-semibold">{totalFiltered}</strong>
            {isShowingFeaturedSubset ? " destacados" : ""} de {totalProducts} productos
          </span>

          {selectedOccasionMeta && (
            <button
              type="button"
              onClick={() => onSelectOccasion(null)}
              aria-label={`Quitar filtro de ocasión ${selectedOccasionMeta.name}`}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-plum border border-rose-200 hover:bg-rose-100 transition-colors cursor-pointer"
            >
              <span>Ocasión: {selectedOccasionMeta.name}</span>
              <X className="w-3 h-3" />
            </button>
          )}

          {isFiltered && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-primary hover:bg-rose-50 border border-rose-200 transition-colors cursor-pointer"
            >
              <X className="w-3 h-3" />
              <span>Ver destacados</span>
            </button>
          )}
        </div>
      </div>

      {/* Permanent 6 Categories Visual Cards (Option 1) */}
      <div className="space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <div className="flex items-center gap-2 text-xs font-bold text-plum uppercase tracking-wider">
            <LayoutGrid className="w-3.5 h-3.5 text-primary" />
            <span>Explora por categoría</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Elige una categoría para filtrar o revisa los productos destacados abajo.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
          {CATALOG_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.slug;
            const visual = getCategoryVisual(cat.slug);
            const Icon = visual.icon;
            const { count, primaryImage } = getCategoryPreviewData(
              cat.slug,
              CATALOG_PRODUCTS,
              imagesGrouped
            );
            const showPhoto = Boolean(primaryImage && !failedImageSlugs[cat.slug]);

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(isSelected ? null : cat.slug)}
                aria-pressed={isSelected}
                className={`group relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white text-left border transition-all duration-300 cursor-pointer flex flex-col ${
                  isSelected
                    ? "border-primary ring-2 ring-primary/25 shadow-md -translate-y-0.5 bg-rose-50/30"
                    : "border-rose-100/90 hover:border-primary/40 shadow-2xs hover:shadow-md hover:-translate-y-1"
                }`}
              >
                {/* Category Cover Visual */}
                <div
                  className={`relative w-full aspect-[16/9] sm:aspect-[16/10] overflow-hidden bg-gradient-to-br ${visual.backdropGradient}`}
                >
                  {showPhoto && primaryImage ? (
                    <>
                      <Image
                        src={primaryImage.public_url}
                        alt={cat.name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 1024px) 50vw, 33vw"
                        onError={() => markImageFailed(cat.slug)}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#4a154b]/20 via-transparent to-transparent pointer-events-none" />
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <div
                        className={`h-12 w-12 sm:h-14 sm:w-14 rounded-2xl flex items-center justify-center border shadow-2xs transition-transform duration-300 group-hover:scale-110 ${visual.iconWrapperColor}`}
                      >
                        <Icon className="h-6 w-6 sm:h-7 sm:w-7 stroke-[1.8]" />
                      </div>
                    </div>
                  )}

                  {/* Top-left Category Icon Badge */}
                  {showPhoto && (
                    <span
                      className={`absolute top-2.5 left-2.5 h-8 w-8 rounded-xl flex items-center justify-center border bg-white/92 backdrop-blur-xs shadow-2xs ${visual.iconWrapperColor}`}
                      aria-hidden="true"
                    >
                      <Icon className="h-4 w-4 stroke-[2]" />
                    </span>
                  )}

                  {/* Top-right Collection Count or Active Indicator */}
                  {isSelected ? (
                    <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold bg-primary text-white shadow-xs">
                      <Check className="w-3 h-3 stroke-[2.8]" />
                      <span>Activa</span>
                    </span>
                  ) : (
                    <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold bg-white/95 text-plum border border-rose-100 shadow-2xs backdrop-blur-xs">
                      {count} {count === 1 ? "colección" : "colecciones"}
                    </span>
                  )}
                </div>

                {/* Category Name & Description */}
                <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-2">
                  <div className="space-y-1">
                    <span className="block text-sm sm:text-base font-extrabold text-plum group-hover:text-primary transition-colors leading-snug">
                      {cat.name}
                    </span>
                    <p className="text-[11px] sm:text-xs text-muted-foreground leading-relaxed line-clamp-2">
                      {cat.description}
                    </p>
                  </div>

                  <div className="pt-1 flex items-center gap-1 text-[11px] sm:text-xs font-bold text-primary">
                    <span>{isSelected ? "Mostrando • Quitar filtro" : "Explorar"}</span>
                    {!isSelected && (
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
