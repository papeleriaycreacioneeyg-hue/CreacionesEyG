import type { ComponentType } from "react";
import { BookOpen, Briefcase, Gift, GraduationCap, PartyPopper, Sparkles } from "lucide-react";
import type { CatalogProduct } from "@/lib/data/catalog";
import type { CollectionImageRecord } from "@/app/actions/admin-images";

export interface CategoryVisualMeta {
  icon: ComponentType<{ className?: string }>;
  iconWrapperColor: string;
  backdropGradient: string;
}

export const CATEGORY_VISUALS: Record<string, CategoryVisualMeta> = {
  "papeleria-personalizada": {
    icon: BookOpen,
    iconWrapperColor: "bg-purple-50 text-[#9c7ac2] border-purple-200/80",
    backdropGradient: "from-[#f3ecfc] via-[#faf7fe] to-[#fdebf3]",
  },
  "material-escolar-didactico": {
    icon: GraduationCap,
    iconWrapperColor: "bg-teal-50 text-[#2ba8a0] border-teal-200/80",
    backdropGradient: "from-[#e9f9f7] via-[#f6fcfb] to-[#edf3fe]",
  },
  "fiestas-decoracion": {
    icon: PartyPopper,
    iconWrapperColor: "bg-pink-50 text-[#e04b88] border-pink-200/80",
    backdropGradient: "from-[#fdebf3] via-[#fff6fa] to-[#f5ecfd]",
  },
  "invitaciones-recuerdos": {
    icon: Sparkles,
    iconWrapperColor: "bg-amber-50 text-[#d4a359] border-amber-200/80",
    backdropGradient: "from-[#fef6e8] via-[#fffaf2] to-[#fdeef4]",
  },
  "regalos-detalles-personalizados": {
    icon: Gift,
    iconWrapperColor: "bg-rose-50 text-[#e04b88] border-rose-200/80",
    backdropGradient: "from-[#ffeef4] via-[#fff7fa] to-[#f8edfb]",
  },
  "empresas-publicidad": {
    icon: Briefcase,
    iconWrapperColor: "bg-indigo-50 text-[#7c69be] border-indigo-200/80",
    backdropGradient: "from-[#eef0fe] via-[#f7f8ff] to-[#fdeef6]",
  },
};

export const DEFAULT_CATEGORY_VISUAL: CategoryVisualMeta = {
  icon: Sparkles,
  iconWrapperColor: "bg-rose-50 text-[#e04b88] border-rose-200/80",
  backdropGradient: "from-rose-50 via-white to-purple-50",
};

export function getCategoryVisual(categorySlug: string): CategoryVisualMeta {
  return CATEGORY_VISUALS[categorySlug] ?? DEFAULT_CATEGORY_VISUAL;
}

/**
 * Obtiene la foto principal representativa para una categoría desde las colecciones reales
 * (priorizando productos con badge y su imagen `is_primary`) y el conteo de colecciones.
 */
export function getCategoryPreviewData(
  categorySlug: string,
  products: CatalogProduct[],
  imagesGrouped?: Record<string, CollectionImageRecord[]>
): { count: number; primaryImage: CollectionImageRecord | null } {
  const inCategory = products.filter((product) => product.categorySlug === categorySlug);
  const prioritized = [
    ...inCategory.filter((product) => Boolean(product.badge)),
    ...inCategory.filter((product) => !product.badge),
  ];

  let primaryImage: CollectionImageRecord | null = null;
  if (imagesGrouped) {
    for (const product of prioritized) {
      const photos = imagesGrouped[product.id];
      if (photos && photos.length > 0) {
        primaryImage = photos.find((img) => img.is_primary) ?? photos[0];
        break;
      }
    }
  }

  return {
    count: inCategory.length,
    primaryImage,
  };
}
