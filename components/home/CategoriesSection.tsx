import Link from "next/link";
import { BookOpen, Briefcase, Gift, GraduationCap, PartyPopper, Sparkles } from "lucide-react";
import { CATALOG_CATEGORIES } from "@/lib/data/catalog";

const CATEGORY_VISUALS: Record<
  string,
  { icon: React.ComponentType<{ className?: string }>; iconWrapperColor: string }
> = {
  "papeleria-personalizada": {
    icon: BookOpen,
    iconWrapperColor: "bg-purple-50 text-[#9c7ac2] border-purple-200/80",
  },
  "material-escolar-didactico": {
    icon: GraduationCap,
    iconWrapperColor: "bg-teal-50 text-[#2ba8a0] border-teal-200/80",
  },
  "fiestas-decoracion": {
    icon: PartyPopper,
    iconWrapperColor: "bg-pink-50 text-[#e04b88] border-pink-200/80",
  },
  "invitaciones-recuerdos": {
    icon: Sparkles,
    iconWrapperColor: "bg-amber-50 text-[#d4a359] border-amber-200/80",
  },
  "regalos-detalles-personalizados": {
    icon: Gift,
    iconWrapperColor: "bg-rose-50 text-[#e04b88] border-rose-200/80",
  },
  "empresas-publicidad": {
    icon: Briefcase,
    iconWrapperColor: "bg-indigo-50 text-[#7c69be] border-indigo-200/80",
  },
};

export function CategoriesSection() {
  return (
    <section className="py-14 sm:py-20 container mx-auto px-4 sm:px-6 space-y-10">
      {/* Section Header with Golden Sparkles */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl sm:text-3xl font-extrabold font-serif tracking-tight text-[#4a154b] flex items-center justify-center gap-2">
          <span className="text-[#d4a359] text-lg sm:text-xl">✦</span>
          <span>Nuestras categorías</span>
          <span className="text-[#d4a359] text-lg sm:text-xl">✦</span>
        </h2>
      </div>

      {/* 6-Column Categories Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5">
        {CATALOG_CATEGORIES.map((category) => {
          const visual = CATEGORY_VISUALS[category.slug] || {
            icon: Sparkles,
            iconWrapperColor: "bg-rose-50 text-[#e04b88] border-rose-200/80",
          };
          const Icon = visual.icon;

          return (
            <Link
              key={category.id}
              href={`/productos?categoria=${category.slug}`}
              className="group relative bg-white rounded-3xl p-6 border border-rose-100/90 shadow-2xs hover:shadow-md hover:border-primary/40 transition-all duration-300 flex flex-col items-center text-center space-y-4 hover:-translate-y-1 cursor-pointer"
            >
              {/* Rounded Icon Badge */}
              <div
                className={`h-16 w-16 rounded-2xl flex items-center justify-center border transition-transform duration-300 group-hover:scale-110 shadow-2xs ${visual.iconWrapperColor}`}
              >
                <Icon className="h-7 w-7 stroke-[1.8]" />
              </div>

              {/* Title & Description */}
              <div className="space-y-1.5 flex-1 flex flex-col justify-center">
                <h3 className="text-sm font-extrabold text-[#4a154b] group-hover:text-primary transition-colors leading-snug">
                  {category.name}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {category.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
