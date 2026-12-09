export type OccasionSlug =
  | "navidad-ano-nuevo"
  | "graduaciones"
  | "vuelta-a-clases"
  | "cumpleanos"
  | "matrimonios"
  | "baby-shower-revelacion"
  | "dia-de-la-madre"
  | "dia-del-padre"
  | "pascua-resurreccion"
  | "regalos-corporativos"
  | "otras-celebraciones";

export interface CatalogOccasion {
  slug: OccasionSlug;
  name: string;
  shortName: string;
  displayOrder: number;
  isFeaturedDefault: boolean;
}

export interface CatalogCategory {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  description: string;
  iconName: string;
  color: string;
}

export interface CatalogProduct {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  shortDescription: string;
  fullDescription: string;
  customizationDetails: string[];
  occasionSlugs: OccasionSlug[];
  badge?: string;
  // Metadata for prototype visual presentation
  themeColor: string;
  accentColor: string;
  icon: string;
  galleryImages: { title: string; subtitle: string }[];
  targetWebpFilename: string;
}

export const CATALOG_OCCASIONS: CatalogOccasion[] = [
  {
    slug: "navidad-ano-nuevo",
    name: "Navidad y Año Nuevo",
    shortName: "Navidad y Año Nuevo",
    displayOrder: 1,
    isFeaturedDefault: true,
  },
  {
    slug: "graduaciones",
    name: "Graduaciones",
    shortName: "Graduaciones",
    displayOrder: 2,
    isFeaturedDefault: true,
  },
  {
    slug: "vuelta-a-clases",
    name: "Vuelta a clases",
    shortName: "Vuelta a clases",
    displayOrder: 3,
    isFeaturedDefault: false,
  },
  {
    slug: "cumpleanos",
    name: "Cumpleaños",
    shortName: "Cumpleaños",
    displayOrder: 4,
    isFeaturedDefault: false,
  },
  {
    slug: "matrimonios",
    name: "Matrimonios",
    shortName: "Matrimonios",
    displayOrder: 5,
    isFeaturedDefault: false,
  },
  {
    slug: "baby-shower-revelacion",
    name: "Baby shower y revelación de género",
    shortName: "Baby shower",
    displayOrder: 6,
    isFeaturedDefault: false,
  },
  {
    slug: "dia-de-la-madre",
    name: "Día de la Madre",
    shortName: "Día de la Madre",
    displayOrder: 7,
    isFeaturedDefault: false,
  },
  {
    slug: "dia-del-padre",
    name: "Día del Padre",
    shortName: "Día del Padre",
    displayOrder: 8,
    isFeaturedDefault: false,
  },
  {
    slug: "pascua-resurreccion",
    name: "Pascua de Resurrección",
    shortName: "Pascua",
    displayOrder: 9,
    isFeaturedDefault: false,
  },
  {
    slug: "regalos-corporativos",
    name: "Regalos corporativos",
    shortName: "Corporativos",
    displayOrder: 10,
    isFeaturedDefault: false,
  },
  {
    slug: "otras-celebraciones",
    name: "Otras celebraciones",
    shortName: "Otras celebraciones",
    displayOrder: 11,
    isFeaturedDefault: false,
  },
];

export const CATALOG_CATEGORIES: CatalogCategory[] = [
  {
    id: "cat-1",
    slug: "papeleria-personalizada",
    name: "Papelería personalizada",
    shortName: "Papelería",
    description:
      "Etiquetas vinílicas, horarios termolaminados y agendas artesanales hechas a medida.",
    iconName: "BookOpen",
    color: "#e04b88",
  },
  {
    id: "cat-2",
    slug: "material-escolar-didactico",
    name: "Material escolar y didáctico",
    shortName: "Escolar y Didáctico",
    description:
      "Libros de sumas, pizarras borrables y tablas didácticas para reforzar el aprendizaje.",
    iconName: "GraduationCap",
    color: "#4a154b",
  },
  {
    id: "cat-3",
    slug: "fiestas-decoracion",
    name: "Fiestas y decoración",
    shortName: "Fiestas y Decoración",
    description: "Cotillones, cake toppers 3D, pulseras y lienzos para celebraciones memorables.",
    iconName: "PartyPopper",
    color: "#e04b88",
  },
  {
    id: "cat-4",
    slug: "invitaciones-recuerdos",
    name: "Invitaciones y recuerdos",
    shortName: "Invitaciones y Recuerdos",
    description:
      "Invitaciones nupciales finas, etiquetas conmemorativas y recuerdos con acabados delicados.",
    iconName: "Sparkles",
    color: "#e5c386",
  },
  {
    id: "cat-5",
    slug: "regalos-detalles-personalizados",
    name: "Regalos y detalles personalizados",
    shortName: "Regalos y Detalles",
    description:
      "Cajas sorpresa, desayunos artesanales, cuadros familiares y detalles para fechas especiales.",
    iconName: "Gift",
    color: "#e04b88",
  },
  {
    id: "cat-6",
    slug: "empresas-publicidad",
    name: "Empresas y publicidad",
    shortName: "Empresas y Publicidad",
    description: "Papelería comercial, calendarios de sobremesa, imanes y avisos para tu marca.",
    iconName: "Briefcase",
    color: "#4a154b",
  },
];

