export type BridalSilhouette = "lehenga" | "gown" | "saree";

export type AccessoryKey =
  | "dupatta"
  | "veil"
  | "necklace"
  | "earrings"
  | "bangles"
  | "maangTikka"
  | "waistBelt"
  | "shoes";

export type AccessorySelection = Record<AccessoryKey, boolean>;

export interface WardrobeCollection {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  description: string;
  colour: string;
  /** Catalog look used for cart/enquiry items. */
  lookSlug: string;
  priceNpr: number;
  fabric: string;
  accentHex: string;
  secondaryHex: string;
  /** The garment structure mirrored by the 3D fit-check model. */
  silhouette: BridalSilhouette;
  /** Wardrobe state applied when this collection is selected. */
  defaultColourId: string;
  defaultLehengaStyle: string;
  defaultDupattaStyle: string;
  defaultEmbroidery: string;
  image: string | null;
  available: boolean;
  /**
   * Future virtual try-on hook: map pose IDs (e.g., "pose-01")
   * to transparent garment overlay or full variant images.
   */
  poseVariants?: Record<string, string>;
}

export interface ModelPose {
  id: string;
  label: string;
  image: string;
  alt: string;
  /** Camera azimuth in degrees used by the 3D fit-check model. */
  angle: number;
}

export interface SkinToneOption {
  id: string;
  name: string;
  hex: string;
}

export interface OutfitColourOption {
  id: string;
  name: string;
  hex: string;
  isLight?: boolean;
}

export interface FitProfile {
  size: string;
  heightCm: number;
  bustCm: number;
  waistCm: number;
  hipCm: number;
}

export interface FitSizeOption {
  id: string;
  label: string;
  bustCm: number;
  waistCm: number;
  hipCm: number;
}

export type CustomizationKey =
  | "lehengaStyle"
  | "dupattaStyle"
  | "jewellery"
  | "sleeveDesign"
  | "embroidery";

export interface CustomizationCategory {
  key: CustomizationKey;
  label: string;
  shortLabel: string;
  options: string[];
}

export interface BridalWardrobeState {
  selectedCollection: string;
  selectedPose: string;
  viewAngle: number;
  selectedSkinTone: string;
  selectedOutfitColour: string;
  fitProfile: FitProfile;
  accessories: AccessorySelection;
  lehengaStyle: string;
  dupattaStyle: string;
  jewellery: string;
  sleeveDesign: string;
  embroidery: string;
  isFavourite: boolean;
  isSaved: boolean;
  savedAt: string | null;
}

export const WARDROBE_STORAGE_KEY = "mm_bridal_wardrobe";

export const FIT_SIZES: FitSizeOption[] = [
  { id: "xs", label: "XS", bustCm: 80, waistCm: 62, hipCm: 88 },
  { id: "s", label: "S", bustCm: 84, waistCm: 66, hipCm: 92 },
  { id: "m", label: "M", bustCm: 88, waistCm: 70, hipCm: 96 },
  { id: "l", label: "L", bustCm: 94, waistCm: 76, hipCm: 102 },
  { id: "xl", label: "XL", bustCm: 100, waistCm: 82, hipCm: 108 },
];

export const DEFAULT_FIT_PROFILE: FitProfile = {
  size: "m",
  heightCm: 165,
  bustCm: 88,
  waistCm: 70,
  hipCm: 96,
};

export const DEFAULT_ACCESSORIES: AccessorySelection = {
  dupatta: true,
  veil: false,
  necklace: true,
  earrings: true,
  bangles: true,
  maangTikka: true,
  waistBelt: true,
  shoes: true,
};

