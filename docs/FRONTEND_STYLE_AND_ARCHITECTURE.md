# Frontend Style, Motion & Architecture Blueprint — ANIQ Studio Visitor Website

**Document Version:** 1.0  
**Date:** December 19, 2026  
**Governing Skills Applied:** `ui-ux-pro-max` · `unslop` · `better-colors` · `better-typography` · `gsap-core` · `gsap-scrolltrigger` · `motion-primitives` · `motion-accessibility` · `scalable-architecture-and-data-modeling` · `demo-design`

> **Override Note:** The `ui-ux-pro-max` database initially suggested a pink/purple spa palette (`#EC4899` / `#8B5CF6`). Per `unslop` and our real-brand audit of `raw assets/`, **we reject that palette completely** and ground 100% of tokens in Aniq Kothapet’s actual physical interior: **warm gallery ivory walls, deep emerald-teal leather styling chairs, brushed brass arch mirrors, matte charcoal signage, mint-sage waiting lounge, and dark granite floors**.

---

## 1. Unslop Creative Direction (The 5 Lines)

- **Product:** A multi-branch unisex salon, private women’s parlour, spa, and tattoo studio website built to showcase Aniq’s real craft and convert visitors directly into multi-person time-slot bookings.
- **Character:** *Editorial, grounded, tactile, quietly assured.* *(No buzzwords like “sleek” or “modern” — feels like stepping onto polished granite beneath warm halo lights.)*
- **World:** Gallery-white studio walls, emerald-teal leather styling chairs, brushed brass arch mirror frames, espresso-dark granite, and matte charcoal ink signage.
- **Moments:** (1) The **framed brass-arch hero** showcasing the real 6-chair floor with its subtle shear-line arrival, and (2) the **interactive Booking Pass & Virtual Studio** rendered as crisp physical salon artifacts rather than generic SaaS forms.
- **Signature:** **The Mirror Arch & Brass Shear Line** — rounded-top arch framing (`border-radius: 999px 999px 12px 12px`) echoing Aniq’s real gold arched mirrors, paired with crisp `1px` brushed-brass hairline rules and a minimalist metallic scissor emblem.

---

## 2. Exact 60 / 30 / 10 Color System & Blends

All foreground/background pairs were **mathematically measured** for WCAG contrast (no guessed numbers). Zero hue gradients, zero purple/neon glows, zero gradient text.

### 2.1 Color Proportion Strategy
- **60% Primary — Gallery Warm Alabaster & Stone Neutrals** *(quiet chrome, readability, open space)*
- **30% Secondary — Deep Emerald Petrol Teal & Matte Espresso Charcoal** *(brand identity derived directly from the 6 styling chairs, waiting lounge, granite floor & tattoo wall)*
- **10% Accent — Brushed Salon Brass / Burnished Gold** *(mirror frames, pillars, scissor emblem, active highlights, key numerals)*

### 2.2 Semantic Token Table & Measured Contrast

