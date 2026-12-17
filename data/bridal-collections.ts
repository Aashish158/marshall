/**
 * Marshall Marsala — Photorealistic 3D Bridal Collections & Asset Contract
 *
 * Maps e-commerce product metadata (linked to `lib/data/looks.ts` for cart &
 * consultation flows) to modular external 3D GLB assets under `public/3d/`.
 *
 * IMPORTANT: No GLB files exist in the repository yet. Do not toggle
 * `assetsAvailable` to `true` until the corresponding `.glb` files and
 * `textures/` are exported from Character Creator 5 / Marvelous Designer / Blender
 * and placed at the exact documented paths below.
 */

export type GarmentPieceKey = "blouse" | "skirt" | "dupatta";

export type BridalAccessoryKey =
  | "necklace"
  | "earrings"
  | "bangles"
  | "maangTikka"
  | "waistBelt"
  | "veil"
  | "shoes";

export type AvatarBoneRole =
  | "root"
  | "hips"
  | "spine"
  | "chest"
  | "neck"
  | "head"
  | "leftShoulder"
  | "rightShoulder"
  | "leftHand"
  | "rightHand"
  | "leftFoot"
  | "rightFoot";

export type AvatarAnimationState =
  | "idle"
  | "changing_out"
  | "changing_in"
  | "settling"
  | "turn";

export interface PBRTextureSet {
  /** Base colour / albedo map (sRGB, flipY = false) */
  baseColor?: string;
  /** Tangent-space normal map (Linear/NoColorSpace, flipY = false) */
  normal?: string;
  /** Roughness map (Linear/NoColorSpace, flipY = false) */
  roughness?: string;
  /** Metallic map for zari/zardozi embroidery (Linear/NoColorSpace, flipY = false) */
  metallic?: string;
  /** Ambient occlusion map (Linear/NoColorSpace, flipY = false) */
  ao?: string;
}

export interface GarmentPieceAsset {
  /** Public URL to modular GLB mesh (e.g. `/3d/dresses/royal-red/skirt.glb`). */
  url: string;
  /** Optional mobile-optimized LOD1 GLB URL (30–50% fewer triangles). */
  lodUrl?: string;
  /** Bone role this piece anchors to when not using full skin retargeting. */
  attachmentBone: AvatarBoneRole;
  /** Optional external PBR texture overrides inside `textures/`. */
  textures?: PBRTextureSet;
  /** Expected embedded baked-cloth / secondary-motion clip names. */
  clothClips?: {
    idle?: string;
    changeIn?: string;
    settle?: string;
  };
  /** Material name prefixes that receive subtle colourway tinting (optional). */
  tintableMaterials?: string[];
  /** Material name prefixes for metallic zardozi/zari embroidery (never tinted flat). */
  embroideryMaterials?: string[];
}

export interface BridalColourVariant {
  id: string;
  name: string;
  hex: string;
  /** Optional dress-level texture directory override for true weave/dye swaps. */
  textureDir?: string;
}

export interface BridalDressCollection {
  id: string;
  productId: string;
  /** Links directly to `BRIDAL_LOOKS` slug in `lib/data/looks.ts` for bag/cart. */
  lookSlug: string;
  name: string;
  subtitle: string;
  description: string;
  silhouette: "lehenga" | "saree" | "bridal-ensemble";
  fabric: string;
  embroidery: string;
  priceNpr: number;
  availableSizes: string[];
  availableColours: BridalColourVariant[];
  compatibleAccessories: BridalAccessoryKey[];
  /** Editorial fallback image shown when WebGL or 3D GLBs are unavailable. */
  fallbackImage: string;
  fallbackAlt: string;
  /** Set to `true` only when all three GLB files exist on disk under `public/3d/`. */
  assetsAvailable: boolean;
  pieces: Record<GarmentPieceKey, GarmentPieceAsset>;
}