export const CATEGORY_SLUG_ALIASES: Record<string, string> = {
  // Enlaces heredados de CategoriesSection.tsx y Footer.tsx
  "regalos-personalizados": "regalos-detalles-personalizados",
  "papeleria-creativa": "papeleria-personalizada",
  "dtf-textil": "empresas-publicidad",
  sublimacion: "regalos-detalles-personalizados",
  eventos: "fiestas-decoracion",
  // Slugs previos de CATALOG_CATEGORIES
  "papeleria-escolar": "material-escolar-didactico",
  "fiestas-eventos": "fiestas-decoracion",
  "bodas-recuerdos": "invitaciones-recuerdos",
  "cajas-desayunos": "regalos-detalles-personalizados",
  "corporativo-emprendedores": "empresas-publicidad",
  "regalos-especiales": "regalos-detalles-personalizados",
  // Slugs heredados de lib/mock/categories.ts
  "dtf-textil-uv": "empresas-publicidad",
  "eventos-colegios": "material-escolar-didactico",
};

export const CATALOG_PRODUCTS: CatalogProduct[] = [
  // 1. Papelería personalizada
  {
    id: "prod-1",
    slug: "etiquetas-escolares-personalizadas",
    name: "Etiquetas Escolares Personalizadas",
    categorySlug: "papeleria-personalizada",
    categoryName: "Papelería personalizada",
    shortDescription:
      "Planchas de stickers vinílicos troquelados ultra resistentes al agua y al roce.",
    fullDescription:
      "Set completo de etiquetas adhesivas personalizadas con nombre, apellido y personaje favorito. Impresas en vinilo de alta adherencia y corte digital, ideales para marcar lápices, cuadernos, termos y estuches.",
    customizationDetails: [
      "Nombre completo y curso del estudiante",
      "Elección de personaje, temática o colores de fondo",
      "Variedad de formatos: lápices, cuadernos y multiuso",
    ],
    occasionSlugs: ["vuelta-a-clases"],
    badge: "Más Solicitado",
    themeColor: "#fdf1ed",
    accentColor: "#e04b88",
    icon: "Tag",
    galleryImages: [
      { title: "Plancha Completa", subtitle: "Variedad de tamaños y formas" },
      { title: "Aplicadas en Cuadernos", subtitle: "Alta adherencia y acabado brillante" },
      { title: "Etiquetas de Lápices", subtitle: "Formato delgado y resistente" },
    ],
    targetWebpFilename: "etiquetas-escolares-personalizadas-primary.webp",
  },
  {
    id: "prod-2",
    slug: "horario-escolar-personalizado",
    name: "Horarios Escolares Personalizados",
    categorySlug: "papeleria-personalizada",
    categoryName: "Papelería personalizada",
    shortDescription: "Horario semanal termolaminado reutilizable, apto para escribir y borrar.",
    fullDescription:
      "Planificador de materias semanales para el colegio. Diseñado con esquinas redondeadas y termolaminado de alto micraje para permitir escribir con plumón de pizarra y limpiar fácilmente sin manchar.",
    customizationDetails: [
      "Nombre del alumno y año lectivo",
      "Temáticas personalizadas de dibujos, deportes o anime",
      "Opción imantada para refrigerador o de escritorio",
    ],
    occasionSlugs: ["vuelta-a-clases"],
    themeColor: "#f1ebfc",
    accentColor: "#4a154b",
    icon: "Calendar",
    galleryImages: [
      { title: "Vista Semanal", subtitle: "Casillas amplias para cada materia" },
      { title: "Acabado Plastificado", subtitle: "Resistente a líquidos y manchas" },
    ],
    targetWebpFilename: "horario-escolar-personalizado-primary.webp",
  },
  // 2. Material escolar y didáctico
  {
    id: "prod-3",
    slug: "libro-de-sumas-personalizado",
    name: "Libros de Sumas Didácticos",
    categorySlug: "material-escolar-didactico",
    categoryName: "Material escolar y didáctico",
    shortDescription: "Libro interactivo anillado con ejercicios matemáticos plastificados.",
    fullDescription:
      "Material pedagógico diseñado para reforzar las matemáticas de forma lúdica. Cada página cuenta con ejercicios ilustrados que el estudiante puede resolver con plumón borrable y repetir cuantas veces quiera.",
    customizationDetails: [
      "Nombre del estudiante en portada",
      "Nivel de dificultad: iniciación preescolar o primer ciclo básico",
      "Anillado doble cero metálico con tapas duras",
    ],
    occasionSlugs: ["vuelta-a-clases"],
    badge: "Educativo",
    themeColor: "#fdf1ed",
    accentColor: "#e04b88",
    icon: "BookOpen",
    galleryImages: [
      { title: "Portada Dura", subtitle: "Diseño con personaje y nombre" },
      { title: "Páginas Interactivas", subtitle: "Ilustraciones a todo color" },
    ],
    targetWebpFilename: "libro-de-sumas-personalizado-primary.webp",
  },
  {
    id: "prod-4",
    slug: "pizarra-suma-y-resta",
    name: "Pizarras Didácticas de Suma y Resta",
    categorySlug: "material-escolar-didactico",
    categoryName: "Material escolar y didáctico",
    shortDescription: "Pizarra borrable con cuadrículas de operaciones y figuras de apoyo.",
    fullDescription:
      "Herramienta visual para aprender adición y sustracción posicional. Plastificada en material de alta durabilidad, incluye zonas para representar decenas y unidades de manera intuitiva.",
    customizationDetails: [
      "Diseño temático infantil a elección",
      "Nombre del alumno en la cabecera",
      "Incluye plumón con borrador incorporado",
    ],
    occasionSlugs: ["vuelta-a-clases"],
    themeColor: "#f1ebfc",
    accentColor: "#4a154b",
    icon: "Grid",
    galleryImages: [
      { title: "Cuadrícula Posicional", subtitle: "Guías para orden de cifras" },
      { title: "Demostración de Borrado", subtitle: "Limpieza rápida sin manchas" },
    ],
    targetWebpFilename: "pizarra-suma-y-resta-primary.webp",
  },
  {
    id: "prod-5",
    slug: "tablas-de-multiplicar",
    name: "Tablas de Multiplicar de Bolsillo",
    categorySlug: "material-escolar-didactico",
    categoryName: "Material escolar y didáctico",
    shortDescription: "Set llavero con tarjetas termolaminadas del 1 al 12 en abanico.",
    fullDescription:
      "Práctico llavero didáctico que contiene todas las tablas de multiplicar del 1 al 12 organizadas por colores. Su anilla metálica permite transportarlo en el estuche o mochila para consultas rápidas.",
    customizationDetails: [
      "Tarjeta de portada con nombre del alumno",
      "Paleta de colores personalizada",
      "Acabado termolaminado resistente al roce diario",
    ],
    occasionSlugs: ["vuelta-a-clases", "graduaciones"],
    themeColor: "#fdfaf6",
    accentColor: "#e5c386",
    icon: "Layers",
    galleryImages: [
      { title: "Abanico Didáctico", subtitle: "Despliegue cómodo con anilla metálica" },
      { title: "Detalle de Tablas", subtitle: "Tipografía clara y contrastada" },
    ],
    targetWebpFilename: "tablas-de-multiplicar-primary.webp",
  },

  // 3. Fiestas y decoración
  {
    id: "prod-6",
    slug: "cotillones-personalizados",
    name: "Cotillones Personalizados",
    categorySlug: "fiestas-decoracion",
    categoryName: "Fiestas y decoración",
    shortDescription: "Sets festivos con antifaces, corbatas y gorros con troquelado especial.",
    fullDescription:
      "Conjunto festivo confeccionado a mano con cartulinas premium, escarchas y apliques de vinilo. Dale un toque inolvidable y exclusivo a la hora loca de tu cumpleaños, graduación o fiesta temático.",
    customizationDetails: [
      "Frases y dedicatorias impresas en cada pieza",
      "Motivos de fiesta (retro, neón, infantil, elegante)",
      "Paquetes por cantidad de invitados",
    ],
    occasionSlugs: ["cumpleanos", "graduaciones", "navidad-ano-nuevo"],
    badge: "Fiesta",
    themeColor: "#f1ebfc",
    accentColor: "#e04b88",
    icon: "PartyPopper",
    galleryImages: [
      { title: "Set Completo", subtitle: "Antifaces, gorros y corbatas" },
      { title: "Detalle Troquelado", subtitle: "Cartulinas glitter y metalizadas" },
    ],
    targetWebpFilename: "cotillones-personalizados-primary.webp",
  },
  {
    id: "prod-7",
    slug: "kits-cumpleanos-personalizado",
    name: "Kits de Cumpleaños Personalizados",
    categorySlug: "fiestas-decoracion",
    categoryName: "Fiestas y decoración",
    shortDescription: "Cajitas temáticas milk, banderines y papelería candy bar en capas 3D.",
    fullDescription:
      "Ambientación integral para mesas dulces. Incluye cajitas tipo lecherita, conos pirámide, banderines de felicitación y envoltorios de golosinas con técnica de relieve multicapa.",
    customizationDetails: [
      "Nombre y edad del festejado en 3D",
      "Temáticas personalizadas (Disney, superhéroes, safari, etc.)",
      "Piezas con detalles en cartulina glitter y cinta de raso",
    ],
    occasionSlugs: ["cumpleanos", "baby-shower-revelacion"],
    badge: "Artesanal",
    themeColor: "#fdf1ed",
    accentColor: "#4a154b",
    icon: "Sparkles",
    galleryImages: [
      { title: "Mesa Dulce", subtitle: "Cajitas decoradas y banderín" },
      { title: "Cajas Milk 3D", subtitle: "Relieves con capas de cartulina" },
    ],
    targetWebpFilename: "kits-cumpleanos-personalizado-primary.webp",
  },
  {
    id: "prod-8",
    slug: "lienzo-revelacion-de-genero",
    name: "Lienzo de Revelación de Género",
    categorySlug: "fiestas-decoracion",
    categoryName: "Fiestas y decoración",
    shortDescription: "Telón vinílico de gran formato con temática Boy or Girl para votación.",
    fullDescription:
      "Backdrop fotográfico de alta resolución en tela vinílica con acabado mate antibrillo. Diseñado especialmente con casillas para que los invitados dejen sus votos antes de la gran revelación.",
    customizationDetails: [
      "Nombres de los padres y fecha del evento",
      "Paleta de colores pasteles (rosa, celeste, neutro)",
      "Incluye ojetillos metálicos en esquinas para sujeción",
    ],
    occasionSlugs: ["baby-shower-revelacion"],
    themeColor: "#f1ebfc",
    accentColor: "#e04b88",
    icon: "Image",
    galleryImages: [
      { title: "Lienzo Completo", subtitle: "Dimensiones panorámicas de fondo" },
      { title: "Detalle de Gráfica", subtitle: "Impresión nítida antibrillo" },
    ],
    targetWebpFilename: "lienzo-revelacion-de-genero-primary.webp",
  },
  {
    id: "prod-9",
    slug: "pulseras-fluorescentes-eventos",
    name: "Pulseras Fluorescentes para Fiestas",
    categorySlug: "fiestas-decoracion",
    categoryName: "Fiestas y decoración",
    shortDescription: "Packs de pulseras de neón luminosas para cotillón y fiestas flúor.",
    fullDescription:
      "Pulseras reactivas que brillan intensamente en la oscuridad al doblarse y activarse. Presentadas en empaque protector con conectores para armar brazaletes o collares durante el baile.",
    customizationDetails: [
      "Variedad de colores neón (verde, rosa, azul, amarillo)",
      "Tarjetas de empaque con mensaje conmemorativo",
      "Packs por volumen de fiesta",
    ],
    occasionSlugs: ["cumpleanos", "matrimonios", "navidad-ano-nuevo"],
    themeColor: "#fdfaf6",
    accentColor: "#4a154b",
    icon: "Sun",
    galleryImages: [
      { title: "Brillo en Oscuridad", subtitle: "Luminosidad duradera para baile" },
      { title: "Presentación", subtitle: "Empaque sellado con conectores" },
    ],
    targetWebpFilename: "pulseras-fluorescentes-eventos-primary.webp",
  },
  {
    id: "prod-10",
    slug: "toppers-de-tortas",
    name: "Cake Toppers y Adornos para Tortas",
    categorySlug: "fiestas-decoracion",
    categoryName: "Fiestas y decoración",
    shortDescription: "Adornos para tortas en relieve multicapa con cartulinas glitter y foil.",
    fullDescription:
      "Pieza central artesanal para coronar tortas de cumpleaños y celebraciones. Fabricada combinando capas de cartulina brillante, efectos holográficos y palillo acrílico transparente de grado alimentario.",
    customizationDetails: [
      "Nombre del homenajeado y número de edad",
      "Temáticas personalizadas y siluetas troqueladas",
      "Opciones con efecto shaker con lentejuelas en el interior",
    ],
    occasionSlugs: ["cumpleanos", "baby-shower-revelacion", "matrimonios", "otras-celebraciones"],
    badge: "Favorito",
    themeColor: "#fdf1ed",
    accentColor: "#e5c386",
    icon: "Cake",
    galleryImages: [
      { title: "Topper Shaker 3D", subtitle: "Capas de brillo y relieve" },
      { title: "Puesto en Torta", subtitle: "Vástago transparente seguro" },
    ],
    targetWebpFilename: "toppers-de-tortas-primary.webp",
  },

  // 4. Invitaciones y recuerdos + Regalos asociados
  {
    id: "prod-11",
    slug: "arreglos-cursos-estudiantiles",
    name: "Arreglos de Cursos Estudiantiles",
    categorySlug: "regalos-detalles-personalizados",
    categoryName: "Regalos y detalles personalizados",
    shortDescription: "Arreglos de graduación con birretes, chocolates y dedicatorias de curso.",
    fullDescription:
      "Detalle conmemorativo para licenciaturas y despedidas de curso escolar. Cada arreglo incluye golosinas, globo personalizado y una tarjeta con los nombres de todos los compañeros o profesores.",
    customizationDetails: [
      "Insignia del colegio y número de generación",
      "Nombre de cada alumno en cinta de raso",
      "Cajas decorativas con colores institucionales",
    ],
    occasionSlugs: ["graduaciones"],
    themeColor: "#f1ebfc",
    accentColor: "#4a154b",
    icon: "Award",
    galleryImages: [
      { title: "Arreglo Graduación", subtitle: "Birrete y detalles escolares" },
      { title: "Cintas Marcadas", subtitle: "Nombres del curso en foil dorado" },
    ],
    targetWebpFilename: "arreglos-cursos-estudiantiles-primary.webp",
  },
  {
    id: "prod-12",
    slug: "etiquetas-botellas-15-anos",
    name: "Etiquetas para Botellas de 15 Años",
    categorySlug: "invitaciones-recuerdos",
    categoryName: "Invitaciones y recuerdos",
    shortDescription: "Etiquetas autoadhesivas laminadas en foil dorado para botellas y souvenirs.",
    fullDescription:
      "Elegantes rótulos diseñados a la medida de botellas de vino o espumante de brindis. Confeccionadas con materiales resistentes al frío de la hielera y acabados metalizados brillantes.",
    customizationDetails: [
      "Nombre de la quinceañera y fecha del evento",
      "Detalles metalizados en foil rosa gold o dorado",
      "Adaptadas a marcas y tamaños de botellas estándar",
    ],
    occasionSlugs: ["cumpleanos", "matrimonios", "otras-celebraciones"],
    badge: "Elegante",
    themeColor: "#fdf1ed",
    accentColor: "#e5c386",
    icon: "Wine",
    galleryImages: [
      { title: "Botella Etiquetada", subtitle: "Foil dorado sobre fondo aperlado" },
      { title: "Detalle de Impresión", subtitle: "Resistente a la humedad y frío" },
    ],
    targetWebpFilename: "etiquetas-botellas-15-anos-primary.webp",
  },
  {
    id: "prod-13",
    slug: "kits-bodas-personalizados",
    name: "Papelería y Kits para Bodas",
    categorySlug: "invitaciones-recuerdos",
    categoryName: "Invitaciones y recuerdos",
    shortDescription: "Invitaciones finas con corte láser, minutas, números de mesa y lacre.",
    fullDescription:
      "Suite de papelería nupcial creada para transmitir la magia de tu matrimonio. Cada elemento armoniza con la paleta de la boda, desde sobres con forro floral hasta sellos de cera lacrada artesanal.",
    customizationDetails: [
      "Monograma o iniciales de los novios",
      "Papelería texturada de alto gramaje (linolino, perla)",
      "Sobres con forro interior personalizado y lacrado a mano",
    ],
    occasionSlugs: ["matrimonios"],
    badge: "Exclusivo",
    themeColor: "#fdfaf6",
    accentColor: "#e04b88",
    icon: "Heart",
    galleryImages: [
      { title: "Invitación Nupcial", subtitle: "Sobre calado láser y sello de lacre" },
      { title: "Papelería de Mesa", subtitle: "Minutas y marcasitios coordinados" },
      { title: "Caja de Recuerdos", subtitle: "Detalle especial para padrinos" },
    ],
    targetWebpFilename: "kits-bodas-personalizados-primary.webp",
  },
  {
    id: "prod-14",
    slug: "llaveros-personalizados",
    name: "Llaveros de Recuerdo Personalizados",
    categorySlug: "invitaciones-recuerdos",
    categoryName: "Invitaciones y recuerdos",
    shortDescription: "Llaveros acrílicos transparentes con fotografías, dedicatoria y borlas.",
    fullDescription:
      "Recuerdo conmemorativo perdurable para obsequiar a familiares e invitados. Confeccionados en acrílico cristal de alta pureza con fotografía nítida en ambas caras y herrajes metálicos pulidos.",
    customizationDetails: [
      "Fotografía en alta definición y dedicatoria",
      "Formas geométricas: corazón, círculo o placa",
      "Borla de seda decorativa en color a elección",
    ],
    occasionSlugs: ["matrimonios", "graduaciones", "baby-shower-revelacion", "otras-celebraciones"],
    themeColor: "#f1ebfc",
    accentColor: "#4a154b",
    icon: "Key",
    galleryImages: [
      { title: "Colección de Llaveros", subtitle: "Acrílico cristal con herrajes dorados" },
      { title: "Detalle con Borla", subtitle: "Acabado delicado para souvenir" },
    ],
    targetWebpFilename: "llaveros-personalizados-primary.webp",
  },

  // 5. Regalos y detalles personalizados
  {
    id: "prod-15",
    slug: "caja-sorpresa-hombres",
    name: "Caja Sorpresa para Hombres",
    categorySlug: "regalos-detalles-personalizados",
    categoryName: "Regalos y detalles personalizados",
    shortDescription: "Caja sorpresa con compartimentos desplegables, globos y regalos masculinos.",
    fullDescription:
      "Experiencia de apertura con caja rígida decorada en tonos sobrios (azul marino, dorado, negro y kraft). En su interior contiene chocolates finos, bebidas selectas y mensajes personalizados ocultos.",
    customizationDetails: [
      "Mensajes y fotos en solapas interiores",
      "Selección de golosinas, cerveza o snacks preferidos",
      "Globo personalizado con helio y moño exterior",
    ],
    occasionSlugs: ["cumpleanos", "dia-del-padre", "otras-celebraciones"],
    badge: "Sorpresa",
    themeColor: "#f1ebfc",
    accentColor: "#4a154b",
    icon: "Gift",
    galleryImages: [
      { title: "Caja Desplegada", subtitle: "Compartimentos con fotos y chocolates" },
      { title: "Presentación Exterior", subtitle: "Lazo elegante con dedicatoria en tapa" },
    ],
    targetWebpFilename: "caja-sorpresa-hombres-primary.webp",
  },
  {
    id: "prod-16",
    slug: "caja-sorpresa-mujeres",
    name: "Caja Sorpresa para Mujeres",
    categorySlug: "regalos-detalles-personalizados",
    categoryName: "Regalos y detalles personalizados",
    shortDescription: "Caja premium en tonos rosas con rosas preservadas, dulces y luces LED.",
    fullDescription:
      "Detalle romántico y delicado para homenajear a una mujer especial. Al levantar la tapa, revela una cuidada selección de rosas, chocolates gourmet y cartas de dedicatoria elaboradas en nuestro taller.",
    customizationDetails: [
      "Letras en vinilo oro espejo en la tapa exterior",
      "Incorporación de luces de hadas cálidas",
      "Espacio para perfume, joya o fotografías impresas",
    ],
    occasionSlugs: ["cumpleanos", "dia-de-la-madre", "otras-celebraciones"],
    badge: "Romántico",
    themeColor: "#fdf1ed",
    accentColor: "#e04b88",
    icon: "HeartHandshake",
    galleryImages: [
      { title: "Interior Floral", subtitle: "Rosas, luces cálidas y bombones" },
      { title: "Toma Cenital", subtitle: "Distribución organizada de detalles" },
    ],
    targetWebpFilename: "caja-sorpresa-mujeres-primary.webp",
  },
  {
    id: "prod-17",
    slug: "desayuno-sorpresa",
    name: "Desayunos Sorpresa",
    categorySlug: "regalos-detalles-personalizados",
    categoryName: "Regalos y detalles personalizados",
    shortDescription: "Bandejas artesanales de madera con tazón, jugo natural y panadería gourmet.",
    fullDescription:
      "Comienza el día de esa persona especial con una sorpresa inolvidable. Servido sobre bandeja de madera blanca pulida, incluye tazón de cerámica estampado, cubiertos, jugo embotellado y delicias dulces y saladas.",
    customizationDetails: [
      "Tazón cerámico con foto y mensaje de dedicatoria",
      "Etiquetas y servilleteros con papelería a juego",
      "Globo metalizado con helio y mensaje temático",
    ],
    occasionSlugs: ["cumpleanos", "dia-de-la-madre", "dia-del-padre", "otras-celebraciones"],
    badge: "Gourmet",
    themeColor: "#fdfaf6",
    accentColor: "#e5c386",
    icon: "Coffee",
    galleryImages: [
      { title: "Bandeja Servida", subtitle: "Tazón, jugo natural y bollería" },
      { title: "Detalle de Papelería", subtitle: "Empaques rotulados a mano" },
    ],
    targetWebpFilename: "desayuno-sorpresa-primary.webp",
  },
  {
    id: "prod-18",
    slug: "mini-cajitas-de-pascua",
    name: "Mini Cajitas de Pascua de Resurrección",
    categorySlug: "regalos-detalles-personalizados",
    categoryName: "Regalos y detalles personalizados",
    shortDescription:
      "Cajitas troqueladas con forma de conejito con visor para huevitos de chocolate.",
    fullDescription:
      "Tiernas cajitas de Pascua confeccionadas en cartulinas importadas de colores pasteles. Cuentan con orejitas troqueladas en 3D y ventana transparente para lucir los huevitos y bombones en su interior.",
    customizationDetails: [
      "Nombre de cada niño en la cinta decorativa",
      "Colores pasteles a elección: menta, rosa, celeste o lavanda",
      "Packs familiares o escolares por volumen",
    ],
    occasionSlugs: ["pascua-resurreccion"],
    themeColor: "#f1ebfc",
    accentColor: "#e04b88",
    icon: "Smile",
    galleryImages: [
      { title: "Conejitos Troquelados", subtitle: "Orejas en relieve y visor de dulces" },
      { title: "Set de Colores Pastel", subtitle: "Empaque festivo infantil" },
    ],
    targetWebpFilename: "mini-cajitas-de-pascua-primary.webp",
  },

  // 6. Empresas y publicidad
  {
    id: "prod-19",
    slug: "avisos-personalizados",
    name: "Avisos Publicitarios Personalizados",
    categorySlug: "empresas-publicidad",
    categoryName: "Empresas y publicidad",
    shortDescription: "Letreros acrílicos con logotipo, códigos QR para pago y redes sociales.",
    fullDescription:
      "Identidad visual profesional para mesones de atención, tiendas físicas y eventos. Confeccionados en acrílico con rotulación de corte vinílico o impresión UV directa para promocionar tu marca y medios de pago.",
    customizationDetails: [
      "Logotipo vectorial de tu empresa o emprendimiento",
      "Códigos QR directos a Instagram, WhatsApp o transferencia",
      "Base de madera natural o acrílica para sobremesa",
    ],
    occasionSlugs: ["regalos-corporativos", "otras-celebraciones"],
    badge: "Para Marcas",
    themeColor: "#fdfaf6",
    accentColor: "#4a154b",
    icon: "QrCode",
    galleryImages: [
      { title: "Aviso de Sobremesa", subtitle: "QR de pago y redes sociales" },
      { title: "Detalle de Acrílico", subtitle: "Acabado brillante y base rígida" },
    ],
    targetWebpFilename: "avisos-personalizados-primary.webp",
  },
  {
    id: "prod-20",
    slug: "calendarios-escritorio-imantados",
    name: "Calendarios de Escritorio e Imantados",
    categorySlug: "empresas-publicidad",
    categoryName: "Empresas y publicidad",
    shortDescription: "Calendarios corporativos de sobremesa con anillado metálico o imán.",
    fullDescription:
      "Material publicitario de presencia durante los 365 días del año. Diseñamos calendarios de base triangular rígida para escritorio con 12 meses ilustrados, así como formatos magnéticos ideales para refrigeradores.",
    customizationDetails: [
      "Logotipo, datos de contacto y colores de marca en cada hoja",
      "Hojas con espacio para notas y feriados de Chile",
      "Acabado anillado doble cero metálico",
    ],
    occasionSlugs: ["regalos-corporativos", "navidad-ano-nuevo"],
    themeColor: "#fdf1ed",
    accentColor: "#4a154b",
    icon: "CalendarDays",
    galleryImages: [
      { title: "Calendario Triangular", subtitle: "Base rígida de sobremesa" },
      { title: "Modelo Imantado", subtitle: "Adherencia total para superficies metálicas" },
    ],
    targetWebpFilename: "calendarios-escritorio-imantados-primary.webp",
  },
  {
    id: "prod-21",
    slug: "material-corporativo-personalizado",
    name: "Merchandising y Papelería Corporativa",
    categorySlug: "empresas-publicidad",
    categoryName: "Empresas y publicidad",
    shortDescription:
      "Tarjetas de presentación soft-touch, carpetas institucionales y bolsas kraft.",
    fullDescription:
      "Papelería ejecutiva que proyecta seriedad y confianza. Confeccionamos carpetas con bolsillo para presupuestos, hojas membretadas, sobres y tarjetas de presentación con laminado mate y detalles sectorizados.",
    customizationDetails: [
      "Aplicación rigurosa de manual de marca corporativo",
      "Terminaciones premium: polimate, laca UV sectorizada",
      "Producción de paquetes combinados para colaboradores",
    ],
    occasionSlugs: ["regalos-corporativos"],
    badge: "Empresas",
    themeColor: "#f1ebfc",
    accentColor: "#4a154b",
    icon: "Briefcase",
    galleryImages: [
      { title: "Set Ejecutivo", subtitle: "Carpetas, hojas membrete y tarjetas" },
      { title: "Tarjetas Soft-Touch", subtitle: "Terminación sedosa y esquinas finas" },
    ],
    targetWebpFilename: "material-corporativo-personalizado-primary.webp",
  },
  {
    id: "prod-22",
    slug: "tarjetas-imantadas-personalizadas",
    name: "Tarjetas Imantadas Publicitarias",
    categorySlug: "empresas-publicidad",
    categoryName: "Empresas y publicidad",
    shortDescription: "Tarjetas publicitarias con dorso 100% imantado y laminado brillante.",
    fullDescription:
      "La tarjeta de contacto más efectiva para servicios a domicilio, delivery y profesionales. Gracias a su respaldo imantado completo, permanece visible en refrigeradores y gabinetes sin perder adherencia.",
    customizationDetails: [
      "Diseño publicitario con teléfonos, WhatsApp y servicios",
      "Laminado frontal que protege contra grasa y salpicaduras",
      "Corte recto con esquinas cuadradas o redondeadas",
    ],
    occasionSlugs: ["regalos-corporativos", "otras-celebraciones"],
    themeColor: "#fdfaf6",
    accentColor: "#e5c386",
    icon: "Magnet",
    galleryImages: [
      { title: "Tarjeta en Refrigerador", subtitle: "Fuerte fijación magnética plana" },
      { title: "Lote Impreso", subtitle: "Colores vivos y brillo protector" },
    ],
    targetWebpFilename: "tarjetas-imantadas-personalizadas-primary.webp",
  },

  // Productos reclasificados desde Regalos y Fechas Especiales
  {
    id: "prod-23",
    slug: "agenda-devocional",
    name: "Agenda Devocional",
    categorySlug: "papeleria-personalizada",
    categoryName: "Papelería personalizada",
    shortDescription:
      "Agenda artesanal con tapa dura, versículos inspiracionales y hojas de reflexión.",
    fullDescription:
      "Cuaderno devocional encuadernado cuidadosamente a mano con tapas duras forradas, esquineros metálicos dorados y elástico de cierre. Diseñada con secciones para oración, gratitud diaria y lecturas bíblicas.",
    customizationDetails: [
      "Nombre grabado en portada con detalles metalizados",
      "Paleta de portada a elección (floral, botánica, minimalista)",
      "Cinta separadora de seda y bolsillo portapapeles interior",
    ],
    occasionSlugs: ["cumpleanos", "navidad-ano-nuevo", "dia-de-la-madre", "otras-celebraciones"],
    badge: "Artesanal",
    themeColor: "#fdfaf6",
    accentColor: "#4a154b",
    icon: "BookOpenCheck",
    galleryImages: [
      { title: "Tapa Dura y Cierre", subtitle: "Esquineros dorados y elástico" },
      { title: "Páginas Interiores", subtitle: "Espacios de reflexión y versículos" },
      { title: "Set con Bolígrafo", subtitle: "Presentación lista para obsequio" },
    ],
    targetWebpFilename: "agenda-devocional-primary.webp",
  },
  {
    id: "prod-24",
    slug: "arreglos-dia-del-padre",
    name: "Arreglos del Día del Padre",
    categorySlug: "regalos-detalles-personalizados",
    categoryName: "Regalos y detalles personalizados",
    shortDescription: "Composiciones temáticas para papá en cajas rústicas con cervezas y snacks.",
    fullDescription:
      "Homenaje especial para celebrar a los padres en su día. Diseñado en caja de madera o cartón kraft con dedicatoria troquelada, globos temáticos y una cuidada selección de cervezas, chocolates y aperitivos.",
    customizationDetails: [
      "Mensaje personalizado para papá o abuelo",
      "Variedad de marcas de cerveza o café gourmet",
      "Papelería adhesiva en botellas con frases emotivas",
    ],
    occasionSlugs: ["dia-del-padre", "cumpleanos"],
    badge: "Temporada",
    themeColor: "#f1ebfc",
    accentColor: "#4a154b",
    icon: "Beer",
    galleryImages: [
      { title: "Arreglo Cervecero", subtitle: "Caja de madera con cerveza y snacks" },
      { title: "Globo y Dedicatoria", subtitle: "Mensajes en vinilo y globos" },
    ],
    targetWebpFilename: "arreglos-dia-del-padre-primary.webp",
  },
  {
    id: "prod-25",
    slug: "caja-desayuno-dia-del-carabinero",
    name: "Caja de Desayuno Día del Carabinero",
    categorySlug: "regalos-detalles-personalizados",
    categoryName: "Regalos y detalles personalizados",
    shortDescription:
      "Desayuno institucional en verde y dorado con tazón alusivo y empaque temático.",
    fullDescription:
      "Reconocimiento conmemorativo con los colores de la institución verde oliva y dorado. Incluye tazón personalizado con escudo y grado, panadería selecta, termo y papelería diseñada en nuestro taller.",
    customizationDetails: [
      "Grado, apellido y dotación estampados en el tazón",
      "Bandeja o caja decorada con moño institucional",
      "Tarjeta con palabras de agradecimiento",
    ],
    occasionSlugs: ["otras-celebraciones"],
    badge: "Institucional",
    themeColor: "#fdfaf6",
    accentColor: "#4a154b",
    icon: "Shield",
    galleryImages: [
      { title: "Bandeja Verde Institucional", subtitle: "Tazón con escudo y desayuno" },
      { title: "Detalle de Empaque", subtitle: "Rótulos conmemorativos" },
    ],
    targetWebpFilename: "caja-desayuno-dia-del-carabinero-primary.webp",
  },
  {
    id: "prod-26",
    slug: "cuadros-dia-de-la-madre",
    name: "Cuadros Personalizados Día de la Madre",
    categorySlug: "regalos-detalles-personalizados",
    categoryName: "Regalos y detalles personalizados",
    shortDescription: "Cuadro enmarcado con collage de fotos familiares y dedicatoria para mamá.",
    fullDescription:
      "El regalo más emotivo para mamá. Compuesto por un marco de madera lacada con vidrio, paspartú y diseño gráfico personalizado que reúne los recuerdos más preciados y mensajes de sus hijos.",
    customizationDetails: [
      "Collage de 3 a 8 fotografías familiares de alta calidad",
      "Dedicatoria redactada por la familia y nombres de hijos",
      "Marco en color blanco, madera natural o negro",
    ],
    occasionSlugs: ["dia-de-la-madre", "cumpleanos", "navidad-ano-nuevo"],
    badge: "Más Querido",
    themeColor: "#fdf1ed",
    accentColor: "#e04b88",
    icon: "HeartHandshake",
    galleryImages: [
      { title: "Cuadro con Fotos", subtitle: "Collage impreso en papel fotográfico" },
      { title: "Moldura y Acabado", subtitle: "Marco de madera con soporte para muro o mesa" },
    ],
    targetWebpFilename: "cuadros-dia-de-la-madre-primary.webp",
  },
];