| Tier / Share | Token | Hex | Role | Measured Contrast Pair |
| :--- | :--- | :--- | :--- | :--- |
| **60% Primary** | `--bg-canvas` | `#FAF8F4` | Default page canvas (gallery warm ivory) | Ink `#151F1D` → **`15.89:1`** (AAA) |
| **60% Primary** | `--bg-surface` | `#FFFFFF` | Cards, booking sheet, pass card, inputs | Ink `#151F1D` → **`16.5+ :1`** (AAA) |
| **60% Primary** | `--bg-band-alt` | `#F2EFE9` | Alternating warm limestone/travertine sections | Burnished gold `#825E1E` → **`5.13:1`** (AA) |
| **60% Primary** | `--border-hairline` | `rgba(21,31,29,0.09)` | Quiet architectural dividers (`1px`) | Structural only |
| **60% Primary** | `--ink-primary` | `#151F1D` | Headlines & body ink (charcoal-forest) | On `#FAF8F4` → **`15.89:1`** (AAA) |
| **60% Primary** | `--ink-secondary` | `#485451` | Supporting copy & descriptions | On `#FAF8F4` → **`7.44:1`** (AAA) |
| **60% Primary** | `--ink-muted` | `#66706D` | Captions, meta, timestamps | On `#FAF8F4` → **`4.82:1`** (AA) |
| **30% Secondary** | `--brand-emerald` | `#0F4C45` | Primary action fill, active branch/person pill, trust bar | White `#FFFFFF` → **`9.81:1`** (AAA) |
| **30% Secondary** | `--brand-emerald-deep` | `#0A3530` | Hover fill, Membership/Lucky Draw showcase band | Ivory `#FAF8F4` → **`12.65:1`** (AAA) |
| **30% Secondary** | `--brand-sage-wash` | `#DCEAE5` | Waiting-sofa nod: quiet status/tag surface, selected row | Emerald `#0F4C45` → **`7.92:1`** (AAA) |
| **30% Secondary** | `--brand-charcoal` | `#181A1A` | Tattoo & Virtual Studio dark band, Footer | White `#FFFFFF` → **`17.48:1`** (AAA) / Muted `#CFCBC3` → **`10.81:1`** |
| **10% Accent** | `--accent-brass` | `#B88B3B` | Borders, arch outlines, decorative 3D metallic icons | Decorative / icon stroke |
| **10% Accent** | `--accent-brass-ink` | `#825E1E` | Gold **text** on light ivory/travertine surfaces | On `#FAF8F4` → **`5.55:1`** (AA) |
| **10% Accent** | `--accent-champagne` | `#DFC07D` | Gold text & CTA accent on **dark** emerald/charcoal bands | On `#0A3530` → **`7.65:1`** / On `#181A1A` → **`9.97:1`** / Charcoal ink `#181A1A` on `#DFC07D` → **`9.97:1`** |
| **Semantic** | `--status-festive` | `#9E2F2B` | Christmas offer strip (active till Dec 31, 2026) | Ivory `#FAF8F4` → **`6.84:1`** (AA) |
| **Semantic** | `--status-peak` | `#A36319` | High-demand slot indicator (paired with icon + text) | Label + icon badge |
| **Semantic** | `--status-error` | `#B42318` | Inline form validation errors | High-contrast label |

### 2.3 Disciplined Transitions & Band Blends (Zero Slop)
- **No multi-hue gradients, no radial blobs, no glowing shadows.**
- **Tonal Shifts Only (`in oklab`):**
  - Hero image scrim: `linear-gradient(180deg, rgba(10,53,48,0.34) 0%, rgba(16,24,22,0.82) 100%)`
  - Subtle dark panel sheen: `linear-gradient(160deg, #1E2121 0%, #151717 100%)`
  - Single-hue brass bevel on 3D icons only: `#DFC07D → #B88B3B → #7A581B`
- **Full-Page Vertical Color Rhythm (scroll experience):**
  1. `Christmas Strip` → `#9E2F2B` *(festive crimson, compact 36px height; auto-unmounts when inactive)*
  2. `Hero` → `#FAF8F4` gallery ivory + framed deep-emerald photographic window
  3. `Trust & Capacity Bar` → `#0F4C45` deep emerald *(crisp white + champagne numerals)*
  4. `4 Service Worlds` → `#FAF8F4` gallery ivory
  5. `Use-Case Discovery` → `#F2EFE9` warm travertine
  6. `Combos & Packages Preview` → `#FAF8F4` gallery ivory
  7. `Studio Craft, Brands & Inside Aniq` → `#F2EFE9` warm travertine
  8. `Virtual Studio Teaser` → `#181A1A` matte charcoal *(dramatic spotlight band)*
  9. `Passes, Loyalty & Monthly Lucky Draw` → `#0A3530` deep canopy emerald *(champagne trim)*
  10. `Branches Scroll Showcase` → `#FAF8F4` gallery ivory
  11. `Peak-Day Smart Perk & 3-Step Flow` → `#F2EFE9` warm travertine
  12. `Reviews, Reels & Checkered-Wall Moments` → `#FAF8F4` gallery ivory
  13. `Location Map & AEO FAQ` → `#F2EFE9` warm travertine
  14. `Footer` → `#181A1A` matte charcoal
- Seams between contrasting bands use clean `1px` brass hairlines or subtle clipped **architectural arch top corners** echoing Aniq’s mirrors — zero wavy SVG blobs.

---

## 3. Typography System

Grounded in `ui-ux-pro-max` (*Playfair Display + Inter*) + `better-typography` + `unslop`:

