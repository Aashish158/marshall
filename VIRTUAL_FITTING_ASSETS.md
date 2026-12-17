# Marshall Marsala — Realistic Virtual Fitting Room Asset Contract

The virtual wardrobe now has a production-ready asset pipeline, but the repository does **not** yet contain the realistic character, garment, or accessory models. The current on-screen model is an explicitly labelled **procedural preview**, not a finished photorealistic virtual try-on.

Do not describe the preview as GTA VI-quality or production realism. The asset path below is what delivers that target.

---

## 1. Required files

Place these files at the exact paths:

```text
public/assets/3d/character/mm-bridal-character.glb
public/assets/3d/outfits/royal-heritage.glb
public/assets/3d/outfits/regal-grace.glb
public/assets/3d/outfits/timeless-elegance.glb
public/assets/3d/outfits/midnight-bloom.glb
public/assets/3d/outfits/golden-dynasty.glb
public/assets/3d/outfits/blush-romance.glb
public/assets/3d/accessories/dupatta.glb
public/assets/3d/accessories/veil.glb
public/assets/3d/accessories/necklace.glb
public/assets/3d/accessories/earrings.glb
public/assets/3d/accessories/bangles.glb
public/assets/3d/accessories/maang-tikka.glb
public/assets/3d/accessories/waist-belt.glb
public/assets/3d/accessories/bridal-shoes.glb
```

## 2. Character requirements

- Realistic adult female human proportions, not a mannequin or stylised cartoon.
- Full anatomical structure: head, neck, shoulders, chest, waist, hips, arms, hands, legs, feet.
- Realistic facial topology and facial PBR textures.
- Skinned mesh with a named skeleton/humanoid rig.
- PBR textures: base colour, normal, roughness, metallic (where relevant), SSS/translucency for skin if supported by the target renderer.
- Realistic hair cards or groom with wind/secondary motion bones.
- Unit scale: **1 Three.js unit = 1 metre**. Character height ≈ 1.65 m.
- Origin at floor level, facing **+Z**, Y-up.
- Required node names: `MM_CharacterRoot`, `MM_Hips`, `MM_Chest`, `MM_Head`, `MM_LeftHand`, `MM_RightHand`, `MM_LeftFoot`, `MM_RightFoot`.

## 3. Animation clips

Embed these clips in the character GLB:

| Clip | Purpose |
| --- | --- |
| `Idle_Breath` | Looping relaxed breathing and subtle weight shift |
| `Change_Out` | Natural unwrap/relax motion before garment swap |
| `Change_In` | Natural posture shift while the new garment settles |
| `Settle` | Final fabric/posture settle |

The loader crossfades clips with `AnimationMixer`; it does not teleport the character.

## 4. Garment requirements

Each `outfits/*.glb` must:

- Be skinned to the **same skeleton and node names** as the character, or provide an equivalent bone hierarchy using the `MM_*` names above.
- Use the same origin/scale/orientation as the character.
- Include separate material slots for fabric, embroidery, lining, and metal trim.
- Include optional cloth proxies for skirt/layers (skirt bones or a baked/cloth-cache-friendly mesh).
- Author realistic folds, drape, and flare in the bind pose.
- Include embedded PBR texture maps for silk, velvet, net, satin, georgette, or embroidered fabric as appropriate.

Recommended polygon budgets (mobile-friendly):

| Asset | Target |
| --- | --- |
| Character | 60k–120k triangles |
| Lehenga/saree | 25k–60k triangles |
| Accessories | 1k–8k triangles each |
| Textures | 1k–2k KTX2/WebP, never raw 4k PNG unless deferred |

## 5. Cloth physics

The runtime does not include a full production cloth solver. For true cloth behaviour, supply one of:

1. **Skinned cloth bones** animated by the embedded `Settle` clip and secondary-motion curves; or
2. **A baked cloth cache** exported as animation clips; or
3. A verified Three.js cloth/OBB collision plugin integrated into `components/fitting/FittingStage.tsx`.

The procedural preview uses lightweight sinusoidal sway only. It is a visual approximation, not physical simulation.

## 6. Enable the asset path

After files are in place, edit `lib/data/fittingRoom.ts`:

```ts
export const VIRTUAL_FITTING_MANIFEST: VirtualFittingManifest = {
  enabled: true,
  character: {
    url: "/assets/3d/character/mm-bridal-character.glb",
    // ...
  },
  garments: [
    {
      collectionId: "royal-heritage",
      silhouette: "lehenga",
      url: "/assets/3d/outfits/royal-heritage.glb",
      fabricPreset: "velvet",
      accessoryUrls: { dupatta: "/assets/3d/accessories/dupatta.glb" },
      clips: { changeOut: "Change_Out", changeIn: "Change_In", settle: "Settle" },
    },
    // ...one entry per collection
  ],
};
```

The `FittingStage` automatically switches from the labelled preview to the asset-driven character when the manifest is enabled. If a GLB fails, an error boundary restores the fallback UI.

## 7. Honest status

- ✅ 360° drag/touch rotation with inertia, zoom limits, front/right/back/left presets, auto-rotate and reset: implemented.
- ✅ Measurement-driven body/garment proportions: implemented in the preview rig.
- ✅ Independent accessory toggles (dupatta, veil, necklace, earrings, bangles, maang tikka, waist belt, shoes): implemented.
- ✅ Outfit-change posture/settle animation without teleporting: implemented in both the preview and asset pipeline.
- ✅ `AnimationMixer` crossfade architecture using `Idle_Breath`, `Change_Out`, `Change_In`, and `Settle`: implemented.
- ✅ Cart/bag and Buy Now integration through the existing `AtelierContext`: implemented.
- ✅ Loading indicator, WebGL fallback and GLB error boundary: implemented.
- ❌ Photorealistic character: **blocked on character GLB**.
- ❌ Real garment models: **blocked on outfit GLBs**.
- ❌ Production cloth collision/simulation: **blocked on cloth-ready assets/solver**.
- ❌ GTA VI-inspired final fidelity: **not achievable from primitives**; it depends on the production character/garment assets above.