const VALID_CATEGORY_SLUGS = new Set(CATALOG_CATEGORIES.map((category) => category.slug));
const OCCASION_BY_SLUG = new Map<OccasionSlug, CatalogOccasion>(
  CATALOG_OCCASIONS.map((occasion) => [occasion.slug, occasion])
);

/**
 * Resuelve un parámetro de categoría aceptando slugs vigentes y alias heredados.
 */
export function resolveCategorySlug(rawSlug: string | null | undefined): string | null {
  if (!rawSlug) return null;
  const normalized = rawSlug.trim().toLowerCase();
  if (!normalized) return null;
  if (VALID_CATEGORY_SLUGS.has(normalized)) {
    return normalized;
  }
  const aliased = CATEGORY_SLUG_ALIASES[normalized];
  if (aliased && VALID_CATEGORY_SLUGS.has(aliased)) {
    return aliased;
  }
  return null;
}

/**
 * Resuelve un parámetro de ocasión si existe en el catálogo maestro.
 */
export function resolveOccasionSlug(rawSlug: string | null | undefined): OccasionSlug | null {
  if (!rawSlug) return null;
  const normalized = rawSlug.trim().toLowerCase() as OccasionSlug;
  if (!normalized) return null;
  return OCCASION_BY_SLUG.has(normalized) ? normalized : null;
}