- **Display / Editorial Serif:** `Playfair Display` (weights `400, 500, 600` — **no** 700–900 shouting, **no** italic emphasis).
- **UI & Body Sans:** `Inter` (weights `400, 500, 600` — antialiased at `:root`).
- **Numeric / Pass Mono:** `JetBrains Mono` (weights `400, 500` — used strictly for Pass IDs, slot times, timer tags, and metadata).

| Role | Family | Size (`clamp`) | Line Height | Tracking | Weight |
| :--- | :--- | :--- | :---: | :---: | :---: |
| Hero Display (`H1`) | Playfair Display | `clamp(2.5rem, 5.2vw, 4.75rem)` | `1.08` | `-0.02em` | `500` |
| Section Heading (`H2`) | Playfair Display | `clamp(1.875rem, 3.2vw, 3rem)` | `1.18` | `-0.015em` | `500` |
| Card / Sub Heading (`H3`) | Playfair Display | `clamp(1.25rem, 1.8vw, 1.625rem)` | `1.25` | `-0.01em` | `500` |
| Lead / Intro | Inter | `1.0625rem` (`17px`) | `1.55` | `0` | `400` |
| Body Copy | Inter | `1rem` (`16px`, max `65ch`) | `1.6` | `0` | `400` |
| UI Label / Buttons / Nav | Inter | `0.875rem` (`14px`) | `1.2` | `0` | `500` |
| Captions / Meta | Inter | `0.8125rem` (`13px`) | `1.4` | `0` | `400` |
| Prices / Slots / Pass IDs | Inter / JetBrains Mono | `0.875rem–1.75rem` | `1.1` | `0` | `500` + `tabular-nums` |
| Form Inputs (Mobile Safe) | Inter | `1rem` (`16px` min — prevents iOS zoom) | `1.4` | `0` | `400` |

**Rules:** Sentence case everywhere (no `ALL CAPS` wide-tracked labels), `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs, typographic curly quotes & en dashes (`₹30,000–₹50,000`), and `tabular-nums` on every price, counter, and slot chip.

---

## 4. Custom 3D Metallic Icon System & Virtual Studio Choice

### 4.1 3D Metallic Icons (Lightweight, Crisp, Zero Lag)
Instead of flat generic icons for hero moments or bloated heavy Three.js models, we craft **6 bespoke layered isometric metallic SVG icons** rendered in Aniq’s brushed-brass + deep-emerald finishes with specular highlights, soft drop shadows, and CSS/GSAP 3D cursor tilt (`perspective(800px) rotateX/Y`):
1. **Brushed Brass Scissors** *(Hero signature & Men’s Grooming — shears subtly open/close on load & scroll!)*
2. **Straight Razor / Comb** *(Shaving & Styling)*
3. **Arched Mirror & Lotus** *(Women’s Salon & Private Parlour)*
4. **Basalt Stone & Water Drop** *(Spa, Hair Wash & Recovery)*
5. **Rotary Tattoo Coil / Needle** *(Tattoo & Piercing Studio)*
6. **Gilded Pass / Crown Key** *(3/6-Month Membership & Monthly Lucky Draw)*

Standard UI chrome (arrows, search, close, checkmarks, map pin, phone, calendar) strictly uses **`lucide-react`** at a unified `18px` / `1.5` stroke inheriting text color.

### 4.2 Virtual Studio: Custom Layered SVG Portraits vs Unicode Emojis
**Winner: Custom Layered SVG Portrait Silhouettes** *(NOT Unicode emojis!)*
- Unicode emojis (`👨`, `💇`) render differently across Windows, Android, and iOS and look cheap against Playfair Display + brushed gold.
- Clean bespoke **SVG studio busts** (architectural charcoal/ivory linework + smooth layered hair geometry + beard overlay + live hair-color gradient tint matching Aniq’s real brand dyes: Natural Black, Espresso, Burgundy, Matrix Warm Brown, L'Oréal Inoa, Caramel Highlights) look intentional, upscale, and convincingly sell the future **AI Photo Try-On** upgrade!

---

## 5. Website Entry & Hero Choreography

**Goal:** Fast, unforgettable, zero annoying spinner preloader (`~0.9s` crisp arrival; skipped instantaneously under `prefers-reduced-motion`).

| Beat | Timing | Motion Engine | Visual Action |
| :---: | :---: | :--- | :--- |
| **0** | `0.00s` | CSS Initial | Warm gallery ivory canvas `#FAF8F4` paints immediately with zero flash/blank white. |
| **1** | `0.05–0.45s` | `GSAP` Timeline | A crisp `1px` brushed-brass hairline shear line sweeps horizontally from center as the **rounded arch photo window** (`saloon space.webp`) opens via `clip-path` inset, settling `scale: 1.06 → 1.0`. |
| **2** | `0.25–0.70s` | `Motion Primitives` `TextEffect` | `H1` (“Look good, feel perfect”) rises line-by-line (`y: 18 → 0`, `opacity: 0 → 1`, subtle blur clear). |
| **3** | `0.45–0.85s` | `GSAP` Timeline | Quiet subtitle, selected-branch live status pill (`Open now · Kothapet · Till 10:00 PM`), **Reserve Slot** primary CTA, and **Explore Use Cases** secondary CTA stagger in cleanly. |
| **4** | `0.65–1.00s` | `GSAP` SVG Origin | Corner signature **3D brass scissors emblem** settles with a gentle `14° → 0°` blade shear snap. |

