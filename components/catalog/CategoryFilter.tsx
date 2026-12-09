"use client";

import React from "react";
import { Search, X, Filter } from "lucide-react";
import { CATALOG_CATEGORIES, OccasionSlug, getOccasionBySlug } from "@/lib/data/catalog";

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
}: CategoryFilterProps) {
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

  return (
    <div className="space-y-5">
      {/* Search Bar & Active Status */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search Input */}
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
            Mostrando <strong className="text-plum font-semibold">{totalFiltered}</strong> de{" "}
            {totalProducts} productos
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
              <span>Ver todos</span>
            </button>
          )}
        </div>
      </div>

      {/* Permanent 6 Categories Navigation Only */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-bold text-plum/80 uppercase tracking-wider">
          <Filter className="w-3.5 h-3.5 text-primary" />
          <span>Categorías</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CATALOG_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(isSelected ? null : cat.slug)}
                aria-pressed={isSelected}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer shadow-2xs ${
                  isSelected
                    ? "bg-primary text-white shadow-sm scale-[1.02]"
                    : "bg-white text-plum/80 hover:bg-rose-50/80 border border-rose-200/60"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