export function getOccasionBySlug(slug: OccasionSlug): CatalogOccasion | undefined {
  return OCCASION_BY_SLUG.get(slug);
}

/**
 * Deriva los nombres visibles de las ocasiones desde CATALOG_OCCASIONS (única fuente de verdad).
 */
export function getProductOccasionLabels(product: Pick<CatalogProduct, "occasionSlugs">): string[] {
  return product.occasionSlugs
    .map((slug) => OCCASION_BY_SLUG.get(slug)?.name)
    .filter((name): name is string => Boolean(name));
}

export interface CatalogFilterCriteria {
  categorySlug?: string | null;
  occasionSlug?: OccasionSlug | null;
  query?: string;
}

/**
 * Ordena los productos intercalándolos por categoría (priorizando destacados con badge)
 * para mostrar variedad de todas las categorías sin necesidad de entrar en una específica.
 */
export function getInterleavedCatalogProducts(
  products: CatalogProduct[] = CATALOG_PRODUCTS
): CatalogProduct[] {
  const buckets = CATALOG_CATEGORIES.map((category) => {
    const inCategory = products.filter((p) => p.categorySlug === category.slug);
    const featured = inCategory.filter((p) => Boolean(p.badge));
    const regular = inCategory.filter((p) => !p.badge);
    return [...featured, ...regular];
  });

  const interleaved: CatalogProduct[] = [];
  const seen = new Set<string>();
  let round = 0;
  let addedInRound = true;

  while (addedInRound) {
    addedInRound = false;
    for (const bucket of buckets) {
      const item = bucket[round];
      if (item && !seen.has(item.id)) {
        seen.add(item.id);
        interleaved.push(item);
        addedInRound = true;
      }
    }
    round += 1;
  }

  for (const product of products) {
    if (!seen.has(product.id)) {
      seen.add(product.id);
      interleaved.push(product);
    }
  }

  return interleaved;
}

/**
 * Filtra el catálogo combinando categoría, ocasión y texto sin duplicar productos.
 */
export function filterCatalogProducts(
  products: CatalogProduct[],
  { categorySlug, occasionSlug, query }: CatalogFilterCriteria
): CatalogProduct[] {
  const normalizedQuery = query?.trim().toLowerCase() || "";

  return products.filter((product) => {
    if (categorySlug && product.categorySlug !== categorySlug) {
      return false;
    }

    if (occasionSlug && !product.occasionSlugs.includes(occasionSlug)) {
      return false;
    }

    if (normalizedQuery) {
      const inName = product.name.toLowerCase().includes(normalizedQuery);
      const inDesc = product.shortDescription.toLowerCase().includes(normalizedQuery);
      const inCategory = product.categoryName.toLowerCase().includes(normalizedQuery);
      const inCustomization = product.customizationDetails.some((detail) =>
        detail.toLowerCase().includes(normalizedQuery)
      );
      const inOccasions = getProductOccasionLabels(product).some((label) =>
        label.toLowerCase().includes(normalizedQuery)
      );

      return inName || inDesc || inCategory || inCustomization || inOccasions;
    }

    return true;
  });
}