**Hero Composition (Desktop `1280px+`):** Asymmetric **55 / 45 Split** — Left: calm ivory space with headline, concise branch-aware subhead (`Kothapet · Vanasthalipuram · Nalgonda`), 1 primary emerald button (`Reserve slot`), 1 quiet outlined button (`Browse menu`), and a single quiet line (`5% off online · Pay at salon`). Right: **Tall brass-framed Arch Photo Window** (`saloon space.webp`) flanked by a subtle floating **3D Pass Preview Pill** (*“Next open slot: Today, 6:30 PM”* — interactive link!).  
**Hero Composition (Mobile `360–768px`):** Stacks cleanly — live branch status pill → headline → CTAs → crisp arch-cropped salon photo right above the fold edge so visitors immediately see the real studio.

---

## 6. Animation & Scroll Choreography Map

| Responsibility | Library | Exact Patterns & Performance Rules |
| :--- | :--- | :--- |
| **Entry Timeline & Scissor Shear** | `gsap-core` + `@gsap/react` (`useGSAP`) | Scoped timelines, `autoAlpha`, `clip-path`, `transform` aliases only, `power3.out` curve. |
| **Scroll Scrubs & Parallax** | `gsap-scrolltrigger` | (a) Hero arch subtle `yPercent` parallax on scroll, (b) **Branches Page** sequential scroll-pinned card reveals (`Kothapet` → `Vanasthalipuram` → `Nalgonda`), (c) Studio Space Tour subtle depth shift, (d) `ScrollTrigger.batch()` staggered reveals (`once: true`) for cards below fold. |
| **Responsive & A11y Safety** | `gsap.matchMedia()` | Pinning & heavy parallax enabled only on `(min-width: 1024px)` and `(prefers-reduced-motion: no-preference)`. Auto-reverts cleanly on route change/unmount. |
| **Text Reveals** | `motion-primitives` (`TextEffect`) | Hero & section display headings (subtle `slide` + `fade`, zero bouncy overshoot). |
| **Live Counters & Bill Totals** | `motion-primitives` (`AnimatedNumber`) | Spring-tweens trust metrics (`4.9`, `220+`, `6` chairs) and live checkout rupees whenever `Person N` items or discounts change. |
| **Verified Brands Strip** | `motion-primitives` (`InfiniteSlider`) | Slow, calm marquee of L'Oréal, Matrix, Schwarzkopf, O3+, Lotus, Shahnaz, Raaga, Revlon, Streax, RICA, Vedic Line (pauses on hover & reduced motion). |
| **Stateful Morphs & Drawers** | `motion/react` (`layoutId`, `AnimatePresence`) | Shared pill highlight sliding smoothly across **Branch Selector**, **Menu Category Tabs**, and **`Person 1 / Person 2` Switcher**; smooth slide-up booking bag drawer & lightbox modal. |
| **Micro-Interactions** | CSS / Tailwind | Explicit `transition-[color,background-color,border-color,transform]` (`180–240ms cubic-bezier(0.22,1,0.36,1)`). Zero `transition-all`, zero `hover:scale` card bloat, subtle `scale(0.98)` on press. |

