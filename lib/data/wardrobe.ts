export interface WardrobeCollection {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  description: string;
  colour: string;
  accentHex: string;
  secondaryHex: string;
  /**
   * Optional real product image path. Keep `null` until confirmed
   * Marshall Marsala bridal garment photography is supplied.
   */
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
  selectedSkinTone: string;
  selectedOutfitColour: string;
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

export const WARDROBE_COLLECTIONS: WardrobeCollection[] = [
  {
    id: "royal-heritage",
    code: "01",
    name: "Royal Heritage",
    subtitle: "Deep burgundy bridal lehenga",
    description:
      "Rich deep burgundy silk velvet conceived for grand ceremonial silhouettes and antique zardozi borders.",
    colour: "Deep Burgundy",
    accentHex: "#641C32",
    secondaryHex: "#C6A56B",
    image: null,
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
    accentHex: "#E9DFD2",
    secondaryHex: "#C6A56B",
    image: null,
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
    accentHex: "#E4D2A8",
    secondaryHex: "#641C32",
    image: null,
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
    accentHex: "#3D1020",
    secondaryHex: "#B98287",
    image: null,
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
    accentHex: "#C6A56B",
    secondaryHex: "#3D1020",
    image: null,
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
    accentHex: "#B98287",
    secondaryHex: "#E4D2A8",
    image: null,
    available: true,
  },
];

export const MODEL_POSES: ModelPose[] = [
  {
    id: "pose-01",
    label: "Pose 01",
    image: "/assets/model/processed/pose-01.png",
    alt: "Marshall Marsala atelier model standing in neutral cream tailoring — Pose 01",
  },
  {
    id: "pose-02",
    label: "Pose 02",
    image: "/assets/model/processed/pose-02.png",
    alt: "Marshall Marsala atelier model walking softly forward in neutral cream tailoring — Pose 02",
  },
  {
    id: "pose-03",
    label: "Pose 03",
    image: "/assets/model/processed/pose-03.png",
    alt: "Marshall Marsala atelier model with hand poised at lapel in neutral cream tailoring — Pose 03",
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
  selectedSkinTone: "golden-wheat",
  selectedOutfitColour: "burgundy",
  lehengaStyle: "Flared",
  dupattaStyle: "Double Dupatta",
  jewellery: "Traditional Gold",
  sleeveDesign: "Elbow Length",
  embroidery: "Zardozi",
  isFavourite: false,
  isSaved: false,
  savedAt: null,
};
