# Marshall Marsala — Local Media & Asset Replacement Guide

All brand and editorial assets are served locally from `public/assets/`.  
Before commercial launch, replace the temporary editorial photographs below with official Marshall Marsala product and campaign photography while keeping the exact file paths (or updating `lib/data/collections.ts`, `lib/data/looks.ts`, and `lib/data/social.ts`).

---

## 1. Official Brand Assets (Provided by Brand Owner)
| Local File | Purpose | Notes |
| --- | --- | --- |
| `public/assets/brand/marshall-logo.png` | Official logo (Preloader, Header, Footer) | Cropped transparently (`752×432`) from `marshall logo.png` without altering typography or emblem. |
| `public/assets/video/hero.mp4` | Hero background video (`1920×1080`, 24fps, 49.25s) | Fast-start silent H.264 stream encoded from `public/assets/video/marshal 4.mov`. |
| `public/assets/video/hero-poster.jpg` | Hero video poster/fallback (`1920×1080`) | Extracted frame at `00:05.5` of `public/assets/video/marshal 4.mov`. |
| `public/assets/model/1.png`, `2.png`, `3.png` | Original studio model poses (untouched) | `1600×900` / `2720×1530` RGB originals in cream tailoring. |
| `public/assets/model/processed/pose-01.png`, `02.png`, `03.png` | Bridal Wardrobe stage model cutouts (`600×900`) | Normalized 2:3 portrait transparent RGBA PNGs for seamless crossfade over `#F8F4ED`. |

---

## 2. Temporary Curated Bridal Editorial Photography (Unsplash License)
All photographs below are downloaded locally from Unsplash (`https://unsplash.com/license`) and verified for high resolution and orientation.

### Editorial Sections
- `public/assets/images/editorial/brand-intro.jpg` (`1400×2100`) — Section 2 Brand Intro & `/story` (`photo-1792611613621-8b7808122673`)
- `public/assets/images/editorial/campaign-wide.jpg` (`1400×933`) — Section 6 Full-Width Campaign (`photo-1742980122110-2f2c45af65fe`)

### Collection Categories (`lib/data/collections.ts`)
- `public/assets/images/collections/bridal-lehengas.jpg` (`1400×2098`) — `photo-1600685890506-593fdf55949b`
- `public/assets/images/collections/designer-sarees.jpg` (`1400×2100`) — `photo-1783495696069-be38f7fafbb6`
- `public/assets/images/collections/bridal-ensembles.jpg` (`1400×1750`) — `photo-1787831082735-4e1beaa13f23`
- `public/assets/images/collections/occasion-wear.jpg` (`1400×1897`) — `photo-1768999795309-fe418820a5fb`

### Bridal Looks Archive (`lib/data/looks.ts`)
- `public/assets/images/looks/look-01.jpg` (`1400×2100`) — `photo-1792510200738-e8df3d232b1e`
- `public/assets/images/looks/look-02.jpg` (`1400×2100`) — `photo-1796300592773-3ae1aa08d145`
- `public/assets/images/looks/look-03.jpg` (`1400×2099`) — `photo-1795846029949-87ff78c82b6f`
- `public/assets/images/looks/look-04.jpg` (`1400×2100`) — `photo-1792508868537-69fa23458c35`
- `public/assets/images/looks/look-05.jpg` (`1400×2100`) — `photo-1769500804089-b91e952710a4`
- `public/assets/images/looks/look-06.jpg` (`1920×2880`) — `photo-1738301823932-dd2d39874116`
- `public/assets/images/looks/look-07.jpg` (`1400×1867`) — `photo-1742891603141-95b87334ce00`
- `public/assets/images/looks/look-08.jpg` (`1400×2704`) — `photo-1617627143750-d86bc21e42bb`

### Craftsmanship Macro Details (`components/sections/CraftsmanshipSection.tsx`)
- `public/assets/images/craftsmanship/craft-main.jpg` (`1080×1620`) — `photo-1762162089047-97e09435984d`
- `public/assets/images/craftsmanship/craft-detail.jpg` (`1400×1102`) — `photo-1702300524193-887d929cefa4`

### Instagram / Social Gallery (`lib/data/social.ts`)
- `public/assets/images/social/ig-01.jpg` (`1080×1439`) — `photo-1748798856811-6a9a2941f685`
- `public/assets/images/social/ig-02.jpg` (`1080×1620`) — `photo-1781077126479-437220427c93`
- `public/assets/images/social/ig-03.jpg` (`1080×1620`) — `photo-1766763845743-3b0d918c586e`
- `public/assets/images/social/ig-04.jpg` (`1080×1620`) — `photo-1783495696062-48c44e2eea95`
- `public/assets/images/social/ig-05.jpg` (`1080×720`) — `photo-1767716507414-7454190a16cb`
- `public/assets/images/social/ig-06.jpg` (`1080×1620`) — `photo-1743090834072-4f70339bc917`

---

## 3. Backend Enquiry Integration Note
Form submissions on `/contact` are currently persisted locally via `lib/enquiries.ts` and `lib/context/AtelierContext.tsx`. To route appointments to email or a CRM, add a Next.js Route Handler at `app/api/enquiries/route.ts` and call `fetch("/api/enquiries", { method: "POST", ... })` inside `components/contact/ContactClient.tsx`.