**Strict Ban:** Zero `animate-pulse` / `animate-ping` on non-live elements, zero looping floating blobs, zero shimmer text, zero animated `width`/`height`/`top`/`left`.

---

## 7. Complete Page & Component Architecture (Visitor Website)

### 7.1 Persistent Chrome
- **Conditional Campaign Bar** (`CampaignBanner`): Displays Christmas & Year-End Offer through **Dec 31, 2026**; auto-hidden when `activeCampaigns.length === 0`.
- **Sticky Header** (`Navbar`): `Aniq` brass-scissor wordmark · Branch Selector dropdown (`Kothapet` / `Vanasthalipuram` / `Nalgonda` — syncs globally!) · 5 lean links (`Services`, `Packages`, `Branches`, `Virtual Studio`, `Gallery`) · Live `Book • N` button opening Booking Bag Drawer or `/book`. Collapses to clean accessible drawer on mobile.
- **Sticky Person Context Bar** (`ActivePersonBar`, visible on Menu, Packages, Virtual Studio, and Booking): Lets visitors switch `Person 1`, `Person 2`, …, `+ Add Person` with live item count & subtotal right under the header so multi-person shopping feels effortless.

### 7.2 Route Map (Client-Side Router with Clean URLs)

1. **`/` — Home (13-section editorial scroll journey)**
   - Campaign Banner (conditional) → Hero → Trust & Capacity Strip → 4 Service Worlds (3D metallic icons) → Use-Case Discovery Cards (*click → pre-filtered `/services`*) → Featured Combos (`Person N` quick-add) → Inside the Studio (real Kothapet photos + Brands `InfiniteSlider`) → Virtual Studio Charcoal Spotlight → 3-/6-Month Passes + Loyalty + Lucky Draw Emerald Band → Branches Scroll Peek → Peak-Day Smart Perk & 3-Step Flow → Reviews Carousel (accessible prev/next/pause) + Video Reels → Branch-Synced Map + AEO FAQ Accordion → Footer.
2. **`/services` — Full Catalogue & Use-Case Menu**
   - `ActivePersonBar` + Branch Indicator + Live Search + Audience Tabs (`Men`, `Women`, `Spa`, `Tattoo & Piercing`) + Use-Case filter chips (`Quick Reset`, `Date Night`, `De-Tan`, `Hair Repair`, `Bridal Glow`, `First Ink`) + Clean Service Rows (`name`, `duration`, `brand tag` when relevant, `tabular-nums ₹price`, `+ Add for Person N`).
3. **`/packages` — Combos, Bridal & Membership Passes**
   - Tabs: `Men's Combos (10)` · `Women's Combos (10)` · `Bridal & Hydra Packs` · `3- & 6-Month Passes`.
   - Every combo displays original strike-through price, exact savings badge (`Save ₹220`), included items, and **`Add Combo for Person N`**. Passes explain upfront savings + weekday/off-peak perk clearly.
4. **`/branches` — Sequential Scroll Branch Showcase**
   - Full-bleed vertical editorial cards with GSAP ScrollTrigger parallax reveal, one after another: **01 Kothapet** → **02 Vanasthalipuram** → **03 Nalgonda**. Each shows building image, rating, hours, station highlights, and `Explore Branch` + `Set Active & Book`.
5. **`/branches/:slug` — Branch Detail View**
   - Full building hero → Quick facts (address, landmark, metro/parking, hours, phone, click-to-call) → **Branch Photo Gallery** → **Team / Staff Cards** (stylists, skin specialist, tattoo artist — clearly labeled placeholders pending client bios) → **Facilities & Capacity** (`6 Styling Chairs`, `Private Ladies Room`, `Spa Recliner`, `Tattoo Studio`, `AC Waiting Lounge`, `CCTV`) → **Embedded Google Map** → Sticky **`Book at [Branch]`** button (syncs global active branch!).
6. **`/gallery` — Multi-Branch Visual Studio Archive**
   - Dual filter: **Branch** (`All`, `Kothapet`, `Vanasthalipuram`, `Nalgonda`) + **Zone** (`Exterior`, `Waiting Hall`, `Main Floor`, `Private Ladies`, `Spa`, `Tattoo`, `Products`). Clean asymmetric editorial grid (never cluttered card-in-card!) with keyboard-accessible lightbox modal.