export interface AvatarAssetSpec {
  /** Set to `true` once `public/3d/avatar/bridal-model.glb` exists on disk. */
  assetsAvailable: boolean;
  modelUrl: string;
  /** Optional mobile-optimized LOD1 character GLB. */
  lodModelUrl?: string;
  /** Optional separate hair cards / groom GLB attached to the `head` bone. */
  hairUrl: string | null;
  /** Optional standalone animation GLB files if not embedded in `bridal-model.glb`. */
  animationUrls: Partial<Record<AvatarAnimationState, string>>;
  /** Clip names expected inside `bridal-model.glb` or the standalone animation GLBs. */
  clipNames: Record<AvatarAnimationState, string>;
  /**
   * Candidate bone names checked in order for each anatomical role.
   * Supports Blender `MM_*`, Character Creator 5 `CC_Base_*`, and Mixamo rigs.
   */
  boneCandidates: Record<AvatarBoneRole, string[]>;
  /** Baseline authored character height in metres (1 Three.js unit = 1 m). */
  baselineHeightMeters: number;
}

export const AVATAR_ASSET_CONFIG: AvatarAssetSpec = {
  assetsAvailable: false,
  modelUrl: "/3d/avatar/bridal-model.glb",
  // Populate `lodModelUrl` once `/3d/avatar/bridal-model-lod1.glb` is exported.
  lodModelUrl: undefined,
  hairUrl: "/3d/avatar/hair.glb",
  animationUrls: {
    idle: "/3d/avatar/animations/idle.glb",
    changing_out: "/3d/avatar/animations/change-out.glb",
    changing_in: "/3d/avatar/animations/change-in.glb",
    settling: "/3d/avatar/animations/settle.glb",
    turn: "/3d/avatar/animations/turn.glb",
  },
  clipNames: {
    idle: "Idle_Breath",
    changing_out: "Change_Out",
    changing_in: "Change_In",
    settling: "Settle",
    turn: "Turntable_Look",
  },
  boneCandidates: {
    root: ["MM_CharacterRoot", "CC_Base_BoneRoot", "Armature", "Root"],
    hips: ["MM_Hips", "CC_Base_Hip", "mixamorigHips", "Hips"],
    spine: ["MM_Spine", "CC_Base_Waist", "mixamorigSpine", "Spine"],
    chest: ["MM_Chest", "CC_Base_Spine02", "mixamorigSpine2", "Chest", "Spine2"],
    neck: ["MM_Neck", "CC_Base_NeckTwist01", "mixamorigNeck", "Neck"],
    head: ["MM_Head", "CC_Base_Head", "mixamorigHead", "Head"],
    leftShoulder: [
      "MM_LeftShoulder",
      "CC_Base_L_Clavicle",
      "mixamorigLeftShoulder",
      "LeftShoulder",
    ],
    rightShoulder: [
      "MM_RightShoulder",
      "CC_Base_R_Clavicle",
      "mixamorigRightShoulder",
      "RightShoulder",
    ],
    leftHand: ["MM_LeftHand", "CC_Base_L_Hand", "mixamorigLeftHand", "LeftHand"],
    rightHand: [
      "MM_RightHand",
      "CC_Base_R_Hand",
      "mixamorigRightHand",
      "RightHand",
    ],
    leftFoot: ["MM_LeftFoot", "CC_Base_L_Foot", "mixamorigLeftFoot", "LeftFoot"],
    rightFoot: [
      "MM_RightFoot",
      "CC_Base_R_Foot",
      "mixamorigRightFoot",
      "RightFoot",
    ],
  },
  baselineHeightMeters: 1.65,
};

export interface AccessoryAssetSpec {
  key: BridalAccessoryKey;
  label: string;
  url: string;
  attachmentBone: AvatarBoneRole;
  assetsAvailable: boolean;
}

export const ACCESSORY_ASSET_CONFIG: Record<
  BridalAccessoryKey,
  AccessoryAssetSpec
