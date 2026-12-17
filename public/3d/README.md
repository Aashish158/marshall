# Marshall Marsala — External 3D Asset Directory

Place production `.glb` and PBR texture files in the directory layout below before setting `assetsAvailable: true` in `data/bridal-collections.ts`:

```text
public/3d/
├── avatar/
│   ├── bridal-model.glb        # Character Creator 5 / Blender female human (60k–120k tris, Y-up, +Z forward, 1.65 m)
│   ├── bridal-model-lod1.glb   # Optional mobile LOD1 female human (30k–50k tris)
│   ├── hair.glb                # Optional separate hair-card groom parented to Head bone
│   └── animations/
│       ├── idle.glb            # Clip: Idle_Breath
│       ├── change-out.glb      # Clip: Change_Out
│       ├── change-in.glb       # Clip: Change_In
│       ├── settle.glb          # Clip: Settle
│       └── turn.glb            # Clip: Turntable_Look
├── dresses/
│   ├── royal-red/
│   │   ├── blouse.glb          # Skinned to avatar rig
│   │   ├── skirt.glb           # Skinned + optional baked cloth clip (Skirt_Idle / Skirt_Settle)
│   │   ├── dupatta.glb         # Skinned + optional baked cloth clip (Dupatta_Idle / Dupatta_Settle)
│   │   └── textures/           # 1K–2K WebP/KTX2 PBR maps (baseColor, normal, roughness, metallic)
│   ├── golden-heritage/
│   │   ├── blouse.glb
│   │   ├── skirt.glb
│   │   ├── dupatta.glb
│   │   └── textures/
│   ├── champagne-organza/      # Saree silhouette (blouse.glb, skirt.glb pleated drape, dupatta.glb pallu)
│   │   ├── blouse.glb
│   │   ├── skirt.glb
│   │   ├── dupatta.glb
│   │   └── textures/
│   └── ivory-temple-bridal/    # Ceremonial ensemble silhouette
│       ├── blouse.glb
│       ├── skirt.glb
│       ├── dupatta.glb
│       └── textures/
└── accessories/
    ├── necklace.glb
    ├── earrings.glb
    ├── bangles.glb
    ├── maang-tikka.glb
    ├── waist-belt.glb
    ├── veil.glb
    └── bridal-shoes.glb
```