7. **`/virtual-studio` — Style & Color Preview Studio**
   - Split charcoal-and-ivory studio: Left = large **Custom SVG Studio Portrait** (brass-mirror frame) toggling **Hairstyle** + **Beard** + **Hair Color Swatch** + live tint preview. Right = catalogue-synced selector + price breakdown (`Haircut ₹169` + `Color ₹349–₹1,999`) + **`Book This Style for Person N`** + quiet toggle **`Upload Your Photo (Preview Full Launch)`** explaining Phase B AI try-on.
8. **`/book` — Multi-Person Reservation & Digital Pass Generator**
   - Left column (3 clean steps): (1) People & Services Review (edit/add/remove per person, jump to Menu/Packages), (2) Date & **Future-Only** Slot Grid (past slots disabled via local clock; simulated weekend evening peak-day notice offering **Next-Day Morning +10% OFF** shift!), (3) Customer Name + 10-Digit Phone + Optional Notes + Feedback Perk check.
   - Right column (sticky summary card): Live `AnimatedNumber` bill breakdown (Subtotal, Online `5% OFF`, Group `+5%/extra person` capped at `15%`, Active Christmas Offer, Total Payable at Salon, Loyalty Points Earned) → **`Generate Booking Pass`**.
   - On submit → Crisp physical-ticket **Digital Booking Pass** modal/view with Pass ID, QR-style SVG code, per-person table, WhatsApp link, Google Maps directions, Google Review link, and Save/Print button (persisted in `localStorage`).

---

## 8. Photo & Media Plan (Real Assets + Curated Additions)

### 8.1 Real Client Assets (`raw assets/` → copy cleanly to `src/assets/images/kothapet/`)
| Source File | Target Slot(s) |
| :--- | :--- |
| `outside banner.webp` | Kothapet Branch Card Hero + Branch Detail Main Building + Gallery (`Exterior`) |
| `luxury waiting area.webp` | Studio Space Tour + Kothapet Gallery (`Waiting Hall`) |
| `saloon space.webp` | **Main Home Hero Arch Window** + Service World (Men) + Kothapet Gallery (`Main Floor`) |
| `saloon space 2 ( backside of saloon space).webp` | Studio Space Tour (6-chair proof!) + Kothapet Gallery (`Main Floor`) |
| `spa area.webp` | Service World (Spa) + Kothapet Gallery (`Spa`) |
| `ladies section(parlour).webp` | Service World (Women / Private Parlour) + Kothapet Gallery (`Private Ladies`) |
| `tatoo section.webp` | Service World (Tattoo) + Dark Tattoo Band + Kothapet Gallery (`Tattoo`) |
| `at saloon products.webp` | Quality & Verified Brands section + Kothapet Gallery (`Products`) |

*(Watermark note: subtle bottom-right diamond mark sits in the corner of some supplied `.webp` photos; framing crops cleanly for demo, and production launch replaces them with raw camera originals.)*

### 8.2 Curated Supplementary Photography (Online Stock / Clearly Tagged Demo Fillers)
Because Vanasthalipuram & Nalgonda photos, staff headshots, and video reel thumbnails were not in `raw assets/`, we will source clean, matching high-res **Unsplash** photography (filtered for warm emerald/neutral/editorial salon lighting — never neon purple!) for:
- Branch exterior/interior ambiance for **Vanasthalipuram** & **Nalgonda** *(subtle label: “Representative ambiance — real branch photos updating soon”)*
- Use-case editorial cards (beard fade, bridal makeup, hair spa treatment, tattoo artistry)
- Staff portrait placeholders (`Stylist`, `Skin Expert`, `Tattoo Artist`)
- Video/Reels showcase thumbnails

---

## 9. Frontend Stack & Scalable Decoupled Architecture

**Phase A Demo Stack:** `Vite` + `React 19` + `TypeScript` + `Tailwind CSS v4` + `react-router-dom` + `gsap` + `@gsap/react` + `motion` (`motion/react`) + `lucide-react` + `clsx` + `tailwind-merge`.  
*Trade-off:* Vite builds in seconds, keeps GSAP/Motion client-only with zero hydration mismatches, and deploys instantly for client demos. Every data model and controller mirrors the exact contract required to migrate seamlessly into **Next.js App Router + PostgreSQL/Supabase + WhatsApp Cloud API** in Phase B.