> = {
  necklace: {
    key: "necklace",
    label: "Kundan Choker & Rani Haar",
    url: "/3d/accessories/necklace.glb",
    attachmentBone: "chest",
    assetsAvailable: false,
  },
  earrings: {
    key: "earrings",
    label: "Polki Jhumka Earrings",
    url: "/3d/accessories/earrings.glb",
    attachmentBone: "head",
    assetsAvailable: false,
  },
  bangles: {
    key: "bangles",
    label: "Bridal Chooda & Kadas",
    url: "/3d/accessories/bangles.glb",
    attachmentBone: "leftHand",
    assetsAvailable: false,
  },
  maangTikka: {
    key: "maangTikka",
    label: "Heirloom Maang Tikka",
    url: "/3d/accessories/maang-tikka.glb",
    attachmentBone: "head",
    assetsAvailable: false,
  },
  waistBelt: {
    key: "waistBelt",
    label: "Kamarbandh Waist Belt",
    url: "/3d/accessories/waist-belt.glb",
    attachmentBone: "hips",
    assetsAvailable: false,
  },
  veil: {
    key: "veil",
    label: "Embroidered Bridal Veil",
    url: "/3d/accessories/veil.glb",
    attachmentBone: "head",
    assetsAvailable: false,
  },
  shoes: {
    key: "shoes",
    label: "Zardozi Bridal Juttis",
    url: "/3d/accessories/bridal-shoes.glb",
    attachmentBone: "leftFoot",
    assetsAvailable: false,
  },
};