export const WARDROBE_COLLECTIONS: WardrobeCollection[] = [
  {
    id: "royal-heritage",
    code: "01",
    name: "Royal Heritage",
    subtitle: "Deep burgundy bridal lehenga",
    description:
      "Rich deep burgundy silk velvet conceived for grand ceremonial silhouettes and antique zardozi borders.",
    colour: "Deep Burgundy",
    lookSlug: "royal-wine-velvet-lehenga",
    priceNpr: 185000,
    fabric: "Silk Velvet",
    accentHex: "#641C32",
    secondaryHex: "#C6A56B",
    silhouette: "lehenga",
    defaultColourId: "burgundy",
    defaultLehengaStyle: "Flared",
    defaultDupattaStyle: "Double Dupatta",
    defaultEmbroidery: "Zardozi",
    image: "/assets/images/collections/bridal-lehengas.jpg",
    available: true,
  },
  {
    id: "regal-grace",
    code: "02",
    name: "Regal Grace",
    subtitle: "Ivory & antique-gold bridal ensemble",
    description:
      "Luminous warm ivory paired with restrained antique-gold threadwork for serene daytime and temple vows.",
    colour: "Warm Ivory & Gold",
    lookSlug: "ivory-rose-temple-silk-saree",
    priceNpr: 145000,
    fabric: "Satin",
    accentHex: "#E9DFD2",
    secondaryHex: "#C6A56B",
    silhouette: "gown",
    defaultColourId: "ivory",
    defaultLehengaStyle: "A-Line",
    defaultDupattaStyle: "Single Dupatta",
    defaultEmbroidery: "Resham",
    image: "/assets/images/collections/bridal-ensembles.jpg",
    available: true,
  },
  {
    id: "timeless-elegance",
    code: "03",
    name: "Timeless Elegance",
    subtitle: "Champagne bridal lehenga",
    description:
      "Soft champagne tissue and handwoven organza layered with fine tonal resham and subtle metallic highlights.",
    colour: "Champagne Gold",
    lookSlug: "champagne-organza-zari-saree",
    priceNpr: 162000,
    fabric: "Silk Organza",
    accentHex: "#E4D2A8",
    secondaryHex: "#641C32",
    silhouette: "lehenga",
    defaultColourId: "light-gold",
    defaultLehengaStyle: "Panelled",
    defaultDupattaStyle: "Classic Draping",
    defaultEmbroidery: "Zari Work",
    image: "/assets/images/looks/look-01.jpg",
    available: true,
  },
  {
    id: "midnight-bloom",
    code: "04",
    name: "Midnight Bloom",
    subtitle: "Deep wine & plum bridal silhouette",
    description:
      "Velvety dark wine tones with intricate floral jaal embroidery tailored for candlelit evening celebrations.",
    colour: "Dark Wine",
    lookSlug: "plum-silk-brocade-saree",
    priceNpr: 178000,
    fabric: "Velvet",
    accentHex: "#3D1020",
    secondaryHex: "#B98287",
    silhouette: "lehenga",
    defaultColourId: "wine",
    defaultLehengaStyle: "Mermaid",
    defaultDupattaStyle: "Veil Drape",
    defaultEmbroidery: "Resham",
    image: "/assets/images/looks/look-03.jpg",
    available: true,
  },
  {
    id: "golden-dynasty",
    code: "05",
    name: "Golden Dynasty",
    subtitle: "Antique-gold bridal ensemble",
    description:
      "Sculpted heirloom gold brocade and fine dabka detailing designed for timeless ceremonial presence.",
    colour: "Antique Gold",
    lookSlug: "crimson-gold-tissue-drape",
    priceNpr: 210000,
    fabric: "Handwoven Brocade",
    accentHex: "#C6A56B",
    secondaryHex: "#3D1020",
    silhouette: "lehenga",
    defaultColourId: "gold",
    defaultLehengaStyle: "Flared",
    defaultDupattaStyle: "Double Dupatta",
    defaultEmbroidery: "Zardozi",
    image: "/assets/images/collections/designer-sarees.jpg",
    available: true,
  },
  {
    id: "blush-romance",
    code: "06",
    name: "Blush Romance",
    subtitle: "Muted blush-rose bridal silhouette",
    description:
      "Delicate muted rose organza softened with pearl accents and dimensional botanical embroidery.",
    colour: "Muted Rose",
    lookSlug: "garnet-kundan-organza-look",
    priceNpr: 128000,
    fabric: "Georgette",
    accentHex: "#B98287",
    secondaryHex: "#E4D2A8",
    silhouette: "saree",
    defaultColourId: "rose",
    defaultLehengaStyle: "A-Line",
    defaultDupattaStyle: "Classic Draping",
    defaultEmbroidery: "Pearl Work",
    image: "/assets/images/looks/look-05.jpg",
    available: true,
  },
];

