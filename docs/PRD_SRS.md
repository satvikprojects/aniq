# PRD & SRS — ANIQ Unisex Salon, Spa & Tattoos (Digital Website & Automation Platform)

**Document Version:** 1.0  
**Date:** December 19, 2026  
**Primary Flagship:** Kothapet, Hyderabad (+ Multi-Branch: Vanasthalipuram & Nalgonda)  
**Scope Split:**  
- **Phase A (Immediate Demo Build):** Visitor-facing interactive website demo showcasing every customer journey, multi-branch switching, multi-person live booking pass, virtual studio concept, offers, passes, gallery, and SEO/AEO structure. No backend database or owner dashboard is built in Phase A — client state simulates the live system cleanly.  
- **Phase B (Full Production System — ₹70,000–₹80,000 Pitch Scope):** Real database, admin-only owner dashboard, offline walk-in POS billing, WhatsApp automation engine, live AI photo try-on, loyalty wallet ledger, lucky draw automation, and SSR SEO/AEO deployment.

---

## 1. Project Overview

Aniq Unisex Beauty Salon & Tattoos (*“Look Good, Feel Perfect”*) is a growing Telangana franchise chain blending unisex hairstyling, skincare/facials, spa/pedicure treatments, a private women’s parlour room, bridal makeup, and custom tattoo & piercing studios under one roof.

This project delivers a **bespoke, conversion-driven website** (Phase A) designed to double as a persuasive client demo for a **full-stack Salon Growth & Automation System** (Phase B). Every visitor touchpoint — browsing services by real-life use cases, picking outfits/packages across multiple people (`Person 1`, `Person 2`, …), trying styles in the Virtual Studio, locking a future time slot, receiving a Digital Booking Pass, or redeeming a Christmas offer — mirrors the exact data structures the owner dashboard will later manage.

---

## 2. Problem Statement & Real-World Branch Intelligence

### 2.1 Core Business Pain Points
1. **Peak-Hour Chair Bottlenecks:** Kothapet’s main styling floor has **6 chairs** (3 front + 3 mirror-back), **1 spa/backwash/pedicure recliner**, **1 private ladies room**, and **1 tattoo bed**. Weekend evenings fill fast while weekday mornings sit underutilized.
2. **1st-Floor Visibility & Parking Friction:** The flagship sits on the 1st floor along busy New Nagole Main Road (above Sri Rama Reddy Sweets, beside Homeocare International), where unguided visitors struggle with frontage parking.
3. **Fragmented Pricing & Discovery:** Service menus currently live across separate PDFs, combo posters, Justdial, Magicpin, and unrelated sister-branch domains — leading to lost impulse traffic and repetitive WhatsApp price inquiries.
4. **No Automated Retention Loop:** Walk-in customers come sporadically with no phone-based loyalty wallet, no personal haircut-interval reminders, and no win-back follow-up for cancelled bookings or lapsed 2-month clients.
5. **High-Ticket Lead Loss:** Bridal packages (`₹30,000–₹50,000`) and custom portrait tattoos (`₹4,999+`) are mixed into generic haircut listings rather than given dedicated consultation funnels.

### 2.2 Verified Multi-Branch Profiles

| Branch | Address & Landmark | Phone | Hours | Rating | Verification Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Kothapet** *(Flagship)* | 1st Floor, New Nagole Main Road, beside Homeocare International, above Sri Rama Reddy Sweets, Kothapet, Hyderabad – 500035 | `+91 99663 99942` | `8:00 AM – 10:00 PM` daily *(Justdial notes 7:45 AM start — confirm)* | `4.9★` *(220+ Justdial reviews)* | Confirmed via raw assets (`txt` + 8 photos) & directories |
| **Vanasthalipuram** *(Bhagyalatha Colony)* | Rama Devi Arcade, Shanti Nagar X Road, Bhagyalatha Colony, Hayathnagar / Vanasthalipuram, Hyderabad – 500070 | `+91 96668 33811` / `040-24201515` | `8:00 AM – 10:30 PM` daily | `4.6–4.8★` *(directory range)* | Address, phone, hours verified via web; staff & branch photos pending client assets |
| **Nalgonda** | Hyderabad Road, Sai Sree Colony, beside KFC & Pizza Hut, opposite More Supermarket, Nalgonda – 508001 | `+91 99668 63399` | `8:00 AM – 10:30 PM` daily | `4.6★` *(Justdial)* | Address, phone, hours verified via web; staff & branch photos pending client assets |