```text
src/
├── assets/
│   ├── images/
│   │   ├── kothapet/            # Copied real salon .webp files
│   │   ├── branches/            # Curated supplementary branch photos
│   │   └── editorial/           # Use-case / reels / staff visuals
│   └── logos/                   # Clean SVG Aniq wordmark + scissor mark
├── types/
│   ├── models/                  # Branch, Service, Combo, Pass, Campaign, Gallery, Reservation, Staff
│   └── state.ts                 # SalonStore, BookingPerson, DiscountBreakdown
├── data/                        # Pure typed data (ZERO hardcoded UI strings!)
│   ├── branches.ts              # Kothapet, Vanasthalipuram, Nalgonda
│   ├── catalog.ts               # Complete Men, Women, Spa, Tattoo menu from txt
│   ├── combos.ts                # 10 Men's + 10 Women's + Bridal + Hydra
│   ├── passes.ts                # 3- & 6-month zero-loss passes + lucky draw rules
│   ├── useCases.ts              # 6 task-driven discovery mappings
│   ├── campaigns.ts             # Christmas offer (active till 2026-12-31)
│   ├── gallery.ts               # Zone & branch tagged image manifest
│   ├── reviewsAndVideos.ts      # Reviews, reels, AEO FAQs
│   └── virtualStyles.ts         # SVG hairstyle paths + catalogue-linked hair colors
├── controllers/                 # Pure business logic separated from JSX
│   ├── pricingController.ts     # Multi-person subtotal, caps, online/group/campaign/loyalty math
│   ├── slotController.ts        # Branch-hours slot generator + past-slot disable + peak detection
│   ├── catalogController.ts     # Branch-aware search, category & use-case filtering
│   └── passController.ts        # Unique Pass ID, WhatsApp deep-link URL, localStorage persistence
├── store/
│   └── SalonContext.tsx         # Global synced activeBranchId, people[], activePersonId, bags, pass
├── components/
│   ├── layout/                  # CampaignBanner, Navbar, ActivePersonBar, Footer, BookingDrawer
│   ├── common/                  # ArchFrame, SectionHeading, Button, Toast, LightboxModal
│   ├── motion/                  # TextEffect, AnimatedNumber, InfiniteSlider, RevealOnScroll
│   ├── icons3d/                 # Bespoke metallic SVG 3D icons (Scissors3D, Razor3D, Lotus3D, etc.)
│   └── domain/
│       ├── home/                # 13 focused home sections
│       ├── catalog/             # ServiceRow, ComboCard, PassCard, UseCaseCard
│       ├── studio/              # PortraitCanvasSVG, StyleControls, AiUploadModal
│       ├── branches/            # BranchScrollCard, BranchDetailHero, FacilityGrid, StaffCard
│       └── booking/             # SlotGrid, PeakShiftBanner, LiveBillSummary, BookingPassModal
├── pages/                       # Thin route orchestrators (zero raw data inside!)
├── lib/
│   └── utils.ts                 # cn(), formatINR(), isBranchOpenNow()
├── index.css                    # Tailwind v4 @theme design tokens, font setup, base rules
└── main.tsx / App.tsx
```

---

## 10. Pre-Delivery Quality & Zero-Slop Gate
- [ ] All contrast ratios verified (`≥ 4.5:1` body, `≥ 3:1` UI) across ivory, travertine, emerald, and charcoal bands.
- [ ] Zero purple/pink gradients, zero emoji icons, zero `transition-all`, zero infinite looping decorative slop.
- [ ] Single unified icon system (`lucide-react` 18px/1.5 stroke) + intentional metallic 3D SVG icons for hero craft moments.
- [ ] `prefers-reduced-motion` disables GSAP scrubs, pinning, and marquees cleanly while preserving all content.
- [ ] Changing branch anywhere updates Header, Menu, Packages, Gallery, Map, and Booking Pass synchronously.
- [ ] Multi-person bags (`Person 1`, `Person 2`, …) persist seamlessly across route navigation and checkout.
- [ ] Past time slots disabled accurately against current local time; `₹` totals use `tabular-nums`.
- [ ] Verified clean across `360px`, `768px`, `1024px`, and `1440px` with zero horizontal overflow, `≥ 44px` tap targets, and `tsc --noEmit` + `npm run build` passing.