export const MODEL_POSES: ModelPose[] = [
  {
    id: "pose-01",
    label: "Front",
    image: "/assets/model/processed/pose-01.png",
    alt: "Marshall Marsala bridal model, front view",
    angle: 0,
  },
  {
    id: "pose-02",
    label: "Right Side",
    image: "/assets/model/processed/pose-02.png",
    alt: "Marshall Marsala bridal model, right-side view",
    angle: 90,
  },
  {
    id: "pose-03",
    label: "Back",
    image: "/assets/model/processed/pose-03.png",
    alt: "Marshall Marsala bridal model, back view",
    angle: 180,
  },
  {
    id: "pose-04",
    label: "Left Side",
    image: "/assets/model/processed/pose-02.png",
    alt: "Marshall Marsala bridal model, left-side view",
    angle: 270,
  },
];

export const SKIN_TONES: SkinToneOption[] = [
  { id: "porcelain-ivory", name: "Porcelain Ivory", hex: "#F3D7C3" },
  { id: "warm-alabaster", name: "Warm Alabaster", hex: "#E8C3A8" },
  { id: "soft-sand", name: "Soft Sand", hex: "#DDB08F" },
  { id: "golden-wheat", name: "Golden Wheat", hex: "#CE9B76" },
  { id: "warm-honey", name: "Warm Honey", hex: "#B9805A" },
  { id: "rich-caramel", name: "Rich Caramel", hex: "#945E3E" },
  { id: "deep-espresso", name: "Deep Espresso", hex: "#5C3824" },
];

export const OUTFIT_COLOURS: OutfitColourOption[] = [
  { id: "burgundy", name: "Burgundy", hex: "#641C32" },
  { id: "wine", name: "Wine", hex: "#3D1020" },
  { id: "ivory", name: "Ivory", hex: "#F8F4ED", isLight: true },
  { id: "gold", name: "Gold", hex: "#C6A56B" },
  { id: "beige", name: "Beige", hex: "#E9DFD2", isLight: true },
  { id: "charcoal", name: "Charcoal", hex: "#242020" },
  { id: "white", name: "White", hex: "#FFFFFF", isLight: true },
  { id: "rose", name: "Rose", hex: "#B98287" },
  { id: "mauve", name: "Mauve", hex: "#A58A8D" },
  { id: "light-gold", name: "Light Gold", hex: "#E4D2A8", isLight: true },
];

export const CUSTOMIZATION_CATEGORIES: CustomizationCategory[] = [
  {
    key: "lehengaStyle",
    label: "Lehenga Style",
    shortLabel: "Lehenga",
    options: ["A-Line", "Flared", "Panelled", "Mermaid"],
  },
  {
    key: "dupattaStyle",
    label: "Dupatta Style",
    shortLabel: "Dupatta",
    options: [
      "Single Dupatta",
      "Double Dupatta",
      "Veil Drape",
      "Classic Draping",
    ],
  },
  {
    key: "jewellery",
    label: "Jewellery",
    shortLabel: "Jewellery",
    options: ["Traditional Gold", "Kundan", "Polki", "Contemporary"],
  },
  {
    key: "sleeveDesign",
    label: "Sleeve Design",
    shortLabel: "Sleeves",
    options: ["Sleeveless", "Short Sleeve", "Elbow Length", "Full Sleeve"],
  },
  {
    key: "embroidery",
    label: "Embroidery",
    shortLabel: "Embroidery",
    options: ["Zardozi", "Resham", "Pearl Work", "Zari Work"],
  },
];

export const DEFAULT_WARDROBE_STATE: BridalWardrobeState = {
  selectedCollection: "royal-heritage",
  selectedPose: "pose-01",
  viewAngle: 0,
  selectedSkinTone: "golden-wheat",
  selectedOutfitColour: "burgundy",
  fitProfile: DEFAULT_FIT_PROFILE,
  accessories: DEFAULT_ACCESSORIES,
  lehengaStyle: "Flared",
  dupattaStyle: "Double Dupatta",
  jewellery: "Traditional Gold",
  sleeveDesign: "Elbow Length",
  embroidery: "Zardozi",
  isFavourite: false,
  isSaved: false,
  savedAt: null,
};