- **Social Handle (Kothapet):** `@aniqstudio_kothapet`
- **Poster Claims & Slogan:** *Professional Styling · Expert Artists · Premium Products · 100% Satisfaction* — **“Look Good, Feel Perfect”**
- **Verified Product Brands (Catalogue):** L'Oréal / L'Oréal Inoa, Matrix, Revlon, Streax, Schwarzkopf, O3+, Lotus, Shahnaz, Raaga, Nature's, RICA Wax, Vedic Line.
- **Note on Live Google Pins:** Direct live pin inspection was unavailable during discovery (`DevTools` inactive); exact Google Maps ratings, review counts, and embed URLs should be verified before production launch.

### 2.3 Catalogue Anomalies to Confirm With Owner (Before Production)
Source: `raw assets/Aniq_Salon_All_Services_and_Combo_Offers.txt`
1. **Women’s De-Tan:** Half Hands and Full Hands both list `₹650`.
2. **Women’s Smoothening:** “Up to Shoulder” and “Below Shoulder” list identical S/M/L rates (`₹5,000 / ₹6,000 / ₹8,000`).
3. **Women’s Facials:** Silver (`₹1,750`) is higher than Gold (`₹1,599`).
4. **Men’s Facials:** `Bridal Special (O3): ₹3,999` sits under Men’s (likely Groom Special).
5. **Typos cleaned for UI:** `Alimeneting` → *Illuminating*, `Schozcoff` → *Schwarzkopf*, `Kreatin` → *Keratin*, `Vedick` → *Vedic*.
6. **Poster Sum Mismatches:** Men’s Combo 2 individual sum is `₹517` vs poster original `₹420` (offer `₹399`); minor gaps also on Combo 4 & Combo 6. UI uses poster strike-through prices and flags owner confirmation in notes.

---

## 3. Objectives & Business Impact Targets

| Objective | Target (Post-Phase B Launch) | How the System Drives It |
| :--- | :--- | :--- |
| Total revenue growth | **+50% to +60%** within 6 months | Peak-to-off-peak slot balancing, upsell combos, passes, bridal/tattoo funnels |
| Repeat client retention | **+35%** 90-day return rate | Smart haircut-interval WhatsApp reminders + phone-linked loyalty points |
| Peak-day overflow recovery | **≥ 25%** shifted bookings | Auto-incentive nudging full weekend slots to next-day/weekday morning discounts |
| Average ticket size | **+20% to +30%** per visit | Use-case bundles, in-chair add-ons (D-Tan, scrub, massage), multi-person group bookings |
| Owner time saved | **~2 hrs/day** off phone/DM queries | Transparent catalogue, self-serve booking pass, automated WhatsApp confirmations |

---

## 4. Target Users & Personas