export const BRIDAL_COLLECTIONS: BridalDressCollection[] = [
  {
    id: "royal-red",
    productId: "MM-02",
    lookSlug: "royal-wine-velvet-lehenga",
    name: "Royal Red Velvet Lehenga",
    subtitle: "24-Kali Crimson Silk Velvet & Heritage Zardozi",
    description:
      "Deep royal crimson-wine micro silk velvet tailored with twenty-four hand-embroidered kalis, structured zardozi choli, and sheer scalloped bridal dupatta.",
    silhouette: "lehenga",
    fabric: "Micro Silk Velvet & Handloom Net",
    embroidery: "Heritage Zardozi, Architectural Jaal & Gota Borders",
    priceNpr: 185000,
    availableSizes: ["XS", "S", "M", "L", "XL", "Custom"],
    availableColours: [
      {
        id: "royal-red",
        name: "Royal Red",
        hex: "#641C32",
        textureDir: "/3d/dresses/royal-red/textures",
      },
      {
        id: "deep-wine",
        name: "Deep Wine",
        hex: "#3D1020",
        textureDir: "/3d/dresses/royal-red/textures",
      },
    ],
    compatibleAccessories: [
      "necklace",
      "earrings",
      "bangles",
      "maangTikka",
      "waistBelt",
      "veil",
      "shoes",
    ],
    fallbackImage: "/assets/images/looks/look-03.jpg",
    fallbackAlt:
      "Full-length bridal look in a deep wine velvet lehenga with intricate gold zardozi borders",
    assetsAvailable: false,
    pieces: {
      blouse: {
        url: "/3d/dresses/royal-red/blouse.glb",
        attachmentBone: "chest",
        textures: {
          baseColor: "/3d/dresses/royal-red/textures/blouse-basecolor.webp",
          normal: "/3d/dresses/royal-red/textures/blouse-normal.webp",
          roughness: "/3d/dresses/royal-red/textures/blouse-roughness.webp",
          metallic: "/3d/dresses/royal-red/textures/blouse-metallic.webp",
        },
        clothClips: {
          idle: "Blouse_Idle",
          changeIn: "Blouse_ChangeIn",
          settle: "Blouse_Settle",
        },
        tintableMaterials: ["MM_Fabric_Velvet"],
        embroideryMaterials: ["MM_Embroidery_Zardozi", "MM_Trim_Gold"],
      },
      skirt: {
        url: "/3d/dresses/royal-red/skirt.glb",
        attachmentBone: "hips",
        textures: {
          baseColor: "/3d/dresses/royal-red/textures/skirt-basecolor.webp",
          normal: "/3d/dresses/royal-red/textures/skirt-normal.webp",
          roughness: "/3d/dresses/royal-red/textures/skirt-roughness.webp",
          metallic: "/3d/dresses/royal-red/textures/skirt-metallic.webp",
        },
        clothClips: {
          idle: "Skirt_Idle",
          changeIn: "Skirt_ChangeIn",
          settle: "Skirt_Settle",
        },
        tintableMaterials: ["MM_Fabric_Velvet"],
        embroideryMaterials: ["MM_Embroidery_Zardozi", "MM_Trim_Gold"],
      },
      dupatta: {
        url: "/3d/dresses/royal-red/dupatta.glb",
        attachmentBone: "chest",
        textures: {
          baseColor: "/3d/dresses/royal-red/textures/dupatta-basecolor.webp",
          normal: "/3d/dresses/royal-red/textures/dupatta-normal.webp",
          roughness: "/3d/dresses/royal-red/textures/dupatta-roughness.webp",
          metallic: "/3d/dresses/royal-red/textures/dupatta-metallic.webp",
        },
        clothClips: {
          idle: "Dupatta_Idle",
          changeIn: "Dupatta_ChangeIn",
          settle: "Dupatta_Settle",
        },
        tintableMaterials: ["MM_Fabric_Net"],
        embroideryMaterials: ["MM_Embroidery_Zardozi", "MM_Trim_Gold"],
      },
    },
  },
  {
    id: "golden-heritage",
    productId: "MM-06",
    lookSlug: "crimson-gold-tissue-drape",
    name: "Golden Heritage Brocade Lehenga",
    subtitle: "Antique Gold Tissue Brocade & Dabka Craft",
    description:
      "Sculpted heirloom antique-gold brocade lehenga paired with a fitted zardozi blouse and sheer champagne-gold tissue dupatta.",
    silhouette: "lehenga",
    fabric: "Handwoven Silk Brocade & Tissue Organza",
    embroidery: "Dabka, Pearl Lattice & Antique Zari Edging",
    priceNpr: 210000,
    availableSizes: ["XS", "S", "M", "L", "XL", "Custom"],
    availableColours: [
      {
        id: "antique-gold",
        name: "Antique Gold",
        hex: "#C6A56B",
        textureDir: "/3d/dresses/golden-heritage/textures",
      },
      {
        id: "champagne-gold",
        name: "Champagne Gold",
        hex: "#E4D2A8",
        textureDir: "/3d/dresses/golden-heritage/textures",
      },
    ],
    compatibleAccessories: [
      "necklace",
      "earrings",
      "bangles",
      "maangTikka",
      "waistBelt",
      "veil",
      "shoes",
    ],
    fallbackImage: "/assets/images/collections/designer-sarees.jpg",
    fallbackAlt:
      "Golden Heritage antique-gold bridal brocade ensemble with fine dabka embroidery",
    assetsAvailable: false,
    pieces: {
      blouse: {
        url: "/3d/dresses/golden-heritage/blouse.glb",
        attachmentBone: "chest",
        textures: {
          baseColor:
            "/3d/dresses/golden-heritage/textures/blouse-basecolor.webp",
          normal: "/3d/dresses/golden-heritage/textures/blouse-normal.webp",
          roughness:
            "/3d/dresses/golden-heritage/textures/blouse-roughness.webp",
          metallic:
            "/3d/dresses/golden-heritage/textures/blouse-metallic.webp",
        },
        clothClips: {
          idle: "Blouse_Idle",
          changeIn: "Blouse_ChangeIn",
          settle: "Blouse_Settle",
        },
        tintableMaterials: ["MM_Fabric_Brocade"],
        embroideryMaterials: ["MM_Embroidery_Dabka", "MM_Trim_Gold"],
      },
      skirt: {
        url: "/3d/dresses/golden-heritage/skirt.glb",
        attachmentBone: "hips",
        textures: {
          baseColor:
            "/3d/dresses/golden-heritage/textures/skirt-basecolor.webp",
          normal: "/3d/dresses/golden-heritage/textures/skirt-normal.webp",
          roughness:
            "/3d/dresses/golden-heritage/textures/skirt-roughness.webp",
          metallic: "/3d/dresses/golden-heritage/textures/skirt-metallic.webp",
        },
        clothClips: {
          idle: "Skirt_Idle",
          changeIn: "Skirt_ChangeIn",
          settle: "Skirt_Settle",
        },
        tintableMaterials: ["MM_Fabric_Brocade"],
        embroideryMaterials: ["MM_Embroidery_Dabka", "MM_Trim_Gold"],
      },
      dupatta: {
        url: "/3d/dresses/golden-heritage/dupatta.glb",
        attachmentBone: "chest",
        textures: {
          baseColor:
            "/3d/dresses/golden-heritage/textures/dupatta-basecolor.webp",
          normal: "/3d/dresses/golden-heritage/textures/dupatta-normal.webp",
          roughness:
            "/3d/dresses/golden-heritage/textures/dupatta-roughness.webp",
          metallic:
            "/3d/dresses/golden-heritage/textures/dupatta-metallic.webp",
        },
        clothClips: {
          idle: "Dupatta_Idle",
          changeIn: "Dupatta_ChangeIn",
          settle: "Dupatta_Settle",
        },
        tintableMaterials: ["MM_Fabric_Tissue"],
        embroideryMaterials: ["MM_Embroidery_Dabka", "MM_Trim_Gold"],
      },
    },
  },
  {
    id: "champagne-organza",
    productId: "MM-01",
    lookSlug: "champagne-organza-zari-saree",
    name: "Champagne Organza Zari Saree",
    subtitle: "Pure Silk Organza Saree & Tailored Raw-Silk Blouse",
    description:
      "Luminous champagne silk organza bordered with fine tonal resham embroidery and antique zari edging, paired with a tailored raw-silk blouse and draped pallu.",
    silhouette: "saree",
    fabric: "Pure Silk Organza & Satin Tissue",
    embroidery: "Resham Floral Scallop & Antique Zari Edging",
    priceNpr: 162000,
    availableSizes: ["XS", "S", "M", "L", "XL", "Custom"],
    availableColours: [
      {
        id: "champagne-gold",
        name: "Champagne Gold",
        hex: "#E4D2A8",
        textureDir: "/3d/dresses/champagne-organza/textures",
      },
      {
        id: "warm-ivory",
        name: "Warm Ivory",
        hex: "#F8F4ED",
        textureDir: "/3d/dresses/champagne-organza/textures",
      },
    ],
    compatibleAccessories: [
      "necklace",
      "earrings",
      "bangles",
      "maangTikka",
      "shoes",
    ],
    fallbackImage: "/assets/images/looks/look-01.jpg",
    fallbackAlt:
      "Bride seated outdoors wearing a champagne gold embroidered saree with deep crimson rose bouquet",
    assetsAvailable: false,
    pieces: {
      blouse: {
        url: "/3d/dresses/champagne-organza/blouse.glb",
        attachmentBone: "chest",
        textures: {
          baseColor:
            "/3d/dresses/champagne-organza/textures/blouse-basecolor.webp",
          normal: "/3d/dresses/champagne-organza/textures/blouse-normal.webp",
          roughness:
            "/3d/dresses/champagne-organza/textures/blouse-roughness.webp",
        },
        clothClips: {
          idle: "Blouse_Idle",
          changeIn: "Blouse_ChangeIn",
          settle: "Blouse_Settle",
        },
        tintableMaterials: ["MM_Fabric_Silk"],
        embroideryMaterials: ["MM_Embroidery_Zari", "MM_Trim_Gold"],
      },
      skirt: {
        url: "/3d/dresses/champagne-organza/skirt.glb",
        attachmentBone: "hips",
        textures: {
          baseColor:
            "/3d/dresses/champagne-organza/textures/saree-basecolor.webp",
          normal: "/3d/dresses/champagne-organza/textures/saree-normal.webp",
          roughness:
            "/3d/dresses/champagne-organza/textures/saree-roughness.webp",
        },
        clothClips: {
          idle: "Saree_Idle",
          changeIn: "Saree_ChangeIn",
          settle: "Saree_Settle",
        },
        tintableMaterials: ["MM_Fabric_Organza"],
        embroideryMaterials: ["MM_Embroidery_Zari", "MM_Trim_Gold"],
      },
      dupatta: {
        url: "/3d/dresses/champagne-organza/dupatta.glb",
        attachmentBone: "chest",
        textures: {
          baseColor:
            "/3d/dresses/champagne-organza/textures/pallu-basecolor.webp",
          normal: "/3d/dresses/champagne-organza/textures/pallu-normal.webp",
          roughness:
            "/3d/dresses/champagne-organza/textures/pallu-roughness.webp",
        },
        clothClips: {
          idle: "Pallu_Idle",
          changeIn: "Pallu_ChangeIn",
          settle: "Pallu_Settle",
        },
        tintableMaterials: ["MM_Fabric_Organza"],
        embroideryMaterials: ["MM_Embroidery_Zari", "MM_Trim_Gold"],
      },
    },
  },
  {
    id: "ivory-temple-bridal",
    productId: "MM-04",
    lookSlug: "ivory-rose-temple-silk-saree",
    name: "Ivory & Rose Temple Bridal Ensemble",
    subtitle: "Kanchipuram Pure Silk & Pearl-Beaded Choli",
    description:
      "Warm ivory pure silk framed by a traditional rose-magenta temple border and paired with a hand-beaded pearl blouse and ceremonial veil drape.",
    silhouette: "bridal-ensemble",
    fabric: "Kanchipuram-Style Pure Silk",
    embroidery: "Pearl-Beaded Sleeve Detailing & Contrast Temple Border",
    priceNpr: 145000,
    availableSizes: ["XS", "S", "M", "L", "XL", "Custom"],
    availableColours: [
      {
        id: "warm-ivory",
        name: "Warm Ivory & Rose",
        hex: "#F8F4ED",
        textureDir: "/3d/dresses/ivory-temple-bridal/textures",
      },
      {
        id: "blush-rose",
        name: "Muted Blush Rose",
        hex: "#B98287",
        textureDir: "/3d/dresses/ivory-temple-bridal/textures",
      },
    ],
    compatibleAccessories: [
      "necklace",
      "earrings",
      "bangles",
      "maangTikka",
      "waistBelt",
      "veil",
      "shoes",
    ],
    fallbackImage: "/assets/images/looks/look-02.jpg",
    fallbackAlt:
      "Portrait of a bride in a warm ivory silk ensemble with rose-pink temple border and pearl-beaded blouse",
    assetsAvailable: false,
    pieces: {
      blouse: {
        url: "/3d/dresses/ivory-temple-bridal/blouse.glb",
        attachmentBone: "chest",
        clothClips: {
          idle: "Blouse_Idle",
          changeIn: "Blouse_ChangeIn",
          settle: "Blouse_Settle",
        },
        tintableMaterials: ["MM_Fabric_Silk"],
        embroideryMaterials: ["MM_Embroidery_Pearl", "MM_Trim_Gold"],
      },
      skirt: {
        url: "/3d/dresses/ivory-temple-bridal/skirt.glb",
        attachmentBone: "hips",
        clothClips: {
          idle: "Skirt_Idle",
          changeIn: "Skirt_ChangeIn",
          settle: "Skirt_Settle",
        },
        tintableMaterials: ["MM_Fabric_Silk"],
        embroideryMaterials: ["MM_Embroidery_Temple", "MM_Trim_Gold"],
      },
      dupatta: {
        url: "/3d/dresses/ivory-temple-bridal/dupatta.glb",
        attachmentBone: "chest",
        clothClips: {
          idle: "Dupatta_Idle",
          changeIn: "Dupatta_ChangeIn",
          settle: "Dupatta_Settle",
        },
        tintableMaterials: ["MM_Fabric_Silk"],
        embroideryMaterials: ["MM_Embroidery_Temple", "MM_Trim_Gold"],
      },
    },
  },
];

export const GARMENT_PIECE_LABELS: Record<
  BridalDressCollection["silhouette"],
  Record<GarmentPieceKey, string>
> = {
  lehenga: {
    blouse: "Lehenga Blouse",
    skirt: "Lehenga Skirt",
    dupatta: "Bridal Dupatta",
  },
  saree: {
    blouse: "Tailored Blouse",
    skirt: "Pleated Saree Drape",
    dupatta: "Saree Pallu",
  },
  "bridal-ensemble": {
    blouse: "Beaded Choli",
    skirt: "Ceremonial Skirt",
    dupatta: "Ceremonial Veil Drape",
  },
};

export function getBridalCollectionById(
  id: string
): BridalDressCollection | undefined {
  return BRIDAL_COLLECTIONS.find((item) => item.id === id);
}

export function getRequiredCollectionUrls(
  collection: BridalDressCollection
): string[] {
  return [
    collection.pieces.blouse.url,
    collection.pieces.skirt.url,
    collection.pieces.dupatta.url,
  ];
}