1. **Quick Grooming Regular (Male, 18–40):** Wants fast haircut/beard pricing, zero waiting, predictable slot timing, combos (`₹199–₹699`), and loyalty rewards.
2. **Women’s Parlour & Bridal Client (Female, 20–45):** Values privacy (enclosed Ladies Room), brand transparency (L'Oréal, O3+, RICA), clean waxing/facial menu, and bridal consultation (`₹30k–₹50k`).
3. **Spa & Recovery Seeker (Unisex, 22–50):** Wants D-Tan, head massage, hair spa, manicure/pedicure relief from Hyderabad heat & commute fatigue.
4. **First-Time / Custom Tattoo Client (18–35):** Needs hygiene proof (sterile single-use needles), clear per-inch guide (`₹350/in`), portfolio photos, and frictionless design consultation.
5. **Group / Friends / Couple Booker:** Books 2–5 people together (`Person 1`, `Person 2`, …) with different services per person and wants transparent group discounts.
6. **Owner / Branch Manager (Phase B Only):** Edits services/prices/offers, creates offline walk-in bills, views bookings, monitors analytics, triggers WhatsApp campaigns, runs monthly lucky draw.

---

## 5. Functional Requirements — Phase A: Visitor Website (Demo Build Scope)

### 5.1 Global Multi-Branch Sync & Navigation
- **`FR-V01` Global Branch Selector:** Persistent selector (`Kothapet` · `Vanasthalipuram` · `Nalgonda`) accessible in header, Services, Packages, Gallery, and Reservation. Changing the branch in *any* location synchronously updates branch hours, phone, Google Map, active slot window, gallery highlight, and booking pass metadata everywhere across the site.
- **`FR-V02` Lean Navigation:** Top bar capped at 5 primary links (`Services`, `Packages`, `Branches`, `Virtual Studio`, `Gallery`), plus branch pill, active booking bag indicator (`Book • N`), and mobile sheet drawer.
- **`FR-V03` Conditional Campaign Banner:** Renders automatically when `≥ 1` campaign is active for the current date and branch; hides cleanly when zero campaigns are active. Demo seeds **Christmas & Year-End Offer** active through **December 31, 2026**.

### 5.2 Home Page Conversion Narrative
- **`FR-V04` Premium Entry & Hero:** Cinematic fast entrance featuring real salon photography, brand slogan *“Look Good, Feel Perfect”*, open/closed live status indicator for the selected branch, primary CTA (*Reserve Slot*), secondary CTA (*Explore Use Cases*).
- **`FR-V05` Trust & Capacity Metrics Bar:** Verified rating (`4.9★` / `220+` reviews), real physical capacity (`6 Styling Chairs` · `Private Ladies Room` · `Spa & Tattoo Studio`), `5% OFF` Online Booking, `Pay at Salon`.
- **`FR-V06` 4 Service Worlds:** Men’s Grooming · Women’s Salon & Parlour · Spa & Recovery · Tattoo & Piercing — each with bespoke 3D metallic icon, real imagery, and deep link into filtered menu.
- **`FR-V07` Use-Case Discovery (“What are you coming in for?”):** Task-oriented cards instead of raw service lists — clicking opens curated services/combos directly with `Add for Person N`:
  - *Quick Reset (Under 30 Min)*
  - *Office & Date-Night Sharp*
  - *Post-Sun De-Tan & Fatigue Recovery*
  - *Hair Damage, Dandruff & Frizz Repair*
  - *Wedding, Festive & Party Glow*
  - *First Ink, Band & Portrait Tattoos*
- **`FR-V08` Catalogue Combos & Packages Preview:** Highlighted Men’s & Women’s combos with strike-through savings, `Person N` selector, and `View All Combos`.
- **`FR-V09` Quality, Brands & Inside the Space:** Real Kothapet zone showcase (waiting hall, 6-chair floor, private ladies room, spa recliner, tattoo station, product shelf) + infinite horizontal marquee of verified brands.
- **`FR-V10` Virtual Studio Teaser:** Split promo card showcasing style/color preview and deep-linking to Virtual Studio.
- **`FR-V11` Membership Passes, Loyalty & Monthly Lucky Draw Preview:** 3-Month & 6-Month Men’s/Women’s passes, phone-based points preview (`5 pts / ₹100`), and monthly `3 Free Haircuts` lucky draw explainer.
- **`FR-V12` Peak-Day Smart Perk Explainer:** Shows how booking off-peak / shifting a full weekend slot to the next day unlocks bonus discount.
- **`FR-V13` Reviews, Video Reels & Checkered-Wall Moments:** Accessible testimonial carousel (previous/next, pause, keyboard nav, no fake awards) + vertical reel/video showcase cards + `@aniqstudio_kothapet` tag CTA.
- **`FR-V14` Location, Google Maps Embed & AEO FAQ:** Embedded branch-synced Google Map, 1st-floor landmarks, metro/parking tips, and concise FAQ accordion written for Answer Engine Optimization.
- **`FR-V15` Footer:** Brand mark, branch switcher, hours, click-to-call, Instagram, quick routes, pay-at-salon & policy notes.

### 5.3 Full Menu, Packages & Multi-Person System
- **`FR-V16` Complete Decoupled Catalogue:** Every item from `Aniq_Salon_All_Services_and_Combo_Offers.txt` grouped by `Men`, `Women`, `Spa`, `Tattoo & Piercing` with live search, category filter pills, and clean spelling. Includes all **10 Men’s Combos**, **10 Women’s Combos**, **Bridal Packages (`₹30,000–₹50,000`)**, **Hydra Multi-Session Packs**, and **3- & 6-Month Passes**.
- **`FR-V17` Persistent Multi-Person Selector:** On Menu, Use Cases, Packages/Combos, Virtual Studio, and Booking pages, users see `Person 1`, `Person 2`, …, `+ Add Person` (up to 8 demo people, optional custom label/gender). Selecting any item adds it strictly to the active person’s bag so each friend/family member can mix services, combos, and packages independently.

### 5.4 Virtual Studio (Lightweight Demo Preview)
- **`FR-V18` Interactive Style & Color Try-On Demo:**
  - Displays a clean **custom layered SVG portrait silhouette** (not cartoonish Unicode emojis — crisp architectural studio illustration) with selectable:
    - **Hairstyle presets** (e.g., *Classic Fade*, *Textured Crop*, *Slick Back*, *Medium Quiff*, *Buzz Cut*, *Long Flow*, plus toggle for *Beard Shape / Clean Shave*).
    - **Hair Color swatches** mapped to real catalogue options (`Natural Black Gel ₹249`, `Streax Natural Black ₹349`, `Streax Burgundy ₹349`, `Revlon ₹449`, `Matrix ₹499`, `L'Oréal ₹549`, `L'Oréal Inoa ₹649`, `Highlights ₹1,999`).
  - Live style price estimator (`Haircut ₹169` + optional Beard/Trim `₹100` + selected color).
  - **`Book This Style for Person N`** button adds the exact matched services directly into the active person’s bag and opens/highlights the booking cart.
  - Visible **“Upload Your Photo (Full AI Launch Preview)”** interactive mock button showing a clean preview modal explaining how real face-upload try-on ships in Phase B.

### 5.5 Branches Directory, Branch Detail & Gallery
- **`FR-V19` Animated Branches Experience:**
  - `/branches`: Full-width editorial scroll showcase revealing **Kothapet → Vanasthalipuram → Nalgonda** sequentially with GSAP ScrollTrigger depth & parallax.
  - Clicking a branch opens `/branches/:slug` (smooth shared-element transition) displaying: **Main building / entrance hero**, branch hours/phone/landmarks, **branch-specific Gallery**, **Staff cards** *(clearly labeled demo placeholders where real staff names aren’t yet supplied)*, **Facilities & Station Capacity**, embedded **Google Map**, and **`Book at This Branch`** (which also updates global active branch!).
  - `/gallery`: Dedicated masonry/bento gallery filterable by **Branch** (`All`, `Kothapet`, `Vanasthalipuram`, `Nalgonda`) and **Zone** (`Exterior`, `Waiting Hall`, `Main Floor`, `Private Ladies`, `Spa`, `Tattoo`, `Products`) with accessible lightbox modal.

### 5.6 Reservation Engine, Live Bill & Digital Pass
- **`FR-V20` Multi-Person Booking & Pass Generator:**
  - Review/edit each person’s items (`Person 1`, `Person 2`, …), add/remove people, or quick-jump back to Menu/Packages.
  - Select date + time slot dynamically generated from the **selected branch’s opening hours** (`30-min` grid). **Past time slots on the current day are strictly disabled** (computed from current local browser clock).
  - Demo Peak-Day Indicator: weekend evening slots (`Fri–Sun 5:00 PM–9:00 PM`) display a `"High Demand"` marker; selecting a simulated full slot triggers a non-blocking **Peak-Day Smart Shift** offer card (*“Shift to Tomorrow 10:00 AM–3:00 PM for an extra 10% off”*).
  - Live itemized bill (`tabular-nums`):
    - Per-person subtotal
    - **Online Booking Discount:** `5% OFF` eligible subtotal
    - **Extra-Person Group Discount:** `+5%` per additional person *(see Section 7 cap rules!)*
    - **Active Campaign Discount:** e.g., Christmas bonus (demo toggle/auto-applied through Dec 31, 2026)
    - **Optional Feedback / Review Thank-You Perk preview:** `₹10 OFF` note (compliant framing — see Section 7.4)
    - **Estimated Pay-at-Salon Total** + **Loyalty Points to Earn** preview (`5 pts / ₹100`)
  - Customer Name + 10-digit Indian Mobile Number validation (inline field errors).
  - On Submit → Generates **Digital Booking Pass** modal/view: unique Pass ID (e.g., `ANQ-KTP-XXXX`), branch address & landmark, date/slot, per-person service summary, savings breakdown, Pay-at-Salon badge, simulated **QR Pass** visual, **Send Confirmation via WhatsApp** deep link (`wa.me/919966399942?...`), **Get Directions (Google Maps)**, **Leave Feedback (Google Review)**, and **Print / Save Pass** action. Stored in `localStorage` so demo visitors can revisit their pass during presentation.

---

## 6. Functional Requirements — Phase B: Full Production Backend & Owner Automation (Documented for Future Build)

| ID | Module | Specification |
| :--- | :--- | :--- |
| `FR-B01` | Admin Auth & RBAC | Protected owner/manager/stylist roles (`Owner`: all branches; `Branch Manager`: single branch POS & schedule; `Public`: zero access to customer DB). |
| `FR-B02` | Gym-Style Owner Dashboard | Live KPIs (revenue, bookings, chair occupancy, ticket size, retention rate, online vs offline split, branch comparison). |
| `FR-B03` | Live CMS & Price Editor | Add/edit/archive services, combos, bridal tiers, staff profiles, gallery photos, branch hours, and membership passes without code deploys. |
| `FR-B04` | Unified Online + Offline Billing | Online bookings auto-create pending bills linked to Pass ID; offline walk-ins are entered by branch manager at counter → one central DB ledger. Payment happens at salon (Cash/UPI/Card recorded). |
| `FR-B05` | Real Seat-Capacity Slot Locking | Locks actual station capacity per branch (e.g., Kothapet: `6` hair chairs, `1` spa/pedicure, `1` private ladies room, `1` tattoo bed) to prevent double-booking. |
| `FR-B06` | Peak-Day Overflow Redirect | Automatically detects `≥ 85%` slot occupancy and offers visitors a one-tap next-day/off-peak slot with configurable extra discount. |
| `FR-B07` | Phone-Number Loyalty Wallet | Global customer identity keyed by E.164 phone number (`+91...`). Tracks points earned, redeemed, expired (90-day expiry), and visit count across all branches. |
| `FR-B08` | Monthly Lucky Draw Engine | End-of-month cron randomly selects **3 eligible customers** (≥1 paid visit that month; bonus entries for pass holders). Issues redeemable free-haircut voucher valid next calendar month + WhatsApp winner alert. |
| `FR-B09` | Membership Pass Engine | Tracks active 3-month / 6-month pass balances (service quotas for Men, rupee credit wallet for Women), weekday rules, expiry reminders, and friend trial coupon redemption. |
| `FR-B10` | Dynamic Campaign Scheduler | Create date-windowed offers (e.g., Christmas, Sankranti, Ugadi, Summer D-Tan) scoped per branch or chain-wide. Automatically toggles website banner & checkout rule. |
| `FR-B11` | WhatsApp Automation Engine | Official WhatsApp Business API templates: (a) Instant booking pass + Maps + Review link, (b) **Personal Haircut-Interval Reminder** (computed mean gap between customer’s last N visits; sent 3 days pre-due), (c) Cancelled-booking nudge, (d) **60-day Win-Back** campaign, (e) Lucky Draw winner & Pass expiry alerts. |
| `FR-B12` | Full AI Virtual Studio | Real user selfie upload + consent-first ephemeral storage + AI hair segmentation & color/style preview wired to real service SKUs. |
| `FR-B13` | Analytics & Exports | Daily/monthly revenue, stylist performance, top combos, retention cohorts, CSV/PDF GST-ready export. |
| `FR-B14` | Server-Side SEO + AEO | SSR/SSG per-branch landing pages, `LocalBusiness` (`HairSalon`, `TattooParlor`), `Service`, `Offer`, `FAQPage` JSON-LD, XML sitemap, Core Web Vitals optimization. |

---

## 7. Business Rules, Discount Guardrails & Pass Economics

### 7.1 Zero-Loss Discount Stacking Rules (Critical Safeguard)
Uncapped `+5%` per extra person would destroy margin (e.g., 10 friends = 50% off on top of 26%-off combos!). Recommended rules (configurable in Phase B admin, defaulted in Phase A demo):
- **Online Booking Discount:** **`5% OFF`** eligible a-la-carte subtotal.
- **Extra-Person Group Discount:** **`+5%` per extra person, capped at `15%` max** *(i.e. 2 people = +5%, 3 = +10%, 4+ = +15% max)* on eligible a-la-carte services. Combos/Bridal remain excluded from deep stacking (or receive max `5%` online bonus only) so margins stay healthy.
- **Active Campaign (Christmas / Year-End through Dec 31, 2026):** Configurable flat bonus (e.g., `Extra 5% OFF` or `Free Face Scrub with Combos ≥ ₹999` — clearly shown as demo offer pending owner confirmation).
- **Peak-Day Off-Peak Shift Bonus:** `10% OFF` Tue–Thu `10:00 AM–4:00 PM` (fills empty chairs without raising staff cost).
- **Minimum Floor Rule:** Combined discounts on any single invoice cannot exceed **`25%`** (configurable ceiling in owner dashboard).

### 7.2 Strategic 3-Month & 6-Month Passes (Real Menu Math)

| Pass | Price | Included Entitlements | Est. Menu Value | Zero-Loss Mechanics |
| :--- | :---: | :--- | :---: | :--- |
| **Men’s 3-Month Grooming Club** | **₹999** | 3× Haircut + 3× Beard Trim + 2× Head Wash + 1× Basic Oil Massage + 1× Face D-Tan + `15% off` add-ons + `2×` Lucky Draw entries/mo | ~₹1,450 | Upfront cash; valid **Mon–Fri / off-peak** (keeps weekend evenings full-price); drives high-margin facial/spa upsells. |
| **Men’s 6-Month Signature Pass** | **₹1,799** | 6× Haircut + 6× Beard Trim + 2× Face D-Tan + 1× Basic Hair Spa/Clean-up + `20% off` add-ons (`10%` tattoos) + 1× Friend Trial Coupon + `3×` Lucky Draw entries/mo | ~₹2,750 | ~₹300/mo prepaid; marginal cost is salaried chair time; friend coupon lowers CAC for new customers. |
| **Women’s 3-Month Glow Wallet** | **₹1,999** | **₹2,500 service credit** (excl. Bridal) + `10% off` add-ons + priority Private Ladies Room booking | ₹2,500+ | Credit wallet eliminates unused perks & encourages +25–35% overspend above balance per visit. |
| **Women’s 6-Month Signature Wallet** | **₹3,699** | **₹4,800 service credit** + 1× Free Hair Wash & Blowdry (`₹399`) + `15% off` add-ons + Birthday Perk | ₹5,199+ | Captures festive/wedding spend upfront instead of splitting across local competitors. |

### 7.3 Loyalty Points & Lucky Draw Rules
- **Earn Rate:** `5 pts per ₹100 spent` (`1 pt = ₹1`, effective 5% cashback).
- **Redeem Rule:** Bill `≥ ₹300`, max `20%` of invoice, expires after `90 days` of inactivity.
- **Monthly Lucky Draw:** `3 free haircuts/month` per branch (approx. `3 × ₹169 = ₹507` menu value — tiny cost, high viral capture). Requires `≥ 1` paid visit in the month; redeemable in-person next month only.

### 7.4 Google Review Policy Compliance
Offering cash/discounts strictly *in exchange for positive Google reviews* violates Google’s review policies (risks review removal or listing penalty). **Approved Framing:** Keep the Google Review link inside WhatsApp confirmation & post-visit thank-you messages, and position the `₹10 OFF` / bonus points as a **“Feedback Thank-You Loyalty Perk”** open to all guests regardless of star rating.

---

## 8. Non-Functional Requirements

- **`NFR-01` Responsiveness (Mobile-First Default Pending Confirmation):** Fluid across `360px`, `390px`, `768px`, `1024px`, `1280px`, `1440px+`; zero horizontal overflow; touch targets `≥ 44px × 44px`; iOS input font size `≥ 16px`.
- **`NFR-02` Accessibility:** WCAG 2.2 AA (`≥ 4.5:1` body contrast, `≥ 3:1` large text/UI), semantic landmarks, visible focus rings, keyboard-operable modals/tabs/carousels, full `prefers-reduced-motion` support.
- **`NFR-03` Performance:** Optimized `.webp` imagery, lazy loading below fold, `CLS < 0.1`, GPU-only animations (`transform`, `opacity`, `clip-path`), zero bloated WebGL blocking initial paint.
- **`NFR-04` SEO & AEO Readiness:** Semantic HTML5 headings (`H1–H3`), descriptive meta/OpenGraph tags, `HairSalon` + `TattooParlor` + `FAQPage` JSON-LD schema targeting Hyderabad/Kothapet/Vanasthalipuram/Nalgonda queries.
- **`NFR-05` Security & Privacy (Phase B):** TLS, parameterized queries, admin MFA/RBAC, encrypted customer PII, opt-out handling for WhatsApp marketing, temporary consent-gated storage for future selfie uploads.
- **`NFR-06` Maintainability & Scalability:** Strict data-UI separation so adding a 4th branch, 50 new services, or a new festive campaign edits only data/DB records — zero UI component rewrites.

---

## 9. Normalized Data Entities (Shared Contract: Demo → Backend)

`Branch` · `BranchFacility` · `StaffMember` · `ServiceCategory` · `ServiceItem` · `ComboPackage` · `MembershipPass` · `UseCaseCollection` · `GalleryAsset` · `CampaignOffer` · `CustomerReview` · `VideoReel` · `BookingPerson` · `Reservation` · `VirtualStylePreset` · *(Phase B only)* `Customer`, `LoyaltyTransaction`, `LuckyDrawWinner`, `Invoice`, `WhatsAppJob`, `AdminUser`.

---

## 10. Acceptance Criteria (Phase A Visitor Demo)

1. Switching the branch (`Kothapet` / `Vanasthalipuram` / `Nalgonda`) in the header or any page immediately updates hours, contact, map, active offers, gallery highlights, and booking pass branch metadata.
2. Every service, combo, and bridal package from `Aniq_Salon_All_Services_and_Combo_Offers.txt` appears accurately with clean spelling and tabular prices.
3. Users can add multiple people (`Person 1`, `Person 2`, …), assign different services/combos/packages/virtual styles per person, see accurate capped discounts & live bill updates, pick only future time slots, and generate a complete printable/WhatsApp-ready Digital Booking Pass.
4. Virtual Studio preview uses clean stylized SVG portrait silhouettes (no emojis), updates hairstyle + hair color + estimated price live, and adds the exact selection to `Person N`.
5. Branches page animates all 3 branches sequentially on scroll and opens a detailed branch view with building hero, gallery, staff, facilities, and map.
6. Active Christmas offer banner appears conditionally (active through Dec 31, 2026) and can be toggled/hidden cleanly when inactive.
7. Zero dead buttons, zero generic AI slop, clean mobile & desktop layout, and clean production build (`typecheck` + `build` green).
